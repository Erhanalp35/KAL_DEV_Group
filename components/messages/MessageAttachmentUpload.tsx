"use client";

import { useState } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";

export default function MessageAttachmentUpload() {
  const [url, setUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Yalnızca JPG, PNG veya WebP görseli gönderebilirsin.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Görsel en fazla 5 MB olabilir.");
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const body = new FormData();
      body.append("file", file);
      body.append("kind", "MESSAGE_ATTACHMENT");
      const response = await fetch("/api/upload/image", {
        method: "POST",
        body,
      });
      const result = (await response.json()) as {
        url?: string;
        message?: string;
      };

      if (!response.ok || !result.url) {
        throw new Error(result.message ?? "Görsel yüklenemedi.");
      }

      setUrl(result.url);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Görsel yüklenemedi.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="shrink-0">
      <input type="hidden" name="attachmentUrl" value={url} />
      {url ? (
        <div className="relative h-20 w-28 overflow-hidden rounded-[12px] border border-white/[0.1] bg-black/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Gönderilecek görsel" className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={() => setUrl("")}
            aria-label="Görseli kaldır"
            className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-lg bg-black/65 text-white"
          >
            <X aria-hidden="true" size={13} />
          </button>
        </div>
      ) : (
        <label className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[13px] border border-white/[0.08] bg-white/[0.04] text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-violet-300">
          {isUploading ? (
            <LoaderCircle aria-label="Görsel yükleniyor" size={17} className="animate-spin" />
          ) : (
            <ImagePlus aria-label="Mesaja görsel ekle" size={18} />
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={isUploading}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.currentTarget.value = "";
              if (file) void upload(file);
            }}
          />
        </label>
      )}
      {error ? <p className="mt-1 max-w-48 text-[10px] text-rose-300">{error}</p> : null}
    </div>
  );
}
