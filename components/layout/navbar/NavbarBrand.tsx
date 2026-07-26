import Link from "next/link";
import { Code2 } from "lucide-react";

type NavbarBrandProps = {
  isScrolled: boolean;
};

export default function NavbarBrand({ isScrolled }: NavbarBrandProps) {
  return (
    <Link
      href="/"
      aria-label="KAL DEV ana sayfa"
      className="group flex min-w-0 items-center justify-self-start gap-3"
    >
      <span className="relative shrink-0">
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full bg-violet-500/35 blur-xl transition-opacity duration-200 ease-out group-hover:opacity-90"
        />
        <span
          className={`relative flex items-center justify-center overflow-hidden rounded-[17px] border border-violet-300/15 bg-[linear-gradient(145deg,#35205e,#211139)] font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.11)] transition-[width,height,transform,box-shadow] duration-200 ease-out group-hover:rotate-2 group-hover:scale-[1.035] group-hover:shadow-[0_10px_26px_rgba(124,58,237,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] ${
            isScrolled
              ? "h-12 w-12 text-xl"
              : "h-[54px] w-[54px] text-[22px]"
          } motion-reduce:transform-none motion-reduce:transition-none`}
        >
          K
          <span className="absolute bottom-1.5 right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-[5px] bg-white/10">
            <Code2 aria-hidden="true" size={9} className="text-violet-200" />
          </span>
        </span>
      </span>

      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="whitespace-nowrap text-xl font-bold tracking-[0.075em] text-[var(--kal-text)]">
            KAL DEV
          </span>
          <span className="hidden rounded-full border border-violet-500/20 bg-violet-500/[0.11] px-2 py-1 text-[10px] font-bold leading-none tracking-[0.1em] text-violet-400 min-[900px]:inline-flex">
            BETA
          </span>
        </span>
        <span className="mt-1.5 hidden whitespace-nowrap text-xs font-medium text-[var(--kal-muted)] min-[1000px]:block">
          Fikirden oyuna, birlikte.
        </span>
      </span>
    </Link>
  );
}
