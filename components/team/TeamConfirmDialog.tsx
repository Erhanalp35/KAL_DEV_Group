"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import {
  AlertTriangle,
  Check,
  LoaderCircle,
  Lock,
  RotateCcw,
  UserMinus,
  X,
} from "lucide-react";

type DialogKind = "accept" | "reject" | "remove" | "close" | "withdraw";

const KIND_CONFIG = {
  accept: {
    icon: Check,
    tone: "violet",
    triggerClassName:
      "border-violet-400/20 bg-violet-500/[0.12] text-violet-200 hover:bg-violet-500/[0.18]",
    confirmClassName:
      "bg-violet-600 text-white hover:bg-violet-500 focus-visible:ring-violet-400/70",
  },
  reject: {
    icon: X,
    tone: "rose",
    triggerClassName:
      "border-rose-400/15 bg-rose-500/[0.07] text-rose-300 hover:bg-rose-500/[0.12]",
    confirmClassName:
      "bg-rose-600 text-white hover:bg-rose-500 focus-visible:ring-rose-400/70",
  },
  remove: {
    icon: UserMinus,
    tone: "rose",
    triggerClassName:
      "border-rose-400/15 bg-rose-500/[0.06] text-rose-300 hover:bg-rose-500/[0.11]",
    confirmClassName:
      "bg-rose-600 text-white hover:bg-rose-500 focus-visible:ring-rose-400/70",
  },
  close: {
    icon: Lock,
    tone: "amber",
    triggerClassName:
      "border-amber-400/15 bg-amber-500/[0.06] text-amber-300 hover:bg-amber-500/[0.11]",
    confirmClassName:
      "bg-amber-600 text-white hover:bg-amber-500 focus-visible:ring-amber-400/70",
  },
  withdraw: {
    icon: RotateCcw,
    tone: "zinc",
    triggerClassName:
      "border-white/[0.08] bg-white/[0.035] text-zinc-400 hover:bg-white/[0.07] hover:text-zinc-200",
    confirmClassName:
      "bg-zinc-200 text-zinc-950 hover:bg-white focus-visible:ring-zinc-300/70",
  },
} as const;

function ConfirmButton({
  label,
  pendingLabel,
  className,
}: {
  label: string;
  pendingLabel: string;
  className: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-[13px] px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-wait disabled:opacity-65 ${className}`}
    >
      {pending ? (
        <LoaderCircle aria-hidden="true" size={16} className="animate-spin" />
      ) : null}
      {pending ? pendingLabel : label}
    </button>
  );
}

export default function TeamConfirmDialog({
  id,
  kind,
  triggerLabel,
  title,
  description,
  confirmLabel,
  pendingLabel,
  action,
  hiddenFields,
  triggerClassName,
}: {
  id: string;
  kind: DialogKind;
  triggerLabel: string;
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel: string;
  action: (formData: FormData) => void | Promise<void>;
  hiddenFields: Record<string, string>;
  triggerClassName?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const config = KIND_CONFIG[kind];
  const Icon = config.icon;

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={
          triggerClassName ??
          `inline-flex h-10 items-center justify-center gap-2 rounded-[12px] border px-3 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65 ${config.triggerClassName}`
        }
      >
        <Icon aria-hidden="true" size={15} />
        {triggerLabel}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close();
          }
        }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[460px] overflow-y-auto rounded-[22px] border border-white/[0.1] bg-[#11121a]/98 p-0 text-zinc-100 shadow-[0_30px_90px_rgba(0,0,0,0.55)] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div className="p-5 sm:p-6">
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-[16px] border ${
              config.tone === "rose"
                ? "border-rose-400/15 bg-rose-500/[0.08] text-rose-300"
                : config.tone === "amber"
                  ? "border-amber-400/15 bg-amber-500/[0.08] text-amber-300"
                  : config.tone === "violet"
                    ? "border-violet-400/15 bg-violet-500/[0.09] text-violet-300"
                    : "border-white/[0.09] bg-white/[0.05] text-zinc-300"
            }`}
          >
            <AlertTriangle aria-hidden="true" size={21} />
          </span>
          <h2
            id={`${id}-title`}
            className="mt-5 text-xl font-semibold tracking-[-0.03em] text-white"
          >
            {title}
          </h2>
          <p
            id={`${id}-description`}
            className="mt-2 text-sm leading-6 text-zinc-400"
          >
            {description}
          </p>

          <form
            action={action}
            className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end"
          >
            {Object.entries(hiddenFields).map(([name, value]) => (
              <input key={name} type="hidden" name={name} value={value} />
            ))}
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="h-11 rounded-[13px] border border-white/[0.09] bg-white/[0.04] px-4 text-sm font-medium text-zinc-300 transition-colors duration-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
            >
              Vazgeç
            </button>
            <ConfirmButton
              label={confirmLabel}
              pendingLabel={pendingLabel}
              className={config.confirmClassName}
            />
          </form>
        </div>
      </dialog>
    </>
  );
}

