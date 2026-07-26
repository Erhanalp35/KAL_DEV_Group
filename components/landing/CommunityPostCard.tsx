import type { CSSProperties, ReactNode } from "react";
import {
  ArrowUpRight,
  Bookmark,
  Boxes,
  Eye,
  FileCode2,
  Gamepad2,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Palette,
  Play,
  UserPlus,
} from "lucide-react";

export type CommunityPost = {
  slug: string;
  author: string;
  initials: string;
  kind: "game" | "design" | "devlog" | "team" | "threeD";
  kindLabel: string;
  time: string;
  title: string;
  description: string;
  tags: string[];
  likes: string;
  comments: string;
  views: string;
  featured?: boolean;
};

const KIND_STYLES: Record<CommunityPost["kind"], string> = {
  game: "from-[#241542] via-[#141b39] to-[#0b0f1d]",
  design: "from-[#302044] via-[#1e183b] to-[#101120]",
  devlog: "from-[#112b3d] via-[#141e34] to-[#0c111d]",
  team: "from-[#2f182d] via-[#201833] to-[#10101d]",
  threeD: "from-[#12363b] via-[#14273a] to-[#0c111e]",
};

const AVATAR_STYLES: Record<CommunityPost["kind"], string> = {
  game: "bg-violet-600",
  design: "bg-fuchsia-600",
  devlog: "bg-blue-600",
  team: "bg-rose-600",
  threeD: "bg-cyan-600",
};

function PostTypeIcon({ kind }: { kind: CommunityPost["kind"] }) {
  const className = "text-violet-300";

  if (kind === "design") {
    return <Palette aria-hidden="true" size={15} className={className} />;
  }

  if (kind === "devlog") {
    return <FileCode2 aria-hidden="true" size={15} className={className} />;
  }

  if (kind === "team") {
    return <UserPlus aria-hidden="true" size={15} className={className} />;
  }

  if (kind === "threeD") {
    return <Boxes aria-hidden="true" size={15} className={className} />;
  }

  return <Gamepad2 aria-hidden="true" size={15} className={className} />;
}

function PrototypeFrame({
  post,
  children,
}: {
  post: CommunityPost;
  children: ReactNode;
}) {
  return (
    <div
      className={`community-prototype relative overflow-hidden rounded-[17px] bg-gradient-to-br ${KIND_STYLES[post.kind]} ${
        post.featured ? "h-[190px] sm:h-[210px]" : "h-[108px]"
      }`}
    >
      <span className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:38px_38px]" />
      <span className="absolute -right-14 -top-14 h-40 w-40 rounded-full bg-violet-400/15 blur-3xl" />
      {children}
    </div>
  );
}

