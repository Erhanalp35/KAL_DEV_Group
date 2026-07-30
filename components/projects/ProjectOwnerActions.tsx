"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ChevronDown,
  Edit3,
  LoaderCircle,
  MoreHorizontal,
  Send,
} from "lucide-react";
import {
  changeProjectPublicationAction,
  changeProjectStatusAction,
} from "@/app/app/projeler/actions";
import {
  PROJECT_STATUS_OPTIONS,
  getProjectStatusLabel,
  type ProjectStatusValue,
  type ProjectVisibilityValue,
} from "@/lib/projects/constants";
import DeleteProjectDialog from "./DeleteProjectDialog";

function PendingActionButton({
  children,
  pendingLabel,
  className,
}: {
  children: ReactNode;
  pendingLabel: string;
  className: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? (
        <>
          <LoaderCircle aria-hidden="true" size={15} className="animate-spin" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}

function ActionMenu({
  projectId,
  slug,
  title,
  status,
  visibility,
}: {
  projectId: string;
  slug: string;
  title: string;
  status: ProjectStatusValue;
  visibility: ProjectVisibilityValue;
}) {
  const isPublished = visibility === "PUBLIC" && status !== "DRAFT";
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ left: 12, top: 12 });

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const viewportPadding = 12;
    const gap = 8;
    const menuWidth = menuRef.current?.offsetWidth ?? 240;
    const menuHeight = menuRef.current?.offsetHeight ?? 360;
    const triggerRect = trigger.getBoundingClientRect();
    const left = Math.min(
      window.innerWidth - menuWidth - viewportPadding,
      Math.max(viewportPadding, triggerRect.right - menuWidth),
    );
    const fitsBelow =
      triggerRect.bottom + gap + menuHeight <=
      window.innerHeight - viewportPadding;
    const top = fitsBelow
      ? triggerRect.bottom + gap
      : Math.max(viewportPadding, triggerRect.top - menuHeight - gap);

    setPosition({ left, top });
  }, []);

  useLayoutEffect(() => {
    if (isOpen) updatePosition();
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !menuRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    const reposition = () => updatePosition();

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);

    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [isOpen, updatePosition]);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${title} proje işlemlerini aç`}
        aria-controls={menuId}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => {
          if (!isOpen) updatePosition();
          setIsOpen((current) => !current);
        }}
        className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-white/[0.08] bg-white/[0.035] text-zinc-400 transition-colors duration-200 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
      >
        <MoreHorizontal aria-hidden="true" size={18} />
      </button>

      {isOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="menu"
              aria-label={`${title} proje işlemleri`}
              style={{ left: position.left, top: position.top }}
              className="fixed z-[120] w-60 rounded-[17px] border border-white/[0.09] bg-[#11121a]/98 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.48)] backdrop-blur-xl"
            >
              <Link
                href={`/app/projeler/${slug}/duzenle`}
                role="menuitem"
                onClick={() => setIsOpen(false)}
                className="flex h-10 items-center gap-2.5 rounded-xl px-3 text-xs font-medium text-zinc-300 transition-colors duration-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/65"
              >
                <Edit3 aria-hidden="true" size={15} />
                Düzenle
              </Link>

              <form action={changeProjectPublicationAction}>
                <input type="hidden" name="projectId" value={projectId} />
                <input
                  type="hidden"
                  name="intent"
                  value={isPublished ? "draft" : "publish"}
                />
                <PendingActionButton
                  pendingLabel="Güncelleniyor..."
                  className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-xs font-medium text-zinc-300 transition-colors duration-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/65 disabled:cursor-wait disabled:opacity-60"
                >
                  <Send aria-hidden="true" size={15} />
                  {isPublished ? "Taslağa Al" : "Yayınla"}
                </PendingActionButton>
              </form>

              <div className="my-1 h-px bg-white/[0.06]" />
              <p className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-zinc-600">
                Durumu Değiştir
              </p>
              {PROJECT_STATUS_OPTIONS.filter(
                (option) => option.value !== status,
              ).map((option) => (
                <form
                  key={option.value}
                  action={changeProjectStatusAction}
                >
                  <input type="hidden" name="projectId" value={projectId} />
                  <input
                    type="hidden"
                    name="nextStatus"
                    value={option.value}
                  />
                  <PendingActionButton
                    pendingLabel="Güncelleniyor..."
                    className="flex h-9 w-full items-center rounded-xl px-3 text-left text-[11px] font-medium text-zinc-400 transition-colors duration-200 hover:bg-white/[0.055] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/65 disabled:cursor-wait disabled:opacity-60"
                  >
                    {option.label}
                  </PendingActionButton>
                </form>
              ))}

              <div className="my-1 h-px bg-white/[0.06]" />
              <DeleteProjectDialog
                projectId={projectId}
                projectTitle={title}
              />
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

export default function ProjectOwnerActions({
  projectId,
  slug,
  title,
  status,
  visibility,
  variant = "compact",
}: {
  projectId: string;
  slug: string;
  title: string;
  status: ProjectStatusValue;
  visibility: ProjectVisibilityValue;
  variant?: "compact" | "detail";
}) {
  if (variant === "compact") {
    return (
      <ActionMenu
        projectId={projectId}
        slug={slug}
        title={title}
        status={status}
        visibility={visibility}
      />
    );
  }

  const isPublished = visibility === "PUBLIC" && status !== "DRAFT";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/app/projeler/${slug}/duzenle`}
        className="inline-flex h-11 items-center gap-2 rounded-[14px] border border-white/[0.09] bg-white/[0.045] px-4 text-sm font-semibold text-zinc-200 transition-colors duration-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
      >
        <Edit3 aria-hidden="true" size={16} />
        Projeyi Düzenle
      </Link>

      <form action={changeProjectPublicationAction}>
        <input type="hidden" name="projectId" value={projectId} />
        <input
          type="hidden"
          name="intent"
          value={isPublished ? "draft" : "publish"}
        />
        <PendingActionButton
          pendingLabel="Güncelleniyor..."
          className="inline-flex h-11 items-center gap-2 rounded-[14px] bg-violet-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 disabled:cursor-wait disabled:opacity-60"
        >
          <Send aria-hidden="true" size={16} />
          {isPublished ? "Taslağa Al" : "Yayınla"}
        </PendingActionButton>
      </form>

      <details className="group/actions relative">
        <summary className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-[14px] border border-white/[0.09] bg-white/[0.035] px-3.5 text-sm font-medium text-zinc-300 transition-colors duration-200 hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65 [&::-webkit-details-marker]:hidden">
          {getProjectStatusLabel(status)}
          <ChevronDown
            aria-hidden="true"
            size={15}
            className="transition-transform duration-200 group-open/actions:rotate-180"
          />
        </summary>
        <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-52 rounded-[17px] border border-white/[0.09] bg-[#11121a]/98 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:left-0 sm:right-auto">
          {PROJECT_STATUS_OPTIONS.filter(
            (option) => option.value !== status,
          ).map((option) => (
            <form key={option.value} action={changeProjectStatusAction}>
              <input type="hidden" name="projectId" value={projectId} />
              <input type="hidden" name="nextStatus" value={option.value} />
              <PendingActionButton
                pendingLabel="Güncelleniyor..."
                className="flex h-10 w-full items-center rounded-xl px-3 text-left text-xs font-medium text-zinc-400 transition-colors duration-200 hover:bg-white/[0.055] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500/65 disabled:cursor-wait disabled:opacity-60"
              >
                {option.label}
              </PendingActionButton>
            </form>
          ))}
        </div>
      </details>

      <DeleteProjectDialog
        projectId={projectId}
        projectTitle={title}
        triggerClassName="inline-flex h-11 items-center gap-2 rounded-[14px] border border-rose-400/15 bg-rose-500/[0.05] px-4 text-sm font-medium text-rose-300 transition-colors duration-200 hover:bg-rose-500/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/55"
      />
    </div>
  );
}
