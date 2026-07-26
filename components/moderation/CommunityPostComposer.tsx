"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import {
  createCommunityPostAction,
  type CommunityPostState,
} from "@/app/app/moderasyon/actions";
import ImageCropUpload from "@/components/media/ImageCropUpload";

const initialState: CommunityPostState = {};

export default function CommunityPostComposer() {
  const [state, action, pending] = useActionState(
    createCommunityPostAction,
    initialState,
  );
  const resetKey = state.resetKey ?? "initial";

  return (
    <form key={resetKey} action={action} className="space-y-3">
      {state.message ? (
        <p
          role="status"
          className={`rounded-[13px] border p-3 text-xs ${
            state.status === "success"
              ? "border-emerald-400/15 bg-emerald-500/[0.07] text-emerald-200"
              : "border-rose-400/15 bg-rose-500/[0.07] text-rose-200"
          }`}
        >
          {state.message}
        </p>
      ) : null}
      <textarea
        name="content"
        maxLength={2000}
        rows={4}
        placeholder="Toplulukla paylaşılacak duyuruyu yaz..."
        className="h-auto w-full resize-y rounded-[12px] border border-white/[0.08] bg-[#0d0e14] px-3 py-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-violet-400/40"
      />
      <ImageCropUpload
        key={resetKey}
        name="imageUrl"
        label="İsteğe bağlı fotoğraf"
        kind="POST_IMAGE"
      />
      <button
        disabled={pending}
        className="inline-flex h-10 items-center gap-2 rounded-[12px] bg-violet-600 px-4 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
      >
        <Send aria-hidden="true" size={15} />
        {pending ? "Yayınlanıyor..." : "Yayınla"}
      </button>
    </form>
  );
}
