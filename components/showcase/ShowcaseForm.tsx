"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Gamepad2, LoaderCircle, Palette, Send } from "lucide-react";
import ImageCropUpload from "@/components/media/ImageCropUpload";
import type {
  ShowcaseFormState,
} from "@/app/app/tamamlananlar/actions";

type SelectableUser = {
  id: string;
  displayName: string;
  kalCode: string;
};

type SelectableProject = {
  id: string;
  title: string;
  kind: "GAME" | "DESIGN";
};

export default function ShowcaseForm({
  action,
  users,
  projects,
}: {
  action: (
    state: ShowcaseFormState,
    formData: FormData,
  ) => Promise<ShowcaseFormState>;
  users: SelectableUser[];
  projects: SelectableProject[];
}) {
  const [state, formAction] = useActionState(action, {});
  const [selectedContributors, setSelectedContributors] = useState<string[]>([]);
  const inputClass =
    "mt-2 h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#101118] px-3.5 text-sm text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-violet-400/40";

  return (
    <form action={formAction} className="space-y-5">
      {state.message ? (
        <p
          role="alert"
          className="rounded-[14px] border border-rose-400/15 bg-rose-500/[0.07] p-3 text-sm text-rose-200"
        >
          {state.message}
        </p>
      ) : null}

      <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-white">Eser Türü</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            { value: "GAME", title: "Tamamlanmış Oyun", icon: Gamepad2 },
            { value: "DESIGN", title: "Tamamlanmış Tasarım", icon: Palette },
          ].map((option) => {
            const Icon = option.icon;
            return (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-3 rounded-[16px] border border-white/[0.08] bg-black/15 p-4 hover:border-violet-400/25"
              >
                <input
                  type="radio"
                  name="type"
                  value={option.value}
                  defaultChecked={option.value === "GAME"}
                  className="accent-violet-500"
                />
                <Icon className="text-violet-400" size={19} />
                <span className="text-sm font-semibold text-zinc-200">
                  {option.title}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      <section className="space-y-5 rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-5 sm:p-6">
        <label className="block text-xs font-semibold text-zinc-300">
          Başlık
          <input
            name="title"
            required
            minLength={3}
            maxLength={100}
            placeholder="Tamamlanan oyunun veya tasarımın adı"
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-semibold text-zinc-300">
          Kısa açıklama
          <input
            name="summary"
            required
            minLength={10}
            maxLength={220}
            placeholder="Arama ve kartlarda görünecek kısa açıklama"
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-semibold text-zinc-300">
          Detaylı açıklama
          <textarea
            name="description"
            required
            minLength={30}
            maxLength={8000}
            rows={7}
            placeholder="Eseri, üretim sürecini ve öne çıkan özellikleri anlat"
            className={`${inputClass} h-auto resize-y py-3 leading-6`}
          />
        </label>
        <ImageCropUpload name="coverUrl" />
        <label className="block text-xs font-semibold text-zinc-300">
          Demo veya proje bağlantısı
          <input
            name="demoUrl"
            type="url"
            placeholder="https://..."
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-semibold text-zinc-300">
          Tamamlanan projeden oluştur
          <select name="projectId" defaultValue="" className={inputClass}>
            <option value="">Bağımsız eser olarak ekle</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title} ·{" "}
                {project.kind === "GAME" ? "Oyun" : "Tasarım"}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-white">Katılımcılar</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Kendi hesabın otomatik eklenir. Diğer ekip üyelerini kayıtlı
          kullanıcılardan seç.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {users.map((user) => (
            <label
              key={user.id}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-[13px] border px-3 transition-colors ${
                selectedContributors.includes(user.id)
                  ? "border-violet-400/30 bg-violet-500/[0.1]"
                  : "border-white/[0.07] bg-black/15"
              }`}
            >
              <input
                type="checkbox"
                name="contributorIds"
                value={user.id}
                checked={selectedContributors.includes(user.id)}
                onChange={(event) =>
                  setSelectedContributors((current) =>
                    event.target.checked
                      ? [...current, user.id]
                      : current.filter((id) => id !== user.id),
                  )
                }
                className="accent-violet-500"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm text-zinc-200">
                  {user.displayName}
                </span>
                <span className="text-[10px] text-zinc-600">{user.kalCode}</span>
              </span>
            </label>
          ))}
        </div>
      </section>

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[15px] bg-violet-600 px-6 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(124,58,237,.22)] hover:bg-violet-500 disabled:opacity-60 sm:w-auto"
    >
      {pending ? (
        <LoaderCircle className="animate-spin" size={18} />
      ) : (
        <Send size={18} />
      )}
      {pending ? "Yayınlanıyor..." : "Eseri Yayınla"}
    </button>
  );
}
