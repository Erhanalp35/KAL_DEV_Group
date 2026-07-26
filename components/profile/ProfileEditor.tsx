"use client";

import { useActionState, useMemo, useState } from "react";
import { CheckCircle2, LoaderCircle, Plus, Save, X } from "lucide-react";
import {
  updateProfileAction,
  type ProfileActionState,
} from "@/app/app/profil/actions";
import ImageCropUpload from "@/components/media/ImageCropUpload";

type EditableProfile = {
  displayName: string;
  bio: string | null;
  location: string | null;
  websiteUrl: string | null;
  portfolioUrl: string | null;
  githubUrl: string | null;
  avatarUrl: string | null;
  bannerUrl: string | null;
  skills: string[];
  tools: string[];
};

const initialState: ProfileActionState = {};
const inputClass =
  "mt-2 h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#0d0e14] px-3.5 text-sm text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 hover:border-white/[0.14] focus:border-violet-400/45 focus:ring-4 focus:ring-violet-500/[0.07]";

function FieldError({
  errors,
}: {
  errors: string[] | undefined;
}) {
  if (!errors?.length) {
    return null;
  }

  return <p className="mt-1.5 text-xs text-rose-300">{errors[0]}</p>;
}

export default function ProfileEditor({ profile }: { profile: EditableProfile }) {
  const [state, action, isPending] = useActionState(
    updateProfileAction,
    initialState,
  );

  return (
    <form action={action} className="space-y-6">
      {state.message ? (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-[14px] border px-4 py-3 text-sm ${
            state.status === "success"
              ? "border-emerald-400/20 bg-emerald-500/[0.08] text-emerald-200"
              : "border-rose-400/20 bg-rose-500/[0.08] text-rose-200"
          }`}
        >
          {state.status === "success" ? (
            <CheckCircle2 aria-hidden="true" size={17} />
          ) : null}
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-medium text-zinc-300">
          Görünen ad
          <input
            name="displayName"
            defaultValue={profile.displayName}
            maxLength={80}
            required
            className={inputClass}
          />
          <FieldError errors={state.fieldErrors?.displayName} />
        </label>

        <label className="text-sm font-medium text-zinc-300">
          Konum
          <input
            name="location"
            defaultValue={profile.location ?? ""}
            maxLength={120}
            placeholder="Örneğin: İstanbul"
            className={inputClass}
          />
          <FieldError errors={state.fieldErrors?.location} />
        </label>
      </div>

      <label className="block text-sm font-medium text-zinc-300">
        Hakkımda
        <textarea
          name="bio"
          defaultValue={profile.bio ?? ""}
          maxLength={500}
          rows={5}
          placeholder="Neler ürettiğini ve hangi alanlarda çalıştığını anlat."
          className={`${inputClass} h-auto min-h-32 resize-y py-3 leading-6`}
        />
        <FieldError errors={state.fieldErrors?.bio} />
      </label>

      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-medium text-zinc-300">
          Yetenekler
          <input
            name="skills"
            defaultValue={profile.skills.join(", ")}
            placeholder="Unreal Engine, C++, Oyun Tasarımı"
            className={inputClass}
          />
          <span className="mt-1.5 block text-xs text-zinc-600">
            Değerleri virgülle ayır.
          </span>
        </label>

        <ToolSelector initialTools={profile.tools} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {[
          {
            name: "websiteUrl",
            label: "Kişisel site",
            value: profile.websiteUrl,
          },
          {
            name: "portfolioUrl",
            label: "Portföy bağlantısı",
            value: profile.portfolioUrl,
          },
          {
            name: "githubUrl",
            label: "GitHub bağlantısı",
            value: profile.githubUrl,
          },
        ].map((field) => (
          <label key={field.name} className="text-sm font-medium text-zinc-300">
            {field.label}
            <input
              type="url"
              name={field.name}
              defaultValue={field.value ?? ""}
              placeholder="https://..."
              className={inputClass}
            />
            <FieldError errors={state.fieldErrors?.[field.name]} />
          </label>
        ))}
      </div>

      <div className="rounded-[18px] border border-white/[0.07] bg-white/[0.025] p-4">
        <p className="text-sm font-semibold text-zinc-200">Profil görselleri</p>
        <p className="mt-1 text-xs leading-5 text-zinc-500">
          Avatar kare, banner ise geniş kadrajda kırpılır. Görseller tüm profil
          alanlarında aynı ölçüde görünür.
        </p>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          <div>
            <ImageCropUpload
              name="avatarUrl"
              label="Profil fotoğrafı"
              defaultValue={profile.avatarUrl ?? ""}
              variant="avatar"
              kind="AVATAR"
            />
            <FieldError errors={state.fieldErrors?.avatarUrl} />
          </div>
          <div>
            <ImageCropUpload
              name="bannerUrl"
              label="Profil bannerı"
              defaultValue={profile.bannerUrl ?? ""}
              variant="banner"
              kind="BANNER"
            />
            <FieldError errors={state.fieldErrors?.bannerUrl} />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-[14px] bg-violet-600 px-5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(124,58,237,0.24)] transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-violet-500 hover:shadow-[0_16px_34px_rgba(124,58,237,0.32)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 disabled:cursor-wait disabled:opacity-60 motion-reduce:transform-none"
      >
        {isPending ? (
          <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
        ) : (
          <Save aria-hidden="true" size={17} />
        )}
        {isPending ? "Kaydediliyor..." : "Profili Kaydet"}
      </button>
    </form>
  );
}

const TOOL_OPTIONS = [
  "Unreal Engine",
  "Unity",
  "Godot",
  "GameMaker",
  "Blender",
  "Maya",
  "3ds Max",
  "ZBrush",
  "Substance 3D Painter",
  "Figma",
  "Photoshop",
  "Illustrator",
  "Krita",
  "Aseprite",
  "Visual Studio",
  "Visual Studio Code",
  "Rider",
  "Git",
  "GitHub",
  "Perforce",
  "FMOD",
  "Wwise",
] as const;

function ToolSelector({ initialTools }: { initialTools: string[] }) {
  const [selected, setSelected] = useState(initialTools.slice(0, 20));
  const [query, setQuery] = useState("");
  const suggestions = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("tr-TR");
    if (!normalized) return [];
    return TOOL_OPTIONS.filter(
      (tool) =>
        tool.toLocaleLowerCase("tr-TR").includes(normalized) &&
        !selected.includes(tool),
    ).slice(0, 6);
  }, [query, selected]);

  const addTool = (tool: string) => {
    if (selected.length >= 20 || selected.includes(tool)) return;
    setSelected((current) => [...current, tool]);
    setQuery("");
  };

  return (
    <div className="text-sm font-medium text-zinc-300">
      Araçlar
      <input type="hidden" name="tools" value={selected.join(", ")} />
      <div className="relative">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && suggestions[0]) {
              event.preventDefault();
              addTool(suggestions[0]);
            }
          }}
          placeholder="Örneğin: ble yaz ve Blender'ı seç"
          className={inputClass}
        />
        {suggestions.length ? (
          <div className="absolute inset-x-0 top-[calc(100%+6px)] z-20 rounded-[14px] border border-white/[0.09] bg-[#11121a] p-1.5 shadow-2xl">
            {suggestions.map((tool) => (
              <button
                key={tool}
                type="button"
                onClick={() => addTool(tool)}
                className="flex h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-xs text-zinc-300 hover:bg-violet-500/[0.1]"
              >
                <Plus size={14} className="text-violet-400" />
                {tool}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {selected.map((tool) => (
          <span
            key={tool}
            className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/20 bg-violet-500/[0.08] px-2.5 py-1 text-xs text-violet-200"
          >
            {tool}
            <button
              type="button"
              onClick={() =>
                setSelected((current) => current.filter((item) => item !== tool))
              }
              aria-label={`${tool} aracını kaldır`}
            >
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
      <span className="mt-1.5 block text-xs text-zinc-600">
        {selected.length}/20 araç seçildi.
      </span>
    </div>
  );
}
