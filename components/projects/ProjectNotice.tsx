import { AlertCircle, CheckCircle2 } from "lucide-react";

const NOTICE_MESSAGES: Record<
  string,
  { message: string; tone: "success" | "error" }
> = {
  olusturuldu: {
    message: "Projen başarıyla oluşturuldu.",
    tone: "success",
  },
  guncellendi: {
    message: "Proje bilgileri başarıyla güncellendi.",
    tone: "success",
  },
  "durum-guncellendi": {
    message: "Proje durumu güncellendi.",
    tone: "success",
  },
  yayinlandi: {
    message: "Proje yayınlandı ve keşfedilebilir hâle getirildi.",
    tone: "success",
  },
  "taslaga-alindi": {
    message: "Proje taslağa alındı.",
    tone: "success",
  },
  silindi: {
    message: "Proje kalıcı olarak silindi.",
    tone: "success",
  },
  "islem-basarisiz": {
    message: "İşlem tamamlanamadı. Lütfen tekrar deneyin.",
    tone: "error",
  },
};

export default function ProjectNotice({ code }: { code?: string }) {
  const notice = code ? NOTICE_MESSAGES[code] : undefined;

  if (!notice) {
    return null;
  }

  const Icon = notice.tone === "success" ? CheckCircle2 : AlertCircle;

  return (
    <div
      role={notice.tone === "error" ? "alert" : "status"}
      className={`mb-5 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
        notice.tone === "success"
          ? "border-emerald-400/15 bg-emerald-500/[0.07] text-emerald-200"
          : "border-rose-400/15 bg-rose-500/[0.07] text-rose-200"
      }`}
    >
      <Icon aria-hidden="true" size={17} className="shrink-0" />
      {notice.message}
    </div>
  );
}
