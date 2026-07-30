"use client";

import { useEffect, useRef, useState } from "react";
import { Crop, ImagePlus, LoaderCircle, X } from "lucide-react";

type CropState = {
  source: string;
  fileName: string;
};

export default function ImageCropUpload({
  name,
  defaultValue = "",
  label = "Kapak görseli",
  variant = "cover",
  kind = "PROJECT_IMAGE",
}: {
  name: string;
  defaultValue?: string;
  label?: string;
  variant?: "cover" | "avatar" | "banner";
  kind?:
    | "PROJECT_IMAGE"
    | "POST_IMAGE"
    | "AVATAR"
    | "BANNER"
    | "MESSAGE_ATTACHMENT";
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [crop, setCrop] = useState<CropState | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);

  useEffect(
    () => () => {
      if (crop?.source.startsWith("blob:")) URL.revokeObjectURL(crop.source);
    },
    [crop],
  );

  const closeCrop = () => {
    if (crop?.source.startsWith("blob:")) URL.revokeObjectURL(crop.source);
    setCrop(null);
    setMessage("");
    setMessageType("error");
  };

  const uploadCrop = async () => {
    const image = imageRef.current;
    if (!image || !crop) return;

    setIsUploading(true);
    setMessage("");

    try {
      const canvas = document.createElement("canvas");
      const dimensions =
        variant === "avatar"
          ? { width: 512, height: 512 }
          : variant === "banner"
            ? { width: 1500, height: 500 }
            : { width: 1280, height: 720 };
      canvas.width = dimensions.width;
      canvas.height = dimensions.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Görsel işlenemedi.");

      const baseScale = Math.max(
        canvas.width / image.naturalWidth,
        canvas.height / image.naturalHeight,
      );
      const scale = baseScale * zoom;
      const sourceWidth = canvas.width / scale;
      const sourceHeight = canvas.height / scale;
      const availableX = Math.max(0, image.naturalWidth - sourceWidth);
      const availableY = Math.max(0, image.naturalHeight - sourceHeight);
      const sourceX = ((offsetX + 100) / 200) * availableX;
      const sourceY = ((offsetY + 100) / 200) * availableY;

      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        canvas.width,
        canvas.height,
      );

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.88),
      );
      if (!blob) throw new Error("Görsel oluşturulamadı.");

      const body = new FormData();
      body.append("file", blob, `${crop.fileName.replace(/\.[^.]+$/, "")}.webp`);
      body.append("kind", kind);
      const response = await fetch("/api/upload/image", {
        method: "POST",
        body,
      });
      const result = (await response.json()) as {
        appliedToProfile?: boolean;
        url?: string;
        message?: string;
      };

      if (!response.ok || !result.url) {
        throw new Error(result.message ?? "Görsel yüklenemedi.");
      }

      setValue(result.url);
      if (crop.source.startsWith("blob:")) {
        URL.revokeObjectURL(crop.source);
      }
      setCrop(null);
      setMessageType("success");
      setMessage(
        result.appliedToProfile
          ? "Görsel yüklendi ve profiline uygulandı."
          : "Görsel başarıyla yüklendi.",
      );
    } catch (error) {
      setMessageType("error");
      setMessage(
        error instanceof Error ? error.message : "Görsel yüklenemedi.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div>
      <input type="hidden" name={name} value={value} />
      <p className="text-xs font-semibold text-zinc-300">{label}</p>
      <div className="mt-2 overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#0d0e14]">
        <div
          className={`bg-black/25 ${
            variant === "avatar"
              ? "aspect-square"
              : variant === "banner"
                ? "aspect-[3/1]"
                : "aspect-video"
          }`}
        >
          {value && value !== failedPreviewUrl ? (
            // Yerel yüklemeler ve kullanıcı tarafından sağlanan kapaklar için sabit kadraj.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="Seçilen kapak ön izlemesi"
              className="h-full w-full object-cover"
              onError={() => setFailedPreviewUrl(value)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-zinc-600">
              <ImagePlus aria-hidden="true" size={28} />
              {value === failedPreviewUrl ? (
                <span className="text-xs">
                  Önceki görsel bulunamadı. Yeni bir görsel seçebilirsin.
                </span>
              ) : null}
            </div>
          )}
        </div>
        <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 px-4 text-sm font-semibold text-violet-300 transition-colors hover:bg-violet-500/[0.08]">
          <ImagePlus aria-hidden="true" size={16} />
          Bilgisayardan Görsel Seç
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.currentTarget.value = "";
              if (!file) return;
              if (file.size > 8 * 1024 * 1024) {
                setMessageType("error");
                setMessage("Kaynak görsel en fazla 8 MB olabilir.");
                return;
              }
              setCrop({
                source: URL.createObjectURL(file),
                fileName: file.name,
              });
              setZoom(1);
              setOffsetX(0);
              setOffsetY(0);
              setMessage("");
              setMessageType("error");
            }}
          />
        </label>
      </div>
      {message ? (
        <p
          role={messageType === "error" ? "alert" : "status"}
          className={`mt-2 text-xs ${
            messageType === "error" ? "text-rose-300" : "text-emerald-300"
          }`}
        >
          {message}
        </p>
      ) : null}

      {crop ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-title"
            className="w-full max-w-2xl rounded-[24px] border border-white/[0.1] bg-[#11121a] p-4 shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 id="crop-title" className="font-semibold text-white">
                  Kapak Görselini Ayarla
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  {variant === "avatar"
                    ? "Avatar kare biçimde kırpılacak."
                    : variant === "banner"
                      ? "Banner geniş 3:1 ölçüsünde kırpılacak."
                      : "Görsel tüm kartlarda aynı 16:9 ölçüsünde gösterilecek."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCrop}
                aria-label="Kırpma ekranını kapat"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] text-zinc-400 hover:text-white"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>

            <div
              className={`mt-5 overflow-hidden rounded-[18px] border border-violet-400/20 bg-black ${
                variant === "avatar"
                  ? "mx-auto aspect-square max-w-md"
                  : variant === "banner"
                    ? "aspect-[3/1]"
                    : "aspect-video"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imageRef}
                src={crop.source}
                alt="Kırpılacak görsel"
                className="h-full w-full object-cover"
                style={{
                  transform: `scale(${zoom}) translate(${offsetX / 8}%, ${offsetY / 8}%)`,
                }}
              />
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <CropSlider label="Yakınlaştır" min={1} max={2} step={0.01} value={zoom} onChange={setZoom} />
              <CropSlider label="Yatay konum" min={-100} max={100} step={1} value={offsetX} onChange={setOffsetX} />
              <CropSlider label="Dikey konum" min={-100} max={100} step={1} value={offsetY} onChange={setOffsetY} />
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeCrop}
                className="h-11 rounded-[14px] border border-white/[0.08] px-5 text-sm text-zinc-300"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={isUploading}
                onClick={uploadCrop}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-[14px] bg-violet-600 px-5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isUploading ? (
                  <LoaderCircle className="animate-spin" size={17} />
                ) : (
                  <Crop size={17} />
                )}
                {isUploading ? "Yükleniyor..." : "Kırp ve Kullan"}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function CropSlider({
  label,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="text-xs font-medium text-zinc-400">
      {label}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 w-full accent-violet-500"
      />
    </label>
  );
}
