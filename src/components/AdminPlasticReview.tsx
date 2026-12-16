import { useEffect, useId, useState } from "react";
import { useFlystic, useTranslation, type PlasticType } from "@/lib/flystic-store";
import { IMAGE_ACCEPT, checkImageFile, prepareImageFile } from "@/lib/recognition-image";
import type { PlasticRecognition } from "@/lib/plastic-recognition";

const reviewText = {
  en: ["Verify the resin code and select the material.", "Select material", "Apply to this line"],
  vi: ["Kiểm tra mã nhựa và chọn loại vật liệu.", "Chọn loại nhựa", "Áp dụng cho dòng này"],
  ko: ["재질 표시를 확인하고 소재를 선택하세요.", "소재 선택", "이 항목에 적용"],
} as const;

export function AdminPlasticReview({
  recognize, types, apply,
}: {
  recognize: (image: Blob) => Promise<PlasticRecognition>;
  types: readonly PlasticType[];
  apply: (type: PlasticType) => void;
}) {
  const id = useId();
  const { t } = useTranslation();
  const { state: { locale } } = useFlystic();
  const [guidance, selectLabel, applyLabel] = reviewText[locale];
  const [result, setResult] = useState<PlasticRecognition | null>(null);
  const [selected, setSelected] = useState<PlasticType | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [image, setImage] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!image) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  async function analyze(file: File) {
    setResult(null);
    setImage(null);
    setSelected(null);
    setError(false);
    if (checkImageFile(file)) {
      setError(true);
      return;
    }
    setPending(true);
    try {
      const prepared = await prepareImageFile(file);
      setImage(prepared);
      setResult(await recognize(prepared));
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <details className="mt-3 rounded-xl border border-border p-3">
      <summary className="cursor-pointer text-sm font-bold">{t("identifyTitle")}</summary>
      <label className="mt-2 block text-sm" htmlFor={id}>{t("identifyUpload")}</label>
      <input
        id={id}
        type="file"
        accept={IMAGE_ACCEPT}
        disabled={pending}
        className="mt-1 max-w-full text-sm"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void analyze(file);
        }}
      />
      {preview && <img src={preview} alt={t("identifyPreview")} className="mt-2 max-h-40 rounded-lg object-contain" />}
      {pending && <p role="status">{t("identifyAnalyzing")}</p>}
      {error && <p role="alert">{t("identifyUnavailable")}</p>}
      {result && (
        <div className="mt-3 space-y-2 text-sm" aria-live="polite">
          <p><strong>{t("identifyResult")}</strong> {result.category} · {t(result.confidence === "high" ? "identifyHigh" : result.confidence === "medium" ? "identifyMedium" : "identifyLow")}</p>
          {result.recyclingCode && <p>{t("identifyResinCode", { code: result.recyclingCode })}</p>}
          {result.evidence.length > 0 && <ul className="list-disc pl-5">{result.evidence.map((value, index) => <li key={index}>{value}</li>)}</ul>}
          {result.needsRetake && <p>{t("identifyRetake")}</p>}
          <p>{guidance}</p>
          <select
            aria-label={selectLabel}
            className="rounded-lg border border-border bg-background p-2"
            value={selected ?? ""}
            onChange={(event) => setSelected(types.find((type) => type === event.target.value) ?? null)}
          >
            <option value="">{selectLabel}</option>
            {types.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
          <button
            type="button"
            disabled={!selected}
            className="ml-2 rounded-lg bg-primary px-3 py-2 font-semibold text-primary-foreground disabled:opacity-40"
            onClick={() => {
              if (!selected) return;
              apply(selected);
              setResult(null);
              setImage(null);
            }}
          >
            {applyLabel}
          </button>
        </div>
      )}
    </details>
  );
}