function PostPrototype({ post }: { post: CommunityPost }) {
  if (post.kind === "game") {
    return (
      <PrototypeFrame post={post}>
        <button
          type="button"
          aria-label="Oynanış videosu ön izlemesini oynat"
          className="community-play absolute left-1/2 top-1/2 z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/30 text-white shadow-xl backdrop-blur-xl transition-transform duration-200 ease-out hover:-translate-x-1/2 hover:-translate-y-1/2 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
        >
          <Play aria-hidden="true" size={18} className="ml-0.5 fill-white" />
        </button>
        <div className="absolute inset-x-4 bottom-4">
          <div className="h-1 overflow-hidden rounded-full bg-white/10">
            <span className="block h-full w-[38%] rounded-full bg-violet-400" />
          </div>
          <span className="mt-2 block text-right text-[9px] font-semibold text-white/65">
            0:42
          </span>
        </div>
      </PrototypeFrame>
    );
  }

  if (post.kind === "design") {
    return (
      <PrototypeFrame post={post}>
        <div className="absolute inset-4 grid grid-cols-[0.65fr_1.35fr] gap-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.045] p-2">
            <span className="block h-2 w-8 rounded-full bg-fuchsia-300/35" />
            <span className="mt-2 block h-5 rounded-lg bg-white/[0.05]" />
            <span className="mt-1.5 block h-5 rounded-lg bg-white/[0.05]" />
          </div>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-black/10 p-2">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <span
                key={item}
                className="rounded-lg border border-white/[0.07] bg-violet-300/[0.07]"
              />
            ))}
          </div>
        </div>
      </PrototypeFrame>
    );
  }

  if (post.kind === "devlog") {
    return (
      <PrototypeFrame post={post}>
        <div className="absolute inset-4 rounded-xl border border-white/10 bg-black/15 p-3 font-mono text-[8px]">
          <span className="block text-blue-300/70">quest.initialize()</span>
          <span className="mt-2 block w-[78%] text-white/35">
            dialogue.branch(playerChoice)
          </span>
          <span className="mt-2 block w-[62%] text-violet-300/60">
            world.updateNarrative()
          </span>
        </div>
      </PrototypeFrame>
    );
  }

  if (post.kind === "team") {
    return (
      <PrototypeFrame post={post}>
        <div className="absolute inset-4 flex items-center justify-between gap-3">
          <div className="flex">
            {["AY", "MK", "SE"].map((avatar, index) => (
              <span
                key={avatar}
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#171421] text-[8px] font-bold text-white ${
                  index > 0 ? "-ml-2" : ""
                } ${index === 0 ? "bg-rose-500" : "bg-violet-600"}`}
              >
                {avatar}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap justify-end gap-1.5">
            <span className="rounded-lg border border-white/10 bg-white/[0.05] px-2 py-1 text-[8px] text-white/55">
              Composer
            </span>
            <span className="rounded-lg border border-white/10 bg-white/[0.05] px-2 py-1 text-[8px] text-white/55">
              Sound FX
            </span>
          </div>
        </div>
      </PrototypeFrame>
    );
  }

  return (
    <PrototypeFrame post={post}>
      <div className="absolute inset-4">
        <span className="absolute bottom-2 left-[18%] h-12 w-16 skew-y-6 rounded-lg border border-white/10 bg-cyan-300/[0.08]" />
        <span className="absolute bottom-3 left-[45%] h-16 w-11 -skew-y-6 rounded-lg border border-white/10 bg-white/[0.045]" />
        <span className="absolute bottom-2 right-[12%] h-10 w-14 rounded-lg border border-white/10 bg-blue-300/[0.06]" />
        <span className="absolute right-[23%] top-1 h-5 w-5 rounded-full bg-amber-200/40 blur-sm" />
      </div>
    </PrototypeFrame>
  );
}

export default function CommunityPostCard({
  post,
  index,
  layoutClassName,
}: {
  post: CommunityPost;
  index: number;
  layoutClassName: string;
}) {
  return (
    <div
      className={`community-card-reveal ${layoutClassName} ${
        post.featured ? "community-card-reveal-featured" : ""
      }`}
      style={{ "--community-delay": `${index * 80}ms` } as CSSProperties}
    >
      <article
        className={`community-post-card group ${
          post.featured ? "community-post-featured" : ""
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`community-post-avatar flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[var(--kal-surface-strong)] text-[9px] font-bold text-white ${AVATAR_STYLES[post.kind]}`}
              style={
                { "--community-avatar-delay": `${230 + index * 80}ms` } as CSSProperties
              }
            >
              {post.initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--kal-text)]">
                {post.author}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[var(--kal-muted)]">
                <PostTypeIcon kind={post.kind} />
                {post.kindLabel}
                <span aria-hidden="true">·</span>
                {post.time}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label={`${post.title} için diğer seçenekler`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[var(--kal-muted)] transition-colors duration-200 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <MoreHorizontal aria-hidden="true" size={17} />
          </button>
        </div>

        {post.featured && (
          <span className="mt-4 inline-flex rounded-full border border-violet-400/20 bg-violet-500/[0.08] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-violet-400">
            Öne Çıkan
          </span>
        )}

        <h3
          className={`mt-4 font-bold tracking-[-0.025em] text-[var(--kal-text)] ${
            post.featured ? "text-2xl sm:text-[1.65rem]" : "text-lg"
          }`}
        >
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-[var(--kal-muted)]">
          {post.description}
        </p>

        <div className="mt-4">
          <PostPrototype post={post} />
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="community-tag rounded-xl border border-[var(--kal-border)] bg-[var(--kal-control)] px-2.5 py-1.5 text-[9px] font-medium text-[var(--kal-text-soft)]"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--kal-border)] pt-4">
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-medium text-[var(--kal-muted)]">
            <span className="community-like inline-flex items-center gap-1.5">
              <Heart aria-hidden="true" size={13} className="text-rose-400" />
              {post.likes}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle
                aria-hidden="true"
                size={13}
                className="text-violet-400"
              />
              {post.comments}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Eye aria-hidden="true" size={13} className="text-blue-400" />
              {post.views}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={`${post.title} paylaşımını kaydet`}
              className="group/save flex h-8 w-8 items-center justify-center rounded-xl border border-transparent text-[var(--kal-muted)] transition-[border-color,background-color,color,box-shadow] duration-200 hover:border-violet-400/15 hover:bg-violet-500/[0.07] hover:text-violet-400 hover:shadow-[0_6px_18px_rgba(124,58,237,0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <Bookmark
                aria-hidden="true"
                size={14}
                className="transition-[fill] duration-200 group-hover/save:fill-violet-400/20"
              />
            </button>
            <a
              href={`/topluluk/${post.slug}`}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-semibold text-[var(--kal-text-soft)] transition-[background-color,color] duration-200 hover:bg-[var(--kal-control-hover)] hover:text-[var(--kal-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              Paylaşımı Aç
              <ArrowUpRight aria-hidden="true" size={13} />
            </a>
          </div>
        </div>
      </article>
    </div>
  );
}
