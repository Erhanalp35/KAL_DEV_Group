"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { AlertTriangle, LoaderCircle, Trash2 } from "lucide-react";
import { deleteProjectAction } from "@/app/app/projeler/actions";

function DeleteSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-[13px] bg-rose-600 px-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/70 disabled:cursor-wait disabled:opacity-65"
    >
      {pending ? (
        <LoaderCircle aria-hidden="true" size={16} className="animate-spin" />
      ) : (
        <Trash2 aria-hidden="true" size={16} />
      )}
      {pending ? "Siliniyor..." : "Projeyi Sil"}
    </button>
  );
}

export default function DeleteProjectDialog({
  projectId,
  projectTitle,
  triggerClassName,
}: {
  projectId: string;
  projectTitle: string;
  triggerClassName?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className={
          triggerClassName ??
          "flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-xs font-medium text-rose-300 transition-colors duration-200 hover:bg-rose-500/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-400/55"
        }
      >
        <Trash2 aria-hidden="true" size={15} />
        Sil
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`delete-project-title-${projectId}`}
        aria-describedby={`delete-project-description-${projectId}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close();
          }
        }}
        className="fixed inset-0 m-auto w-[calc(100%-24px)] max-w-[460px] rounded-[22px] border border-white/[0.1] bg-[#11121a]/98 p-0 text-zinc-100 shadow-[0_30px_90px_rgba(0,0,0,0.55)] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div className="p-5 sm:p-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-[16px] border border-rose-400/15 bg-rose-500/[0.08] text-rose-300">
            <AlertTriangle aria-hidden="true" size={21} />
          </span>
          <h2
            id={`delete-project-title-${projectId}`}
            className="mt-5 text-xl font-semibold tracking-[-0.03em] text-white"
          >
            Projeyi silmek istediğine emin misin?
          </h2>
          <p
            id={`delete-project-description-${projectId}`}
            className="mt-2 text-sm leading-6 text-zinc-400"
          >
            “{projectTitle}” kalıcı olarak silinecek. Bu işlem geri alınamaz.
          </p>

          <form
            action={deleteProjectAction}
            className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end"
          >
            <input type="hidden" name="projectId" value={projectId} />
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="h-11 rounded-[13px] border border-white/[0.09] bg-white/[0.04] px-4 text-sm font-medium text-zinc-300 transition-colors duration-200 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
            >
              Vazgeç
            </button>
            <DeleteSubmitButton />
          </form>
        </div>
      </dialog>
    </>
  );
}
