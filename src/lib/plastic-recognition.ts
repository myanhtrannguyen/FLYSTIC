export const RECOGNITION_CATEGORIES = [
  "PET",
  "HDPE",
  "PP",
  "LDPE",
  "PS",
  "PVC_OTHER",
  "NOT_PLASTIC",
  "UNKNOWN",
] as const;

export type RecognitionCategory = (typeof RECOGNITION_CATEGORIES)[number];
export type RecognitionConfidence = "low" | "medium" | "high";

export type PlasticRecognition = {
  requestId: string;
  category: RecognitionCategory;
  confidence: RecognitionConfidence;
  accepted: boolean;
  detectedObject: string | null;
  recyclingCode: string | null;
  evidence: string[];
  alternatives: RecognitionCategory[];
  needsRetake: boolean;
};

export const ADMIN_RECOGNITION_PATH = "/api/v1/admin/ai/plastic-identify";
export const RECOGNITION_PATH = "/api/v1/ai/plastic-identify";
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
