import type { Metadata } from "next";
import { after } from "next/server";
import { Camera, Lock, Mic, MonitorUp, Plus, Radio, Users } from "lucide-react";
import {
  createVoiceRoomAction,
  joinVoiceRoomAction,
  leaveVoiceRoomAction,
} from "@/app/app/sesli-odalar/actions";
import { requireCurrentUser } from "@/lib/auth/current-user";
import { getPrisma } from "@/lib/prisma";
import { closeAbandonedVoiceRooms } from "@/lib/voice/room-lifecycle";

export const metadata: Metadata = { title: "Sesli Odalar" };

export default async function AppVoiceRoomsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireCurrentUser();
  const params = await searchParams;
  const departedRoomId = Array.isArray(params.ayrilan)
    ? params.ayrilan[0]
    : params.ayrilan;
  after(closeAbandonedVoiceRooms);
  const rooms = await getPrisma().voiceRoom.findMany({
    where: {
      isActive: true,
      ...(departedRoomId ? { id: { not: departedRoomId } } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { displayName: true } },
      participants: {
        where: { isActive: true },
        include: { user: { select: { id: true, displayName: true, kalCode: true } } },
      },
    },
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <section>
        <header>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-400">Canlı İletişim</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-white">Sesli Odalar</h1>
          <p className="mt-2 text-sm text-zinc-500">Açık veya şifreli oda oluştur; ekibinle üretime geç.</p>
        </header>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {rooms.length ? rooms.map((room) => {
            const joined = room.participants.some((participant) => participant.userId === user.id);
            return (
              <article key={room.id} className="rounded-[22px] border border-white/[0.075] bg-white/[0.03] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div><h2 data-user-content className="font-semibold text-zinc-100">{room.title}</h2><p className="mt-1 text-xs text-zinc-500">{room.owner.displayName} · {room.participants.length}/{room.capacity}</p></div>
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${room.privacy === "PUBLIC" ? "bg-emerald-500/10 text-emerald-300" : "bg-violet-500/10 text-violet-300"}`}>{room.privacy === "PUBLIC" ? <Radio size={16} /> : <Lock size={16} />}</span>
                </div>
                <p data-user-content={room.description ? "true" : undefined} className="mt-4 min-h-10 text-sm leading-5 text-zinc-500">{room.description || "Bu oda için açıklama eklenmedi."}</p>
                <div className="mt-4 flex flex-wrap gap-2">{room.participants.slice(0, 6).map((participant) => <span key={participant.id} className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[10px] text-zinc-400">{participant.user.displayName}</span>)}</div>
                {joined ? (
                  <div className="mt-5">
                    <div className="mb-3 flex gap-2 text-zinc-400">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05]" title="Mikrofon"><Mic size={16} /></span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05]" title="Kamera"><Camera size={16} /></span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05]" title="Ekran paylaşımı"><MonitorUp size={16} /></span>
                    </div>
                    <form action={leaveVoiceRoomAction}><input type="hidden" name="roomId" value={room.id} /><button className="h-10 w-full rounded-[12px] border border-rose-400/20 bg-rose-500/[0.07] text-sm font-semibold text-rose-200">Odadan Ayrıl</button></form>
                  </div>
                ) : (
                  <form action={joinVoiceRoomAction} className="mt-5 flex gap-2">
                    <input type="hidden" name="roomId" value={room.id} />
                    {room.privacy === "PASSWORD" ? <input name="password" type="password" required placeholder="Oda şifresi" className="h-10 min-w-0 flex-1 rounded-[12px] border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-white" /> : null}
                    <button disabled={room.privacy === "INVITE_ONLY"} className="h-10 flex-1 rounded-[12px] bg-violet-600 px-4 text-sm font-semibold text-white disabled:opacity-40">{room.privacy === "INVITE_ONLY" ? "Davet Gerekli" : "Katıl"}</button>
                  </form>
                )}
              </article>
            );
          }) : <div className="col-span-full flex min-h-64 flex-col items-center justify-center rounded-[22px] border border-dashed border-white/[0.08] text-zinc-600"><Radio size={30} /><p className="mt-3 text-sm">Şu anda açık oda yok.</p></div>}
        </div>
      </section>
      <aside className="h-fit rounded-[22px] border border-white/[0.075] bg-white/[0.03] p-5">
        <div className="flex items-center gap-2"><Plus size={17} className="text-violet-400" /><h2 className="font-semibold text-zinc-200">Oda Oluştur</h2></div>
        <form action={createVoiceRoomAction} className="mt-4 space-y-3">
          <input name="title" required placeholder="Oda adı" className="h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-white" />
          <textarea name="description" maxLength={220} rows={3} placeholder="Odanın konusu" className="w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] p-3 text-sm text-white" />
          <select name="privacy" className="h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-zinc-200"><option value="PUBLIC">Herkese açık</option><option value="PASSWORD">Şifreli</option><option value="INVITE_ONLY">Yalnız davetliler</option></select>
          <input name="password" type="password" minLength={4} placeholder="Şifreli oda için parola" className="h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-white" />
          <label className="block text-xs text-zinc-400">Kapasite<input name="capacity" type="number" min={2} max={200} defaultValue={12} className="mt-2 h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3 text-sm text-white" /></label>
          <button className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[13px] bg-violet-600 text-sm font-semibold text-white"><Users size={16} /> Odayı Aç</button>
        </form>
      </aside>
    </div>
  );
}
