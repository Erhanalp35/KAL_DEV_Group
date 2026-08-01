import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle, MessagesSquare, Plus, Users } from "lucide-react";
import {
  createDirectConversationAction,
  createGroupConversationAction,
  respondMessageRequestAction,
} from "@/app/app/mesajlar/actions";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Mesajlar" };

function Avatar({
  src,
  name,
  isGroup = false,
}: {
  src?: string | null;
  name: string;
  isGroup?: boolean;
}) {
  if (src) {
    return (
      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[14px] border border-white/[0.08] bg-violet-500/[0.12]">
        <Image src={src} alt="" fill sizes="44px" unoptimized className="object-cover" />
      </span>
    );
  }

  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-violet-500/[0.12] text-sm font-bold text-violet-200">
      {isGroup ? <Users aria-hidden="true" size={19} /> : name.slice(0, 1).toLocaleUpperCase("tr-TR")}
    </span>
  );
}

export default async function MessagesPage() {
  const user = await requireCurrentUser();
  const [conversations, friendships, users] = await Promise.all([
    getPrisma().conversation.findMany({
      where: { members: { some: { userId: user.id } } },
      orderBy: { updatedAt: "desc" },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                displayName: true,
                kalCode: true,
                avatarUrl: true,
              },
            },
          },
        },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
    getPrisma().friendship.findMany({
      where: {
        status: "ACCEPTED",
        OR: [{ requesterId: user.id }, { addresseeId: user.id }],
      },
      include: {
        requester: { select: { id: true, displayName: true, kalCode: true } },
        addressee: { select: { id: true, displayName: true, kalCode: true } },
      },
    }),
    getPrisma().user.findMany({
      where: { id: { not: user.id }, accountStatus: "ACTIVE" },
      orderBy: { displayName: "asc" },
      take: 100,
      select: { id: true, displayName: true, kalCode: true },
    }),
  ]);

  const friends = friendships.map((item) =>
    item.requesterId === user.id ? item.addressee : item.requester,
  );
  const acceptedConversations = conversations.filter(
    (conversation) => conversation.requestStatus === "ACCEPTED",
  );
  const incomingRequests = conversations.filter(
    (conversation) =>
      conversation.requestStatus === "PENDING" &&
      conversation.creatorId !== user.id,
  );
  const outgoingRequests = conversations.filter(
    (conversation) =>
      conversation.requestStatus === "PENDING" &&
      conversation.creatorId === user.id,
  );

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section>
        <header>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">
            Özel İletişim
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white">Mesajlar</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Arkadaşlarınla birebir konuş veya çalışma grubu oluştur.
          </p>
        </header>

        <div className="mt-6 space-y-3">
          {acceptedConversations.length ? (
            acceptedConversations.map((conversation) => {
              const other = conversation.members.find(
                (member) => member.userId !== user.id,
              )?.user;
              const title =
                conversation.type === "GROUP" ? conversation.title : other?.displayName;
              const avatarUrl =
                conversation.type === "GROUP" ? conversation.avatarUrl : other?.avatarUrl;
              const lastMessage = conversation.messages[0];
              const preview = lastMessage?.deletedAt
                ? "Mesaj silindi."
                : lastMessage?.content ||
                  (lastMessage?.attachmentUrl
                    ? "Bir fotoğraf gönderildi."
                    : "Henüz mesaj yok.");

              return (
                <Link
                  key={conversation.id}
                  href={`/app/mesajlar/${conversation.id}`}
                  className="flex items-center gap-4 rounded-[18px] border border-white/[0.075] bg-white/[0.03] p-4 transition-colors hover:border-violet-400/20 hover:bg-white/[0.05]"
                >
                  <Avatar
                    src={avatarUrl}
                    name={title || "Konuşma"}
                    isGroup={conversation.type === "GROUP"}
                  />
                  <div className="min-w-0">
                    <h2 data-user-content={title ? "true" : undefined} className="truncate font-medium text-zinc-100">{title || "Konuşma"}</h2>
                    {conversation.type === "GROUP" && conversation.description ? (
                      <p data-user-content className="mt-0.5 truncate text-[11px] text-zinc-600">
                        {conversation.description}
                      </p>
                    ) : null}
                    <p className="mt-1 truncate text-xs text-zinc-500">{preview}</p>
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="flex min-h-60 flex-col items-center justify-center rounded-[22px] border border-dashed border-white/[0.08] text-zinc-600">
              <MessagesSquare aria-hidden="true" size={30} />
              <p className="mt-3 text-sm">Henüz bir konuşman yok.</p>
            </div>
          )}
        </div>
      </section>

      <aside className="space-y-5">
        {incomingRequests.length ? (
          <section className="rounded-[22px] border border-violet-400/15 bg-violet-500/[0.045] p-5">
            <h2 className="font-semibold text-zinc-200">Mesaj İstekleri</h2>
            <div className="mt-3 space-y-2">
              {incomingRequests.map((conversation) => {
                const sender = conversation.members.find(
                  (member) => member.userId === conversation.creatorId,
                )?.user;
                return (
                  <div key={conversation.id} className="rounded-[13px] bg-black/15 p-3">
                    <p className="text-sm font-medium text-zinc-200">
                      {sender?.displayName ?? "Kullanıcı"}
                    </p>
                    <form action={respondMessageRequestAction} className="mt-2 flex gap-2">
                      <input type="hidden" name="conversationId" value={conversation.id} />
                      <button name="intent" value="accept" className="h-9 flex-1 rounded-xl bg-violet-600 text-xs font-semibold text-white">Kabul Et</button>
                      <button name="intent" value="reject" className="h-9 flex-1 rounded-xl border border-white/[0.08] text-xs text-zinc-400">Reddet</button>
                    </form>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}

        {outgoingRequests.length ? (
          <p className="rounded-[14px] border border-white/[0.07] bg-white/[0.03] p-3 text-xs text-zinc-500">
            {outgoingRequests.length} mesaj isteği için yanıt bekleniyor.
          </p>
        ) : null}

        <section className="rounded-[22px] border border-white/[0.075] bg-white/[0.03] p-5">
          <h2 className="font-semibold text-zinc-200">Yeni özel mesaj</h2>
          <form action={createDirectConversationAction} className="mt-3 space-y-3">
            <select name="friendId" required className="h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-zinc-200">
              <option value="">Arkadaş seç</option>
              {friends.map((friend) => <option key={friend.id} value={friend.id}>{friend.displayName} · {friend.kalCode}</option>)}
            </select>
            <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[12px] bg-violet-600 text-sm font-semibold text-white">
              <MessageCircle aria-hidden="true" size={15} /> Konuşmayı Aç
            </button>
          </form>
        </section>

        <section className="rounded-[22px] border border-white/[0.075] bg-white/[0.03] p-5">
          <h2 className="font-semibold text-zinc-200">Mesaj isteği gönder</h2>
          <p className="mt-1 text-xs leading-5 text-zinc-600">
            Arkadaşın olmayan bir kişi kabul etmeden sohbet başlayamaz.
          </p>
          <form action={createDirectConversationAction} className="mt-3 space-y-3">
            <select name="targetId" required className="h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-zinc-200">
              <option value="">Kullanıcı seç</option>
              {users.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.displayName} · {candidate.kalCode}</option>)}
            </select>
            <button className="h-10 w-full rounded-[12px] border border-violet-400/25 bg-violet-500/[0.1] text-sm font-semibold text-violet-200">Mesaj İsteği Gönder</button>
          </form>
        </section>

        <section className="rounded-[22px] border border-white/[0.075] bg-white/[0.03] p-5">
          <h2 className="font-semibold text-zinc-200">Grup oluştur</h2>
          <form action={createGroupConversationAction} className="mt-3 space-y-3">
            <input name="title" required placeholder="Grup adı" className="h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-white" />
            <select name="memberIds" required multiple className="min-h-32 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] p-3 text-sm text-zinc-300">
              {friends.map((friend) => <option key={friend.id} value={friend.id}>{friend.displayName} · {friend.kalCode}</option>)}
            </select>
            <p className="text-[11px] text-zinc-600">Birden fazla kişi seçmek için Ctrl tuşunu kullan.</p>
            <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[12px] border border-violet-400/25 bg-violet-500/[0.1] text-sm font-semibold text-violet-200">
              <Plus aria-hidden="true" size={15} /> Grubu Oluştur
            </button>
          </form>
        </section>
      </aside>
    </div>
  );
}
