import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import LiveVoiceRooms from "@/components/landing/LiveVoiceRooms";

export const metadata: Metadata = {
  title: "Canlı Sesli Odalar | KAL DEV",
  description: "Açık, şifreli ve davetli odaları keşfet.",
};

export default function VoiceRoomsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[var(--kal-background)]">
        <header className="px-4 pb-2 pt-36 sm:px-6 sm:pt-44 min-[1100px]:pt-[190px] lg:px-8">
          <div className="mx-auto max-w-[1280px] text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-400">
              Şu Anda Canlı
            </p>
            <h1 className="mt-4 text-[clamp(2.4rem,5vw,4.6rem)] font-extrabold leading-[1.02] tracking-[-0.045em] text-[var(--kal-text)]">
              Canlı Sesli Odalar
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[var(--kal-muted)] sm:text-base">
              Açık, şifreli ve davetli odaları keşfet.
            </p>
          </div>
        </header>
        <LiveVoiceRooms pageMode />
      </main>
    </>
  );
}
