import type { Metadata } from "next";
import Link from "next/link";
import { FolderKanban, Radio, UserRoundSearch, Users } from "lucide-react";
import { requireCurrentUser } from "@/lib/auth/current-user";

export const metadata: Metadata = {
  title: "Ana Sayfa",
};

const QUICK_LINKS = [
  {
    title: "Projeler",
    description: "Projelerini görüntüle ve yönet.",
    href: "/app/projeler",
    icon: FolderKanban,
  },
  {
    title: "Ekip Bul",
    description: "Birlikte üreteceğin ekip arkadaşlarını keşfet.",
    href: "/app/ekip-bul",
    icon: UserRoundSearch,
  },
  {
    title: "Topluluk",
    description: "KAL DEV topluluğuna katıl.",
    href: "/app/topluluk",
    icon: Users,
  },
  {
    title: "Sesli Odalar",
    description: "Canlı üretim ve sohbet odalarını keşfet.",
    href: "/app/sesli-odalar",
    icon: Radio,
  },
] as const;

export default async function ApplicationHomePage() {
  const user = await requireCurrentUser();
  const displayName = user.displayName.trim() || user.username;

  return (
    <div>
      <section className="relative overflow-hidden rounded-[26px] border border-white/[0.07] bg-white/[0.035] px-5 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.035),0_24px_70px_rgba(0,0,0,0.15)] backdrop-blur-xl sm:px-8 sm:py-10">
        <span
          aria-hidden="true"
          className="absolute -right-24 -top-32 h-72 w-72 rounded-full bg-violet-600/[0.11] blur-[90px]"
        />
        <div className="relative">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-400">
            KAL DEV Çalışma Alanı
          </p>
          <h2 className="mt-3 text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.045em] text-white">
            Hoş geldin, {displayName}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400 sm:text-base">
            Üretmeye devam etmek için kullanmak istediğin alanı seç.
          </p>
        </div>
      </section>

      <section aria-labelledby="quick-links-title" className="mt-7 sm:mt-9">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-600">
              Hızlı Erişim
            </p>
            <h2
              id="quick-links-title"
              className="mt-1.5 text-xl font-semibold tracking-[-0.03em] text-zinc-100 sm:text-2xl"
            >
              Nereye devam etmek istersin?
            </h2>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group relative min-h-[170px] overflow-hidden rounded-[22px] border border-white/[0.075] bg-white/[0.035] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.025)] transition-[transform,background-color,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-400/25 hover:bg-white/[0.055] hover:shadow-[0_18px_45px_rgba(0,0,0,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 motion-reduce:transform-none"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-violet-300/10 bg-violet-500/[0.11] text-violet-300 transition-colors duration-200 group-hover:bg-violet-500/[0.16] group-hover:text-violet-200">
                  <Icon aria-hidden="true" size={20} />
                </span>
                <h3 className="mt-6 text-base font-semibold text-zinc-100">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-5 text-zinc-500">
                  {item.description}
                </p>
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-5 right-5 h-px scale-x-0 bg-violet-400/40 transition-transform duration-200 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
