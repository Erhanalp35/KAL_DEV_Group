import type { Metadata } from "next";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import SettingsForm from "@/components/profile/SettingsForm";
import {
  cancelAccountDeletionAction,
  requestAccountDeletionAction,
} from "@/app/app/profil/actions";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Ayarlar",
};

const defaultSettings = {
  profileVisibility: "PUBLIC" as const,
  messagePermission: "REQUESTS" as const,
  theme: "SYSTEM" as const,
  showOnlineStatus: true,
  showActivity: true,
  notifyApplications: true,
  notifyProjectInvites: true,
  notifyComments: true,
  notifyReactions: true,
  notifyFollows: true,
  notifyMessages: true,
};

export default async function SettingsPage() {
  const user = await requireCurrentUser();
  const settings = await getPrisma().userSettings.findUnique({
    where: { userId: user.id },
    select: {
      profileVisibility: true,
      messagePermission: true,
      theme: true,
      showOnlineStatus: true,
      showActivity: true,
      notifyApplications: true,
      notifyProjectInvites: true,
      notifyComments: true,
      notifyReactions: true,
      notifyFollows: true,
      notifyMessages: true,
    },
  });

  return (
    <div className="space-y-7">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
          Hesap Merkezi
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white">
          Ayarlar
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
          Gizlilik, bildirim ve hesap tercihlerini tek yerden yönet.
        </p>
      </header>

      <section className="rounded-[24px] border border-white/[0.075] bg-white/[0.03] p-5 sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-violet-500/[0.12] text-violet-300">
            <ShieldCheck aria-hidden="true" size={19} />
          </span>
          <div>
            <h2 className="font-semibold text-zinc-100">Gizlilik ve bildirimler</h2>
            <p className="text-xs text-zinc-500">
              Tercihler yalnızca hesabına uygulanır.
            </p>
          </div>
        </div>
        <SettingsForm settings={settings ?? defaultSettings} />
      </section>

      <section className="rounded-[24px] border border-rose-400/[0.16] bg-rose-500/[0.035] p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <AlertTriangle
            aria-hidden="true"
            size={20}
            className="mt-0.5 text-rose-300"
          />
          <div className="flex-1">
            <h2 className="font-semibold text-zinc-100">Hesabı kapat</h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-zinc-500">
              İstekten sonra hesabın 14 gün boyunca geri alınabilir. Süre
              dolduğunda kişisel veriler anonimleştirilir; ortak proje katkıları
              korunur.
            </p>
            {user.accountStatus === "DEACTIVATION_PENDING" ? (
              <form action={cancelAccountDeletionAction}>
                <button
                  type="submit"
                  className="mt-4 h-10 rounded-[13px] border border-emerald-400/20 bg-emerald-500/[0.08] px-4 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/[0.13] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60"
                >
                  Hesap Silme İsteğini İptal Et
                </button>
              </form>
            ) : (
              <form action={requestAccountDeletionAction}>
                <button
                  type="submit"
                  className="mt-4 h-10 rounded-[13px] border border-rose-400/20 bg-rose-500/[0.08] px-4 text-sm font-semibold text-rose-200 transition-colors hover:bg-rose-500/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/60"
                >
                  14 Günlük Silme Sürecini Başlat
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

