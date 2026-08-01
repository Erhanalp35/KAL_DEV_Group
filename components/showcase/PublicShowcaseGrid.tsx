import Link from "next/link";
import { Gamepad2, Palette, Star, ThumbsUp } from "lucide-react";

type Entry = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  coverUrl: string;
  type: "GAME" | "DESIGN";
  reactions: { type: "LIKE" | "DISLIKE" }[];
  _count: { comments: number };
};

export default function PublicShowcaseGrid({ entries }: { entries: Entry[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {entries.map((entry) => {
        const likes = entry.reactions.filter((item) => item.type === "LIKE").length;
        const score = entry.reactions.length
          ? ((likes / entry.reactions.length) * 5).toFixed(1)
          : "0.0";
        const Icon = entry.type === "GAME" ? Gamepad2 : Palette;
        return (
          <Link
            key={entry.id}
            href={`/eserler/${entry.slug}`}
            className="group overflow-hidden rounded-[22px] border border-[var(--kal-border)] bg-[var(--kal-surface)] transition hover:-translate-y-1 hover:border-violet-400/30"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={entry.coverUrl}
              alt=""
              className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
            />
            <div className="p-5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-violet-400">
                <Icon size={13} />
                {entry.type === "GAME" ? "Oyun" : "Tasarım"}
              </span>
              <h2 data-user-content className="mt-2 text-xl font-semibold text-[var(--kal-text)]">
                {entry.title}
              </h2>
              <p data-user-content className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--kal-muted)]">
                {entry.summary}
              </p>
              <div className="mt-4 flex items-center gap-4 text-xs text-[var(--kal-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <ThumbsUp size={14} /> {likes}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="fill-amber-300 text-amber-300" size={14} />
                  {score}/5
                </span>
                <span>{entry._count.comments} yorum</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
