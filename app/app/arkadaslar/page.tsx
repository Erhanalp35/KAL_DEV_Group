import type { Metadata } from "next";
import Link from "next/link";
import { Check, MessageCircle, UserPlus, Users, X } from "lucide-react";
import {
  removeFriendAction,
  respondFriendRequestAction,
  sendFriendRequestAction,
} from "@/app/app/arkadaslar/actions";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Arkadaşlar" };

export default async function FriendsPage() {
  const user = await requireCurrentUser();
  const relations = await getPrisma().friendship.findMany({
    where: {
      OR: [{ requesterId: user.id }, { addresseeId: user.id }],
      status: { in: ["PENDING", "ACCEPTED"] },
    },
    orderBy: { updatedAt: "desc" },
    include: {
      requester: { select: { id: true, displayName: true, username: true, kalCode: true } },
      addressee: { select: { id: true, displayName: true, username: true, kalCode: true } },
    },
  });
  const requests = relations.filter((item) => item.status === "PENDING" && item.addresseeId === user.id);
  const sentRequests = relations.filter(
    (item) => item.status === "PENDING" && item.requesterId === user.id,
  );
  const friends = relations.filter((item) => item.status === "ACCEPTED");

  return (
    <div className="space-y-7">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-violet-400">KD Bağlantıları</p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white">Arkadaşlar</h1>
        <p className="mt-2 text-sm text-zinc-500">Kişileri 9 haneli KD koduyla ekle. Senin kodun: <strong className="text-violet-300">{user.kalCode}</strong></p>
      </header>

      <section className="rounded-[22px] border border-white/[0.075] bg-white/[0.03] p-5">
        <form action={sendFriendRequestAction} className="flex flex-col gap-3 sm:flex-row">
          <input name="kalCode" required pattern="KD-[0-9]{9}" placeholder="KD-123456789" className="h-11 flex-1 rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-4 text-sm text-white outline-none focus:border-violet-400/40" />
          <button className="inline-flex h-11 items-center justify-center gap-2 rounded-[13px] bg-violet-600 px-5 text-sm font-semibold text-white hover:bg-violet-500">
            <UserPlus aria-hidden="true" size={17} /> Arkadaş Ekle
          </button>
        </form>
      </section>

      {sentRequests.length > 0 ? (
        <section>
          <h2 className="font-semibold text-zinc-200">Gönderilen İstekler</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {sentRequests.map((request) => (
              <div
                key={request.id}
                className="rounded-[16px] border border-white/[0.07] bg-white/[0.03] p-4"
              >
                <p className="font-medium text-zinc-200">
                  {request.addressee.displayName}
                </p>
                <p className="mt-1 text-xs text-amber-300">
                  Arkadaşlık isteği gönderildi · Yanıt bekleniyor
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {requests.length > 0 ? (
        <section>
          <h2 className="font-semibold text-zinc-200">Bekleyen İstekler</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {requests.map((request) => (
              <div key={request.id} className="flex items-center gap-3 rounded-[18px] border border-violet-400/15 bg-violet-500/[0.045] p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-zinc-100">{request.requester.displayName}</p>
                  <p className="text-xs text-zinc-500">{request.requester.kalCode}</p>
                </div>
                <form action={respondFriendRequestAction} className="flex gap-2">
                  <input type="hidden" name="requestId" value={request.id} />
                  <button name="intent" value="accept" aria-label="İsteği kabul et" className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300"><Check size={16} /></button>
                  <button name="intent" value="reject" aria-label="İsteği reddet" className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300"><X size={16} /></button>
                </form>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="font-semibold text-zinc-200">Arkadaşların</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {friends.length ? friends.map((relation) => {
            const friend = relation.requesterId === user.id ? relation.addressee : relation.requester;
            return (
              <div key={relation.id} className="rounded-[18px] border border-white/[0.075] bg-white/[0.03] p-4">
                <p className="font-medium text-zinc-100">{friend.displayName}</p>
                <p className="mt-0.5 text-xs text-zinc-500">@{friend.username} · {friend.kalCode}</p>
                <div className="mt-4 flex gap-2">
                  <Link href={`/app/mesajlar?arkadas=${friend.id}`} className="inline-flex h-9 items-center gap-2 rounded-xl bg-violet-600 px-3 text-xs font-semibold text-white"><MessageCircle size={14} /> Mesaj</Link>
                  <form action={removeFriendAction}>
                    <input type="hidden" name="friendshipId" value={relation.id} />
                    <button className="h-9 rounded-xl border border-white/[0.08] px-3 text-xs text-zinc-400">Arkadaşlıktan Çıkar</button>
                  </form>
                </div>
              </div>
            );
          }) : (
            <div className="col-span-full flex min-h-48 flex-col items-center justify-center rounded-[20px] border border-dashed border-white/[0.08] text-zinc-600">
              <Users size={28} /><p className="mt-3 text-sm">Henüz arkadaşın yok.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
