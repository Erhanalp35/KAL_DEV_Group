import Link from "next/link";
import { Compass, FolderKanban } from "lucide-react";

export default function ProjectTabs({
  activeTab,
}: {
  activeTab: "mine" | "discover";
}) {
  const tabs = [
    {
      id: "mine",
      label: "Projelerim",
      href: "/app/projeler?sekme=projelerim",
      icon: FolderKanban,
    },
    {
      id: "discover",
      label: "Keşfet",
      href: "/app/projeler?sekme=kesfet",
      icon: Compass,
    },
  ] as const;

  return (
    <nav
      aria-label="Proje görünümleri"
      className="mt-7 inline-flex rounded-[16px] border border-white/[0.07] bg-white/[0.03] p-1"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-10 items-center gap-2 rounded-[12px] px-4 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65 ${
              isActive
                ? "bg-violet-500/[0.14] text-white shadow-[inset_0_0_16px_rgba(124,58,237,0.08)]"
                : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200"
            }`}
          >
            <Icon aria-hidden="true" size={16} />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
