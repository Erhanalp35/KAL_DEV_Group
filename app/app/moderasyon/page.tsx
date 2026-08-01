import type { Metadata } from "next";
import {
  Crown,
  MessageSquareWarning,
  Radio,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  closeVoiceRoomAction,
  deleteCommunityPostAction,
  removeMessageAction,
  updateUserRoleAction,
} from "@/app/app/moderasyon/actions";
import AwardSelectionManager from "@/components/moderation/AwardSelectionManager";
import CommunityPostComposer from "@/components/moderation/CommunityPostComposer";
import { requireModerator } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Moderasyon" };

const inputClass =
  "h-10 w-full rounded-[12px] border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-violet-400/40";

export default async function ModerationPage() {
  const moderator = await requireModerator();
  const prisma = getPrisma();
  const [awards, posts, rooms, messages, users, showcaseEntries] = await Promise.all([
    prisma.featuredAward.findMany({
      include: {
        participants: {
          orderBy: { position: "asc" },
          include: { user: { select: { kalCode: true } } },
        },
      },
    }),
    prisma.communityPost.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { author: { select: { displayName: true } } },
    }),
    prisma.voiceRoom.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      include: {
        owner: { select: { displayName: true } },
        _count: { select: { participants: { where: { isActive: true } } } },
      },
    }),
    prisma.message.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        sender: { select: { displayName: true, kalCode: true } },
        conversation: { select: { title: true, type: true } },
      },
    }),
    prisma.user.findMany({
      where: { platformRole: { in: ["MODERATOR", "ADMIN"] } },
      orderBy: { displayName: "asc" },
      select: {
        id: true,
        displayName: true,
        kalCode: true,
        platformRole: true,
      },
    }),
    prisma.showcaseEntry.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
      select: {
        id: true,
        title: true,
        summary: true,
        type: true,
        coverUrl: true,
        _count: { select: { contributors: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-7">
      <header className="rounded-[26px] border border-violet-400/15 bg-violet-500/[0.045] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-violet-600 text-white">
            <ShieldCheck aria-hidden="true" size={23} />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
              Yetkili Alanı
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-[-0.04em] text-white">
              Moderasyon Merkezi
            </h1>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-6 text-zinc-400">
          Topluluk yayınlarını, mesaj güvenliğini, canlı odaları ve ana sayfa
          vitrinini tek merkezden yönet.
        </p>
      </header>

      {moderator.platformRole === "ADMIN" ? (
        <Panel icon={Users} title="Yetkili Hesaplar">
          <form action={updateUserRoleAction} className="grid gap-3 sm:grid-cols-[1fr_180px_auto]">
            <input
              name="kalCode"
              required
              pattern="KD-[0-9]{9}"
              placeholder="KD-123456789"
              className={inputClass}
            />
            <select name="role" className={inputClass} defaultValue="MODERATOR">
              <option value="USER">Normal kullanıcı</option>
              <option value="MODERATOR">Moderatör</option>
              <option value="ADMIN">Yönetici</option>
            </select>
            <button className="h-10 rounded-[12px] bg-violet-600 px-4 text-sm font-semibold text-white hover:bg-violet-500">
              Rolü Güncelle
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {users.map((user) => (
              <span
                key={user.id}
                className="rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300"
              >
                {user.displayName} · {user.kalCode} ·{" "}
                {user.platformRole === "ADMIN" ? "Yönetici" : "Moderatör"}
              </span>
            ))}
          </div>
        </Panel>
      ) : null}

      <Panel icon={Send} title="Topluluk Yayını">
        <CommunityPostComposer />
        <div className="mt-5 space-y-2">
          {posts.map((post) => (
            <div key={post.id} className="flex items-center gap-3 rounded-[13px] bg-black/15 p-3">
              <p data-user-content className="line-clamp-1 flex-1 text-sm text-zinc-400">
                <strong className="text-zinc-200">{post.author.displayName}:</strong>{" "}
                {post.content}
              </p>
              <form action={deleteCommunityPostAction}>
                <input type="hidden" name="postId" value={post.id} />
                <button className="text-xs font-medium text-rose-300 hover:text-rose-200">
                  Kaldır
                </button>
              </form>
            </div>
          ))}
        </div>
      </Panel>

      <Panel icon={Crown} title="Ana Sayfa Öne Çıkanları">
        <p className="-mt-2 mb-5 text-xs leading-5 text-zinc-500">
          Yalnızca kullanıcıların yayınladığı tamamlanmış oyun ve tasarımlar
          seçilebilir. Kapak, açıklama ve katılımcılar seçilen eserden alınır.
        </p>
        <AwardSelectionManager
          entries={showcaseEntries.map((entry) => ({
            id: entry.id,
            title: entry.title,
            summary: entry.summary,
            type: entry.type,
            coverUrl: entry.coverUrl,
            contributorCount: entry._count.contributors,
          }))}
          awards={awards.map((award) => ({
            slot: award.slot,
            showcaseEntryId: award.showcaseEntryId,
            period: award.period,
          }))}
        />
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel icon={Radio} title="Canlı Odalar">
          <div className="space-y-2">
            {rooms.length ? rooms.map((room) => (
              <div key={room.id} className="flex items-center gap-3 rounded-[13px] bg-black/15 p-3">
                <div className="min-w-0 flex-1">
                  <p data-user-content className="truncate text-sm font-medium text-zinc-200">{room.title}</p>
                  <p className="text-xs text-zinc-600">{room.owner.displayName} · {room._count.participants}/{room.capacity}</p>
                </div>
                <form action={closeVoiceRoomAction}>
                  <input type="hidden" name="roomId" value={room.id} />
                  <button className="text-xs font-medium text-rose-300">Odayı Kapat</button>
                </form>
              </div>
            )) : <Empty text="Aktif oda bulunmuyor." />}
          </div>
        </Panel>

        <Panel icon={MessageSquareWarning} title="Son Mesajlar">
          <div className="max-h-96 space-y-2 overflow-y-auto">
            {messages.length ? messages.map((message) => (
              <div key={message.id} className="flex items-start gap-3 rounded-[13px] bg-black/15 p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-zinc-300">
                    {message.sender.displayName} · {message.sender.kalCode}
                  </p>
                  <p data-user-content className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500">{message.content}</p>
                </div>
                <form action={removeMessageAction}>
                  <input type="hidden" name="messageId" value={message.id} />
                  <button className="text-xs font-medium text-rose-300">Kaldır</button>
                </form>
              </div>
            )) : <Empty text="İncelenecek mesaj bulunmuyor." />}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Panel({ icon: Icon, title, children }: { icon: typeof Users; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[24px] border border-white/[0.075] bg-white/[0.03] p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-2.5">
        <Icon aria-hidden="true" size={18} className="text-violet-400" />
        <h2 className="font-semibold text-zinc-100">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-[13px] bg-black/15 p-4 text-sm text-zinc-600">{text}</p>;
}
