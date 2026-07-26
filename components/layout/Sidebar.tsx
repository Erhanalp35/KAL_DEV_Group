"use client";

import KalDevLogo from "@/components/brand/KalDevLogo";

export default function Sidebar() {
  return (
    <aside className="w-20 bg-[#171A22] border-r border-white/5 flex flex-col items-center py-4">

      <KalDevLogo className="h-12 w-12 cursor-pointer rounded-2xl transition-all duration-300 hover:rounded-xl" />

    </aside>
  );
}
