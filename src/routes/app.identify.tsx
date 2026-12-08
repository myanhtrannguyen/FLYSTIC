import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, ImagePlus, LoaderCircle, ScanSearch } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PlasticMascot } from "@/components/FlysticMascots";
import { FlysticApiError } from "@/lib/flystic-api";
import {
  useFlystic,
  useTranslation,
  type TranslationKey,
} from "@/lib/flystic-store";
import type { PlasticRecognition } from "@/lib/plastic-recognition";
import {
  captureImage,
  checkImageFile,
  IMAGE_ACCEPT,
  prepareImageFile,
} from "@/lib/recognition-image";

export const Route = createFileRoute("/app/identify")({
  component: IdentifyPage,
});

const STATUS_MESSAGES: Record<number, TranslationKey> = {
  400: "identifyInvalid",
  401: "identifySession",
  403: "identifySession",
  413: "identifyTooLarge",
  429: "identifyRateLimit",
};

const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-secondary disabled:opacity-50";

function IdentifyPage() {
  const { recognizePlastic, isRemote } = useFlystic();
  const { t } = useTranslation();
  const video = useRef<HTMLVideoElement>(null);
  const upload = useRef<HTMLInputElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const cameraAttempt = useRef(0);
  const [camera, setCamera] = useState<"off" | "starting" | "ready">("off");
  const [image, setImage] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<PlasticRecognition | null>(null);
  const [busy, setBusy] = useState<"preparing" | "analyzing" | null>(null);
  const [error, setError] = useState<TranslationKey | null>(null);

  useEffect(
    () => () => {
      cameraAttempt.current += 1;
      stream.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  useEffect(() => {
    if (!image) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function stopCamera() {
    cameraAttempt.current += 1;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    if (video.current) video.current.srcObject = null;
    setCamera("off");
  }

  async function startCamera() {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("identifyCameraUnavailable");
      return;
    }
    const currentAttempt = ++cameraAttempt.current;
    setCamera("starting");
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      const player = video.current;
      if (currentAttempt !== cameraAttempt.current || !player) {
        nextStream.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = nextStream;
      player.srcObject = nextStream;
      await player.play();
      if (currentAttempt === cameraAttempt.current) setCamera("ready");
    } catch {
      if (currentAttempt !== cameraAttempt.current) return;
      stopCamera();
      setError("identifyCameraUnavailable");
    }
  }

  async function prepare(getImage: () => Promise<Blob>) {
    setError(null);
    setBusy("preparing");
    try {
      setImage(await getImage());
      setResult(null);
    } catch {
      setError("identifyInvalid");
    } finally {
      setBusy(null);
    }
  }

  async function chooseImage(file: File | undefined) {
    if (!file) return;
    stopCamera();
    const issue = checkImageFile(file);
    if (issue) {
      setError(issue === "tooLarge" ? "identifyTooLarge" : "identifyInvalid");
      return;
    }
    await prepare(() => prepareImageFile(file));
  }

  async function analyze() {
    if (!image || busy || camera !== "off") return;
    setBusy("analyzing");
    setError(null);
    setResult(null);
    try {
      setResult(await recognizePlastic(image));
    } catch (cause) {
      setError(
        cause instanceof FlysticApiError
          ? (STATUS_MESSAGES[cause.status] ?? "identifyUnavailable")
          : "identifyNetwork",
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:px-10">
      <h1 className="text-3xl font-bold tracking-tight">
        {t("identifyTitle")}
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        {t("identifyInstructions")}
      </p>
      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <section className="rounded-3xl border border-border bg-card p-5">
          <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-2xl bg-secondary">
            <video
              ref={video}
              playsInline
              muted
              className={
                camera === "off"
                  ? "hidden"
                  : "absolute inset-0 size-full object-contain"
              }
            />
            {camera === "starting" && (
              <p
                role="status"
                className="relative rounded-xl bg-card px-4 py-2 text-sm"
              >
                {t("scanStarting")}
              </p>
            )}
            {camera === "off" &&
              (preview ? (
                <img
                  src={preview}
                  alt={t("identifyPreview")}
                  className="absolute inset-0 size-full object-contain"
                />
              ) : (
                <ScanSearch
                  size={48}
                  className="text-muted-foreground"
                  aria-hidden="true"
                />
              ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {camera === "ready" && (
              <button
                type="button"
                className={buttonClass}
                disabled={Boolean(busy)}
                onClick={() => {
                  const player = video.current;
                  if (player)
                    void prepare(() => captureImage(player)).finally(
                      stopCamera,
                    );
                }}
              >
                <Camera size={17} aria-hidden="true" />
                {t("identifyCapture")}
              </button>
            )}
            {camera === "off" ? (
              <button
                type="button"
                className={buttonClass}
                onClick={() => void startCamera()}
                disabled={Boolean(busy)}
              >
                <Camera size={17} aria-hidden="true" />
                {t("identifyOpenCamera")}
              </button>
            ) : (
              <button
                type="button"
                className={buttonClass}
                onClick={stopCamera}
                disabled={Boolean(busy)}
              >
                {t("scanStop")}
              </button>
            )}
            <button
              type="button"
              className={buttonClass}
              onClick={() => upload.current?.click()}
              disabled={Boolean(busy)}
            >
              <ImagePlus size={17} aria-hidden="true" />
              {t("identifyUpload")}
            </button>
            <input
              ref={upload}
              type="file"
              accept={IMAGE_ACCEPT}
              className="hidden"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                void chooseImage(file);
              }}
            />
          </div>
          <button
            type="button"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-50"
            disabled={!image || Boolean(busy) || camera !== "off" || !isRemote}
            onClick={() => void analyze()}
          >
            {busy && (
              <LoaderCircle
                size={17}
                className="motion-safe:animate-spin"
                aria-hidden="true"
              />
            )}
            {t(
              busy === "analyzing"
                ? "identifyAnalyzing"
                : busy === "preparing"
                  ? "identifyPreparing"
                  : "identifyAnalyze",
            )}
          </button>
          {!isRemote && (
            <p className="mt-2 text-sm text-muted-foreground">
              {t("identifyDemo")}
            </p>
          )}
          {error && (
            <div role="alert" className="mt-3 text-sm font-medium text-coral">
              {t(error)}
              {error === "identifySession" && (
                <Link to="/auth" className="ml-2 underline">
                  {t("landingLogin")}
                </Link>
              )}
            </div>
          )}
        </section>

        <section
          className="rounded-3xl border border-border bg-card p-5"
          aria-live="polite"
        >
          <h2 className="text-xl font-bold">{t("identifyResult")}</h2>
          {result ? (
            <RecognitionResult result={result} />
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              {t("identifyCheckCode")}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

const CONFIDENCE = {
  high: "identifyHigh",
  medium: "identifyMedium",
  low: "identifyLow",
} as const;

function RecognitionResult({ result }: { result: PlasticRecognition }) {
  const { t } = useTranslation();
  const code = result.category;
  const material =
    code === "PVC_OTHER"
      ? "PVC / OTHER"
      : code === "NOT_PLASTIC"
        ? t("identifyNotPlastic")
        : code === "UNKNOWN"
          ? t("identifyUnknown")
          : code;
  const plastic =
    code === "PET" ||
    code === "HDPE" ||
    code === "PP" ||
    code === "LDPE" ||
    code === "PS";

  return (
    <div className="mt-4 space-y-3">
      {plastic && <PlasticMascot plasticType={code} />}
      <p className="text-3xl font-bold text-primary">{material}</p>
      <p className="text-sm font-semibold">
        {t(CONFIDENCE[result.confidence])}
      </p>
      {result.detectedObject && (
        <p className="text-sm">{result.detectedObject}</p>
      )}
      {result.recyclingCode && (
        <p className="text-sm">
          {t("identifyResinCode", { code: result.recyclingCode })}
        </p>
      )}
      {result.evidence.length > 0 && (
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {result.evidence.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      )}
      {result.needsRetake ? (
        <p className="text-sm">{t("identifyRetake")}</p>
      ) : (
        <p className="text-sm font-semibold">
          {t(result.accepted ? "identifyAccepted" : "identifyRejected")}
        </p>
      )}
      <p className="rounded-xl bg-secondary p-3 text-sm">
        {t("identifyCheckCode")}
      </p>
      <Link
        to="/app/guide"
        hash={
          plastic
            ? `guide-${code}`
            : code === "PVC_OTHER"
              ? "guide-PVC"
              : undefined
        }
        className="inline-block text-sm font-bold text-primary underline underline-offset-4"
      >
        {t("studentGuideSorting")}
      </Link>
    </div>
  );
}
