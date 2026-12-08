import { IMAGE_TYPES } from "./plastic-recognition";

export const IMAGE_ACCEPT = IMAGE_TYPES.join(",");
const MAX_ORIGINAL_SIZE = 20 * 1024 * 1024;
const MAX_EDGE = 1600;
const TARGET_SIZE = 1024 * 1024;

async function encodeFrame(
  source: CanvasImageSource,
  width: number,
  height: number,
) {
  if (!width || !height) throw new Error("Invalid image dimensions");
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image processing is unavailable");

  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.84, 0.7, 0.54]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (blob && blob.size <= TARGET_SIZE) return blob;
  }
  throw new Error("Image could not be compressed");
}

export function checkImageFile(file: File) {
  if (file.size > MAX_ORIGINAL_SIZE) return "tooLarge";
  if (!file.size || !IMAGE_TYPES.some((type) => type === file.type))
    return "invalid";
  return null;
}

export async function prepareImageFile(file: File) {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  try {
    return await encodeFrame(bitmap, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}

export function captureImage(video: HTMLVideoElement) {
  return encodeFrame(video, video.videoWidth, video.videoHeight);
}
