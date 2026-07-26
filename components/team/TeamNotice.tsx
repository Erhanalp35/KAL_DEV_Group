import { AlertCircle, CheckCircle2 } from "lucide-react";

const NOTICE_MESSAGES: Record<
  string,
  { message: string; tone: "success" | "error" }
> = {
  "rol-olusturuldu": {
    message: "Yeni ekip rolü başarıyla yayınlandı.",
    tone: "success",
  },
  "rol-guncellendi": {
    message: "Ekip rolü başarıyla güncellendi.",
    tone: "success",
  },
  "rol-kapatildi": {
    message: "Ekip rolü başvurulara kapatıldı.",
    tone: "success",
  },
  "basvuru-gonderildi": {
    message: "Başvurun proje ekibine gönderildi.",
    tone: "success",
  },
  "basvuru-geri-cekildi": {
    message: "Başvurun geri çekildi.",
    tone: "success",
  },
  "kabul-edildi": {
    message: "Başvuru kabul edildi ve kullanıcı takıma eklendi.",
    tone: "success",
  },
  reddedildi: {
    message: "Başvuru reddedildi.",
    tone: "success",
  },
  "uye-cikarildi": {
    message: "Takım üyesi projeden çıkarıldı.",
    tone: "success",
  },
  "kabul-basarisiz": {
    message:
      "Başvuru kabul edilemedi. Başvurunun durumu veya rol kontenjanı değişmiş olabilir.",
    tone: "error",
  },
  "uye-cikarma-basarisiz": {
    message: "Takım üyesi çıkarılamadı. Lütfen sayfayı yenileyip tekrar dene.",
    tone: "error",
  },
  "islem-basarisiz": {
    message: "İşlem tamamlanamadı. Lütfen tekrar dene.",
    tone: "error",
  },
};

export default function TeamNotice({ code }: { code?: string }) {
  const notice = code ? NOTICE_MESSAGES[code] : undefined;

  if (!notice) {
    return null;
  }

  const Icon = notice.tone === "success" ? CheckCircle2 : AlertCircle;

  return (
    <div
      role={notice.tone === "error" ? "alert" : "status"}
      className={`mb-5 flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
        notice.tone === "success"
          ? "border-emerald-400/15 bg-emerald-500/[0.07] text-emerald-200"
          : "border-rose-400/15 bg-rose-500/[0.07] text-rose-200"
      }`}
    >
      <Icon aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
      {notice.message}
    </div>
  );
}

