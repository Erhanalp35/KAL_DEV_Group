import type { Metadata } from "next";
import Link from "next/link";
import {
  Bell,
  Check,
  CheckCheck,
  MessageCircle,
  ShieldAlert,
  UserPlus,
  Users,
} from "lucide-react";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/app/bildirimler/actions";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Bildirimler" };

export default async function NotificationsPage() {
  const user = await requireCurrentUser();
  const notifications = await getPrisma().notification.findMany({
    where: { recipientId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      type: true,
      title: true,
      body: true,
      href: true,
      isRead: true,
      createdAt: true,
    },
  });
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="mx-auto max-w-4xl">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
            Etkinlik Merkezi
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white">
            Bildirimler
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            {unreadCount > 0
              ? `${unreadCount} okunmamış bildirimin bulunuyor.`
              : "Tüm bildirimlerini okudun."}
          </p>
        </div>
        {unreadCount > 0 ? (
          <form action={markAllNotificationsReadAction}>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-[13px] border border-white/[0.09] bg-white/[0.04] px-4 text-sm text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <CheckCheck aria-hidden="true" size={16} />
              Tümünü Okundu İşaretle
            </button>
          </form>
        ) : null}
      </header>

      <section className="mt-6 overflow-hidden rounded-[22px] border border-white/[0.075] bg-white/[0.025]">
        {notifications.length > 0 ? (
          <div className="divide-y divide-white/[0.06]">
            {notifications.map((notification) => {
              const Icon = notificationIcon(notification.type);
              const body = (
                <div className="flex min-w-0 flex-1 gap-3.5">
                  <span
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] ${
                      notification.isRead
                        ? "bg-white/[0.04] text-zinc-500"
                        : "bg-violet-500/[0.12] text-violet-300"
                    }`}
                  >
                    <Icon aria-hidden="true" size={18} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-zinc-100">
                      {notification.title}
                    </h2>
                    <p className="mt-1 text-sm leading-5 text-zinc-500">
                      {notification.body}
                    </p>
                    <p className="mt-2 text-[11px] text-zinc-600">
                      {notification.createdAt.toLocaleString("tr-TR", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                </div>
              );

              return (
                <article
                  key={notification.id}
                  className={`flex gap-3 px-4 py-4 sm:px-5 ${
                    notification.isRead ? "" : "bg-violet-500/[0.025]"
                  }`}
                >
                  {notification.href ? (
                    <Link href={notification.href} className="min-w-0 flex-1">
                      {body}
                    </Link>
                  ) : (
                    body
                  )}
                  {!notification.isRead ? (
                    <form action={markNotificationReadAction}>
                      <input
                        type="hidden"
                        name="notificationId"
                        value={notification.id}
                      />
                      <button
                        type="submit"
                        aria-label="Okundu işaretle"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-500 hover:bg-white/[0.06] hover:text-white"
                      >
                        <Check aria-hidden="true" size={16} />
                      </button>
                    </form>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
            <Bell aria-hidden="true" size={30} className="text-zinc-600" />
            <h2 className="mt-4 font-semibold text-zinc-300">
              Henüz bildirimin yok
            </h2>
            <p className="mt-1 max-w-sm text-sm leading-6 text-zinc-600">
              Projeler, ekip başvuruları ve topluluk etkileşimleri burada
              görünecek.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function notificationIcon(type: string) {
  if (type.startsWith("APPLICATION") || type === "PROJECT_INVITE") return Users;
  if (type === "FOLLOW") return UserPlus;
  if (type === "MESSAGE" || type === "COMMENT" || type === "REACTION") {
    return MessageCircle;
  }
  if (type === "MODERATION") return ShieldAlert;
  return Bell;
}

