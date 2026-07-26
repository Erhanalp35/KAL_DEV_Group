import Link from "next/link";
import KalDevLogo from "@/components/brand/KalDevLogo";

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
        <KalDevLogo
          priority
          className={`relative rounded-[17px] border border-violet-300/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.11)] transition-[width,height,transform,box-shadow] duration-200 ease-out group-hover:rotate-2 group-hover:scale-[1.035] group-hover:shadow-[0_10px_26px_rgba(124,58,237,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] ${
            isScrolled
              ? "h-12 w-12"
              : "h-[54px] w-[54px]"
          } motion-reduce:transform-none motion-reduce:transition-none`}
        />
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
