import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2, Users } from "lucide-react";
import { deleteConversationMessageAction } from "@/app/app/mesajlar/actions";
import GroupManagement from "@/components/messages/GroupManagement";
import MessageComposer from "@/components/messages/MessageComposer";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

function ConversationAvatar({
  src,
  name,
  isGroup,
  small = false,
}: {
  src?: string | null;
  name: string;
  isGroup: boolean;
  small?: boolean;
}) {
  const size = small ? "h-8 w-8 rounded-[11px]" : "h-11 w-11 rounded-[14px]";
  if (src) {
    return (
      <span className={`relative shrink-0 overflow-hidden border border-white/[0.08] ${size}`}>
        <Image src={src} alt="" fill sizes={small ? "32px" : "44px"} unoptimized className="object-cover" />
      </span>
    );
  }

  return (
    <span className={`flex shrink-0 items-center justify-center bg-violet-500/[0.12] text-xs font-bold text-violet-200 ${size}`}>
      {isGroup ? <Users aria-hidden="true" size={18} /> : name.slice(0, 1).toLocaleUpperCase("tr-TR")}
    </span>
  );
}

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const user = await requireCurrentUser();
  const { conversationId } = await params;
  const prisma = getPrisma();
  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      requestStatus: "ACCEPTED",
      members: { some: { userId: user.id } },
    },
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
      messages: {
        orderBy: { createdAt: "asc" },
        take: 200,
        include: {
          sender: {
            select: { id: true, displayName: true, avatarUrl: true },
          },
        },
      },
    },
  });

  if (!conversation) notFound();

  const other = conversation.members.find((member) => member.userId !== user.id)?.user;
  const isGroup = conversation.type === "GROUP";
  const isGroupOwner = isGroup && conversation.creatorId === user.id;
  const title = isGroup ? conversation.title : other?.displayName;
  const avatarUrl = isGroup ? conversation.avatarUrl : other?.avatarUrl;
  const memberIds = new Set(conversation.members.map((member) => member.userId));

  const friendships = isGroupOwner
    ? await prisma.friendship.findMany({
        where: {
          status: "ACCEPTED",
          OR: [{ requesterId: user.id }, { addresseeId: user.id }],
        },
        include: {
          requester: {
            select: { id: true, displayName: true, kalCode: true },
          },
          addressee: {
            select: { id: true, displayName: true, kalCode: true },
          },
        },
      })
    : [];

  const availableFriends = friendships
    .map((friendship) =>
      friendship.requesterId === user.id
        ? friendship.addressee
        : friendship.requester,
    )
    .filter((friend) => !memberIds.has(friend.id));

  return (
    <div className="mx-auto max-w-5xl">
      <header className="flex items-center gap-3 border-b border-white/[0.07] pb-5">
        <Link
          href="/app/mesajlar"
          aria-label="Mesajlara dön"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft aria-hidden="true" size={17} />
        </Link>
        <ConversationAvatar
          src={avatarUrl}
          name={title || "Konuşma"}
          isGroup={isGroup}
        />
        <div className="min-w-0">
          <h1 className="truncate font-semibold text-white">{title || "Konuşma"}</h1>
          <p data-user-content={isGroup && conversation.description ? "true" : undefined} className="truncate text-xs text-zinc-500">
            {isGroup && conversation.description
              ? conversation.description
              : `${conversation.members.length} katılımcı`}
          </p>
        </div>
      </header>

      {isGroupOwner ? (
        <GroupManagement
          conversation={{
            id: conversation.id,
            title: conversation.title,
            description: conversation.description,
            avatarUrl: conversation.avatarUrl,
            creatorId: conversation.creatorId,
          }}
          members={conversation.members.map((member) => member.user)}
          availableFriends={availableFriends}
        />
      ) : null}

      <div className="my-5 min-h-[420px] space-y-3 rounded-[22px] border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
        {conversation.messages.map((message) => {
          const mine = message.senderId === user.id;
          const canDelete = mine || isGroupOwner;
          return (
            <div
              key={message.id}
              className={`group/message flex items-end gap-2 ${mine ? "justify-end" : "justify-start"}`}
            >
              {!mine ? (
                <ConversationAvatar
                  src={message.sender.avatarUrl}
                  name={message.sender.displayName}
                  isGroup={false}
                  small
                />
              ) : null}
              <div
                className={`relative max-w-[82%] overflow-hidden rounded-[16px] ${
                  mine
                    ? "bg-violet-600 text-white"
                    : "bg-white/[0.06] text-zinc-200"
                }`}
              >
                <div className={message.attachmentUrl ? "px-3 pt-3" : "px-4 py-3"}>
                  {!mine ? (
                    <p className="mb-1 text-[10px] font-bold text-violet-300">
                      {message.sender.displayName}
                    </p>
                  ) : null}
                  {message.deletedAt ? (
                    <p className="text-xs italic text-white/55">Bu mesaj silindi.</p>
                  ) : message.content ? (
                    <p data-user-content className="whitespace-pre-wrap text-sm leading-5">{message.content}</p>
                  ) : null}
                </div>
                {!message.deletedAt && message.attachmentUrl ? (
                  <a
                    href={message.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Fotoğrafı tam boyutta aç"
                    className="relative mt-2 block aspect-[4/3] w-[min(360px,72vw)] overflow-hidden bg-black/20"
                  >
                    <Image
                      src={message.attachmentUrl}
                      alt="Gönderilen fotoğraf"
                      fill
                      sizes="(max-width: 640px) 72vw, 360px"
                      unoptimized
                      className="object-cover transition-transform duration-200 hover:scale-[1.015]"
                    />
                  </a>
                ) : null}
              </div>
              {canDelete && !message.deletedAt ? (
                <form
                  action={deleteConversationMessageAction}
                  className="opacity-0 transition-opacity focus-within:opacity-100 group-hover/message:opacity-100"
                >
                  <input type="hidden" name="conversationId" value={conversation.id} />
                  <button
                    name="messageId"
                    value={message.id}
                    aria-label="Mesajı sil"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-rose-500/[0.1] hover:text-rose-300"
                  >
                    <Trash2 aria-hidden="true" size={13} />
                  </button>
                </form>
              ) : null}
            </div>
          );
        })}
      </div>

      <MessageComposer conversationId={conversation.id} />
    </div>
  );
}
