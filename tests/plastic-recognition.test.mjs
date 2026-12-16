import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  normalizeRecognition,
  servePlasticRecognition,
} from "../src/lib/plastic-recognition.server.ts";

const photo = new File(
  [readFileSync(new URL("../src/assets/plastic-pet.jpg", import.meta.url))],
  "pet.jpg",
  {
    type: "image/jpeg",
  },
);
const endpoint = "https://yoha.io.vn/api/v1/ai/plastic-identify";
const answer = JSON.stringify({
  singleItem: true,
  category: "PET",
  confidence: "high",
  detectedObject: "bottle",
  recyclingCode: "1",
  evidence: ["resin code 1"],
  alternatives: ["HDPE"],
  needsRetake: false,
});

function request(image = photo, token = "test-session") {
  const body = new FormData();
  if (image) body.set("image", image);
  return new Request(endpoint, {
    method: "POST",
    body,
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
}

function bindings({
  role = "student",
  success = true,
  authStatus = 200,
  run,
} = {}) {
  const limiter = { limit: async () => ({ success }) };
  return {
    FLYSTIC_API: {
      fetch: async () =>
        Response.json(
          { user: { role, id: "student-1" } },
          { status: authStatus },
        ),
    },
    IDENTIFY_ROUTE_LIMIT: limiter,
    IDENTIFY_USER_LIMIT: limiter,
    AI: { run: run ?? (async () => assert.fail("Unexpected AI call")) },
  };
}

test("rejects missing and expired sessions, other roles, and exhausted limits", async () => {
  assert.equal(
    (await servePlasticRecognition(request(photo, ""), bindings())).status,
    401,
  );
  assert.equal(
    (await servePlasticRecognition(request(), bindings({ authStatus: 401 })))
      .status,
    401,
  );
  assert.equal(
    (await servePlasticRecognition(request(), bindings({ role: "admin" })))
      .status,
    403,
  );
  const limited = await servePlasticRecognition(
    request(),
    bindings({ success: false }),
  );
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("retry-after"), "60");
});

test("rejects missing, empty, spoofed, and oversized image bodies before calling AI", async () => {
  const files = [
    [null, 400],
    [new File([], "empty.jpg", { type: "image/jpeg" }), 400],
    [new File(["fake image"], "fake.jpg", { type: "image/jpeg" }), 400],
    [
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], "big.jpg", {
        type: "image/jpeg",
      }),
      413,
    ],
  ];
  const excessRequest = new Request(endpoint, {
    method: "POST",
    body: new Uint8Array(6 * 1024 * 1024),
    headers: {
      authorization: "Bearer test-session",
      "content-type": "multipart/form-data; boundary=oversized",
    },
  });
  assert.equal(
    (await servePlasticRecognition(excessRequest, bindings())).status,
    413,
  );
  for (const [file, status] of files) {
    assert.equal(
      (await servePlasticRecognition(request(file), bindings())).status,
      status,
    );
  }
});

test("accepts a streamed provider envelope and derives acceptance server-side", async () => {
  const response = await servePlasticRecognition(
    request(),
    bindings({
      run: async (model, input) => {
        assert.match(model, /^@cf\/qwen\//);
        assert.match(
          input.messages[0].content[0].image_url.url,
          /^data:image\/jpeg;base64,/,
        );
        return Response.json({
          result: { choices: [{ message: { content: answer } }] },
        }).body;
      },
    }),
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const result = await response.json();
  assert.equal(result.category, "PET");
  assert.equal(result.recyclingCode, "1");
  assert.equal(result.accepted, true);
});

test("unusable model output and inconsistent resin codes stay uncertain", () => {
  for (const output of [
    "not JSON",
    JSON.stringify({ ...JSON.parse(answer), singleItem: false }),
    JSON.stringify({ category: "ABS", confidence: "high", accepted: true }),
    JSON.stringify({
      category: "HDPE",
      confidence: "high",
      recyclingCode: "1",
    }),
    JSON.stringify({ category: "PET", confidence: "low" }),
  ]) {
    const result = normalizeRecognition(output, "test");
    assert.equal(result.category, "UNKNOWN");
    assert.equal(result.accepted, false);
    assert.equal(result.needsRetake, true);
  }
});

test("provider failures return an error without echoing input or provider details", async () => {
  const response = await servePlasticRecognition(
    request(),
    bindings({
      run: async () => {
        throw new Error("internal provider detail");
      },
    }),
  );
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /internal provider detail/);
});

test("requires a station admin on the admin recognition route and returns guidance", async () => {
  const adminRequest = () => new Request(endpoint.replace("/ai/", "/admin/ai/"), request());
  assert.equal((await servePlasticRecognition(adminRequest(), bindings())).status, 403);
  const response = await servePlasticRecognition(
    adminRequest(),
    bindings({ role: "admin", run: async () => ({ choices: [{ message: { content: answer } }] }) }),
  );
  assert.equal(response.status, 200);
  assert.equal((await response.json()).category, "PET");
});
