"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { sendMessageAction } from "@/app/app/mesajlar/actions";
import MessageAttachmentUpload from "./MessageAttachmentUpload";

export default function MessageComposer({
  conversationId,
}: {
  conversationId: string;
}) {
  const action = sendMessageAction.bind(null, conversationId);
  const [state, formAction, pending] = useActionState(action, {});
  const resetKey = state.resetKey ?? "initial";

  return (
    <form
      key={resetKey}
      action={formAction}
      className="flex flex-col gap-3 rounded-[18px] border border-white/[0.075] bg-white/[0.03] p-3 sm:flex-row sm:items-end"
    >
      <input
        type="hidden"
        name="clientNonce"
        value={`${conversationId}-${resetKey}`}
      />
      <input
        name="content"
        maxLength={4000}
        autoComplete="off"
        placeholder="Mesajını yaz..."
        className="h-11 flex-1 rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-4 text-sm text-white outline-none focus:border-violet-400/40"
      />
      <MessageAttachmentUpload />
      <button
        disabled={pending}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-[13px] bg-violet-600 px-5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60"
      >
        <Send size={16} />
        {pending ? "Gönderiliyor..." : "Gönder"}
      </button>
      {state.message ? <span className="sr-only">{state.message}</span> : null}
    </form>
  );
}
