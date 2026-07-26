import { Save, UserMinus, UserPlus } from "lucide-react";
import {
  addGroupMemberAction,
  removeGroupMemberAction,
  updateGroupConversationAction,
} from "@/app/app/mesajlar/actions";
import ImageCropUpload from "@/components/media/ImageCropUpload";

type Person = {
  id: string;
  displayName: string;
  kalCode: string;
};

export default function GroupManagement({
  conversation,
  members,
  availableFriends,
}: {
  conversation: {
    id: string;
    title: string | null;
    description: string | null;
    avatarUrl: string | null;
    creatorId: string;
  };
  members: Person[];
  availableFriends: Person[];
}) {
  return (
    <details className="mt-5 rounded-[18px] border border-white/[0.07] bg-white/[0.025]">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-zinc-200">
        Grup yönetimi
      </summary>
      <div className="grid gap-5 border-t border-white/[0.06] p-4 lg:grid-cols-2">
        <form action={updateGroupConversationAction} className="space-y-3">
          <input type="hidden" name="conversationId" value={conversation.id} />
          <ImageCropUpload
            name="avatarUrl"
            defaultValue={conversation.avatarUrl ?? ""}
            label="Grup fotoğrafı"
            variant="avatar"
            kind="MESSAGE_ATTACHMENT"
          />
          <label className="block text-xs font-medium text-zinc-400">
            Grup adı
            <input
              name="title"
              required
              minLength={2}
              maxLength={80}
              defaultValue={conversation.title ?? ""}
              className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-white outline-none focus:border-violet-400/40"
            />
          </label>
          <label className="block text-xs font-medium text-zinc-400">
            Grup açıklaması
            <textarea
              name="description"
              maxLength={240}
              rows={3}
              defaultValue={conversation.description ?? ""}
              className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#0d0e14] p-3 text-sm text-white outline-none focus:border-violet-400/40"
            />
          </label>
          <button className="inline-flex h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 text-xs font-semibold text-white">
            <Save aria-hidden="true" size={15} />
            Grup Bilgilerini Kaydet
          </button>
        </form>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-zinc-500">
            Katılımcılar
          </h3>
          <div className="mt-3 space-y-2">
            {members.map((member) => (
              <div key={member.id} className="flex items-center gap-3 rounded-xl bg-white/[0.035] p-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/[0.14] text-xs font-bold text-violet-200">
                  {member.displayName.slice(0, 1).toLocaleUpperCase("tr-TR")}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-zinc-200">{member.displayName}</p>
                  <p className="text-[9px] text-zinc-600">{member.kalCode}</p>
                </div>
                {member.id !== conversation.creatorId ? (
                  <form action={removeGroupMemberAction} className="ml-auto">
                    <input type="hidden" name="conversationId" value={conversation.id} />
                    <button
                      name="memberId"
                      value={member.id}
                      aria-label={`${member.displayName} kullanıcısını gruptan çıkar`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-600 hover:bg-rose-500/[0.08] hover:text-rose-300"
                    >
                      <UserMinus aria-hidden="true" size={14} />
                    </button>
                  </form>
                ) : (
                  <span className="ml-auto text-[9px] font-bold text-violet-400">KURUCU</span>
                )}
              </div>
            ))}
          </div>

          {availableFriends.length ? (
            <form action={addGroupMemberAction} className="mt-4 flex gap-2">
              <input type="hidden" name="conversationId" value={conversation.id} />
              <select
                name="memberId"
                required
                className="h-10 min-w-0 flex-1 rounded-xl border border-white/[0.08] bg-[#0d0e14] px-3 text-xs text-zinc-300"
              >
                <option value="">Arkadaş seç</option>
                {availableFriends.map((friend) => (
                  <option key={friend.id} value={friend.id}>
                    {friend.displayName} · {friend.kalCode}
                  </option>
                ))}
              </select>
              <button
                aria-label="Seçilen arkadaşını gruba ekle"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white"
              >
                <UserPlus aria-hidden="true" size={15} />
              </button>
            </form>
          ) : null}
        </div>
      </div>
    </details>
  );
}
