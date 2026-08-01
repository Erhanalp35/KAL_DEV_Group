import Image from "next/image";
import { Megaphone, ShieldCheck } from "lucide-react";

export type PublicCommunityAnnouncement = {
  id: string;
  content: string;
  imageUrl: string | null;
  createdAt: Date;
  author: {
    displayName: string;
    username: string;
    avatarUrl: string | null;
  };
};

export default function CommunityAnnouncements({
  announcements,
}: {
  announcements: PublicCommunityAnnouncement[];
}) {
  return (
    <section
      aria-label="Topluluk duyuruları"
      className="px-4 pb-20 pt-9 sm:px-6 sm:pb-24 sm:pt-10 lg:px-8 lg:pb-28"
    >
      <div className="mx-auto max-w-4xl space-y-4">
        {announcements.length ? (
          announcements.map((announcement) => (
            <article
              key={announcement.id}
              className="overflow-hidden rounded-[22px] border border-[var(--kal-border)] bg-[var(--kal-surface)] shadow-[0_18px_50px_rgba(0,0,0,0.12)] backdrop-blur-xl"
            >
              <div className="flex items-center gap-3 p-5">
                <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-violet-600 font-bold text-white">
                  {announcement.author.avatarUrl ? (
                    <Image
                      src={announcement.author.avatarUrl}
                      alt={`${announcement.author.displayName} profil resmi`}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    announcement.author.displayName
                      .charAt(0)
                      .toLocaleUpperCase("tr-TR")
                  )}
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-semibold text-[var(--kal-text)]">
                    <span className="truncate">
                      {announcement.author.displayName}
                    </span>
                    <ShieldCheck
                      aria-label="KAL DEV yetkilisi"
                      size={14}
                      className="shrink-0 text-violet-400"
                    />
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--kal-muted)]">
                    @{announcement.author.username} ·{" "}
                    {announcement.createdAt.toLocaleDateString("tr-TR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <p data-user-content className="whitespace-pre-wrap px-5 pb-5 text-sm leading-7 text-[var(--kal-text-soft)]">
                {announcement.content}
              </p>

              {announcement.imageUrl ? (
                <div className="relative aspect-[16/8] border-t border-[var(--kal-border)] bg-black/10">
                  <Image
                    src={announcement.imageUrl}
                    alt="Topluluk duyurusu görseli"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ) : null}
            </article>
          ))
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-[22px] border border-dashed border-[var(--kal-border)] bg-[var(--kal-surface)] px-6 text-center">
            <Megaphone
              aria-hidden="true"
              size={30}
              className="text-violet-400"
            />
            <h2 className="mt-3 font-semibold text-[var(--kal-text)]">
              Henüz topluluk duyurusu yok
            </h2>
            <p className="mt-1 text-sm text-[var(--kal-muted)]">
              İlk resmî KAL DEV duyurusu burada yayımlanacak.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
