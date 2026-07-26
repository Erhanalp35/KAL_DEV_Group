"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle, Send } from "lucide-react";
import type {
  ApplicationActionState,
  ApplicationFormField,
} from "@/lib/team/types";

const INITIAL_STATE: ApplicationActionState = {};

function FieldError({
  state,
  field,
}: {
  state: ApplicationActionState;
  field: ApplicationFormField;
}) {
  const message = state.fieldErrors?.[field]?.[0];

  if (!message) {
    return null;
  }

  return (
    <p id={`${field}-error`} className="mt-1.5 text-xs text-rose-300">
      {message}
    </p>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[14px] bg-violet-600 px-5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(124,58,237,0.22)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-violet-500 hover:shadow-[0_14px_34px_rgba(124,58,237,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 disabled:cursor-wait disabled:opacity-65 motion-reduce:transform-none"
    >
      {pending ? (
        <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
      ) : (
        <Send aria-hidden="true" size={17} />
      )}
      {pending ? "Başvuru gönderiliyor..." : "Başvuruyu Gönder"}
    </button>
  );
}

export default function ApplicationForm({
  action,
}: {
  action: (
    state: ApplicationActionState,
    formData: FormData,
  ) => Promise<ApplicationActionState>;
}) {
  const [state, formAction] = useActionState(action, INITIAL_STATE);
  const textareaClassName =
    "mt-2 w-full resize-y rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3.5 py-3 text-sm leading-6 text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 hover:border-white/[0.14] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]";

  return (
    <form action={formAction} noValidate className="space-y-4">
      {state.message ? (
        <div
          role="alert"
          className="rounded-[14px] border border-rose-400/15 bg-rose-500/[0.07] px-3.5 py-3 text-xs leading-5 text-rose-200"
        >
          {state.message}
        </div>
      ) : null}

      <label className="block">
        <span className="text-xs font-semibold text-zinc-300">
          Başvuru mesajı
        </span>
        <textarea
          name="message"
          required
          minLength={30}
          maxLength={1_500}
          rows={6}
          aria-invalid={Boolean(state.fieldErrors?.message)}
          aria-describedby={
            state.fieldErrors?.message ? "message-error" : "message-help"
          }
          placeholder="Projeye neden katılmak istediğini ve ekibe nasıl katkı sunacağını anlat."
          className={textareaClassName}
        />
        <p id="message-help" className="mt-1.5 text-[11px] text-zinc-600">
          En az 30, en fazla 1.500 karakter.
        </p>
        <FieldError state={state} field="message" />
      </label>

      <label className="block">
        <span className="text-xs font-semibold text-zinc-300">
          Deneyim özeti
        </span>
        <textarea
          name="experienceSummary"
          required
          minLength={20}
          maxLength={1_000}
          rows={5}
          aria-invalid={Boolean(state.fieldErrors?.experienceSummary)}
          aria-describedby={
            state.fieldErrors?.experienceSummary
              ? "experienceSummary-error"
              : undefined
          }
          placeholder="İlgili araçlar, projeler ve becerilerinden kısaca bahset."
          className={textareaClassName}
        />
        <FieldError state={state} field="experienceSummary" />
      </label>

      <label className="block">
        <span className="text-xs font-semibold text-zinc-300">
          Portföy bağlantısı
          <span className="ml-1 font-normal text-zinc-600">(isteğe bağlı)</span>
        </span>
        <input
          type="url"
          name="portfolioUrl"
          maxLength={2_048}
          inputMode="url"
          aria-invalid={Boolean(state.fieldErrors?.portfolioUrl)}
          aria-describedby={
            state.fieldErrors?.portfolioUrl
              ? "portfolioUrl-error"
              : undefined
          }
          placeholder="https://..."
          className="mt-2 h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3.5 text-sm text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 hover:border-white/[0.14] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]"
        />
        <FieldError state={state} field="portfolioUrl" />
      </label>

      <SubmitButton />
    </form>
  );
}

