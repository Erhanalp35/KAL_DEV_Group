"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, Save } from "lucide-react";
import {
  DESIGN_CATEGORY_OPTIONS,
  DESIGN_TOOL_OPTIONS,
  GAME_ENGINE_OPTIONS,
  GAME_CATEGORY_OPTIONS,
  PROJECT_PLATFORM_OPTIONS,
  PROJECT_STATUS_OPTIONS,
  PROJECT_VISIBILITY_OPTIONS,
  type ProjectStatusValue,
  type ProjectVisibilityValue,
} from "@/lib/projects/constants";
import type {
  ProjectActionState,
  ProjectFormField,
} from "@/lib/projects/types";

export type ProjectFormDefaults = {
  title: string;
  shortDescription: string;
  description: string;
  kind: "GAME" | "DESIGN";
  category: string;
  genres: string[];
  engine: string;
  platforms: string[];
  status: ProjectStatusValue;
  visibility: ProjectVisibilityValue;
  teamSize: number;
  maxTeamSize: number;
};

const INITIAL_STATE: ProjectActionState = {};

function FieldError({
  state,
  field,
}: {
  state: ProjectActionState;
  field: ProjectFormField;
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

function SubmitButton({ mode }: { mode: "create" | "edit" }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[14px] bg-violet-600 px-5 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(124,58,237,0.22)] transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-violet-500 hover:shadow-[0_14px_34px_rgba(124,58,237,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 disabled:cursor-wait disabled:opacity-65 sm:w-auto motion-reduce:transform-none"
    >
      {pending ? (
        <LoaderCircle aria-hidden="true" size={17} className="animate-spin" />
      ) : (
        <Save aria-hidden="true" size={17} />
      )}
      {pending
        ? "Kaydediliyor..."
        : mode === "create"
          ? "Projeyi Oluştur"
          : "Değişiklikleri Kaydet"}
    </button>
  );
}

export default function ProjectForm({
  action,
  mode,
  defaults,
  cancelHref,
}: {
  action: (
    state: ProjectActionState,
    formData: FormData,
  ) => Promise<ProjectActionState>;
  mode: "create" | "edit";
  defaults: ProjectFormDefaults;
  cancelHref: string;
}) {
  const [state, formAction] = useActionState(action, INITIAL_STATE);
  const [kind, setKind] = useState(defaults.kind);
  const initialCategories =
    defaults.kind === "GAME" ? GAME_CATEGORY_OPTIONS : DESIGN_CATEGORY_OPTIONS;
  const [category, setCategory] = useState(
    initialCategories.includes(defaults.category as never)
      ? defaults.category
      : initialCategories[0],
  );
  const [genres, setGenres] = useState(
    defaults.genres.filter((item) =>
      initialCategories.includes(item as never),
    ).length
      ? defaults.genres.filter((item) =>
          initialCategories.includes(item as never),
        )
      : [initialCategories[0]],
  );
  const initialTools =
    defaults.kind === "GAME" ? GAME_ENGINE_OPTIONS : DESIGN_TOOL_OPTIONS;
  const [engine, setEngine] = useState(
    initialTools.includes(defaults.engine as never)
      ? defaults.engine
      : initialTools[0],
  );
  const visibleCategories =
    kind === "GAME" ? GAME_CATEGORY_OPTIONS : DESIGN_CATEGORY_OPTIONS;
  const visibleTools =
    kind === "GAME" ? GAME_ENGINE_OPTIONS : DESIGN_TOOL_OPTIONS;
  const inputClassName =
    "mt-2 h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#101118] px-3.5 text-sm text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 hover:border-white/[0.14] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]";
  const labelClassName = "text-xs font-semibold text-zinc-300";

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.message ? (
        <div
          role="alert"
          className="rounded-[15px] border border-rose-400/15 bg-rose-500/[0.07] px-4 py-3 text-sm text-rose-200"
        >
          {state.message}
        </div>
      ) : null}

      <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur-xl sm:p-6">
        <div className="border-b border-white/[0.06] pb-4">
          <h2 className="text-lg font-semibold text-zinc-100">
            Temel Bilgiler
          </h2>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            Projenin toplulukta nasıl görüneceğini tanımla.
          </p>
        </div>

        <div className="mt-5 grid gap-5">
          <fieldset>
            <legend className={labelClassName}>Proje alanı</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {[
                {
                  value: "GAME",
                  title: "Oyun Projesi",
                  description: "Geliştirme aşamasındaki bir oyun için ekip ve üretim alanı.",
                },
                {
                  value: "DESIGN",
                  title: "Tasarım Projesi",
                  description: "Arayüz, konsept, 2D veya 3D tasarım üretim alanı.",
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className="cursor-pointer rounded-[15px] border border-white/[0.08] bg-white/[0.025] p-3 transition-colors hover:border-violet-400/25 hover:bg-violet-500/[0.05]"
                >
                  <span className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="kind"
                      value={option.value}
                      checked={kind === option.value}
                      onChange={() => {
                        const nextKind = option.value as "GAME" | "DESIGN";
                        const nextCategories =
                          nextKind === "GAME"
                            ? GAME_CATEGORY_OPTIONS
                            : DESIGN_CATEGORY_OPTIONS;
                        setKind(nextKind);
                        setCategory(nextCategories[0]);
                        setGenres([nextCategories[0]]);
                        setEngine(
                          nextKind === "GAME"
                            ? GAME_ENGINE_OPTIONS[0]
                            : DESIGN_TOOL_OPTIONS[0],
                        );
                      }}
                      className="mt-1 accent-violet-500"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-zinc-200">
                        {option.title}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-zinc-500">
                        {option.description}
                      </span>
                    </span>
                  </span>
                </label>
              ))}
            </div>
            <FieldError state={state} field="kind" />
          </fieldset>

          <label>
            <span className={labelClassName}>Proje adı</span>
            <input
              type="text"
              name="title"
              required
              minLength={3}
              maxLength={80}
              defaultValue={defaults.title}
              aria-invalid={Boolean(state.fieldErrors?.title)}
              aria-describedby={
                state.fieldErrors?.title ? "title-error" : undefined
              }
              placeholder="Örneğin: Karanlık Orman"
              className={inputClassName}
            />
            <FieldError state={state} field="title" />
          </label>

          <label>
            <span className={labelClassName}>Kısa açıklama</span>
            <input
              type="text"
              name="shortDescription"
              required
              minLength={10}
              maxLength={180}
              defaultValue={defaults.shortDescription}
              aria-invalid={Boolean(state.fieldErrors?.shortDescription)}
              aria-describedby={
                state.fieldErrors?.shortDescription
                  ? "shortDescription-error"
                  : undefined
              }
              placeholder="Projeni tek cümleyle anlat"
              className={inputClassName}
            />
            <FieldError state={state} field="shortDescription" />
          </label>

          <label>
            <span className={labelClassName}>Detaylı açıklama</span>
            <textarea
              name="description"
              required
              minLength={30}
              maxLength={8_000}
              rows={8}
              defaultValue={defaults.description}
              aria-invalid={Boolean(state.fieldErrors?.description)}
              aria-describedby={
                state.fieldErrors?.description
                  ? "description-error"
                  : "description-help"
              }
              placeholder="Oyunun fikrini, hedefini ve geliştirme planını anlat"
              className="mt-2 w-full resize-y rounded-[13px] border border-white/[0.08] bg-[#101118] px-3.5 py-3 text-sm leading-6 text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 hover:border-white/[0.14] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]"
            />
            <p id="description-help" className="mt-1.5 text-[11px] text-zinc-600">
              En fazla 8.000 karakter kullanabilirsin.
            </p>
            <FieldError state={state} field="description" />
          </label>
        </div>
      </section>

      <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur-xl sm:p-6">
        <div className="border-b border-white/[0.06] pb-4">
          <h2 className="text-lg font-semibold text-zinc-100">
            Teknik Bilgiler
          </h2>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            Projenin türünü, motorunu ve hedef platformlarını seç.
          </p>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label>
            <span className={labelClassName}>
              {kind === "GAME" ? "Ana oyun türü" : "Ana tasarım alanı"}
            </span>
            <select
              name="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-invalid={Boolean(state.fieldErrors?.category)}
              aria-describedby={
                state.fieldErrors?.category ? "category-error" : undefined
              }
              className={inputClassName}
            >
              {visibleCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <FieldError state={state} field="category" />
          </label>

          <label>
            <span className={labelClassName}>
              {kind === "GAME" ? "Oyun motoru" : "Ana tasarım aracı"}
            </span>
            <select
              name="engine"
              value={engine}
              onChange={(event) => setEngine(event.target.value)}
              aria-invalid={Boolean(state.fieldErrors?.engine)}
              aria-describedby={
                state.fieldErrors?.engine ? "engine-error" : undefined
              }
              className={inputClassName}
            >
              {visibleTools.map((engine) => (
                <option key={engine} value={engine}>
                  {engine}
                </option>
              ))}
            </select>
            <FieldError state={state} field="engine" />
          </label>
        </div>

        <fieldset className="mt-5">
          <legend className={labelClassName}>
            {kind === "GAME" ? "Oyun türleri" : "Tasarım alanları"}
          </legend>
          <p className="mt-1 text-[11px] text-zinc-600">
            Bir proje için en fazla 6 tür seçebilirsin.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {visibleCategories.map((category) => (
              <label
                key={category}
                className="flex min-h-10 cursor-pointer items-center gap-2 rounded-[12px] border border-white/[0.07] bg-white/[0.025] px-3 text-xs text-zinc-400 transition-colors hover:bg-white/[0.05] hover:text-zinc-200"
              >
                <input
                  type="checkbox"
                  name="genres"
                  value={category}
                  checked={genres.includes(category)}
                  onChange={(event) =>
                    setGenres((current) =>
                      event.target.checked
                        ? Array.from(new Set([...current, category])).slice(0, 6)
                        : current.filter((item) => item !== category),
                    )
                  }
                  className="accent-violet-500"
                />
                {category}
              </label>
            ))}
          </div>
          <FieldError state={state} field="genres" />
        </fieldset>

        <fieldset className="mt-5">
          <legend className={labelClassName}>Hedef platformlar</legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PROJECT_PLATFORM_OPTIONS.map((platform) => (
              <label
                key={platform}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[12px] border border-white/[0.075] bg-[#101118] px-3 text-xs text-zinc-400 transition-colors duration-200 hover:border-violet-400/20 hover:text-zinc-200"
              >
                <input
                  type="checkbox"
                  name="platforms"
                  value={platform}
                  defaultChecked={defaults.platforms.includes(platform)}
                  className="h-4 w-4 rounded border-white/15 accent-violet-600"
                />
                {platform}
              </label>
            ))}
          </div>
          <FieldError state={state} field="platforms" />
        </fieldset>
      </section>

      <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur-xl sm:p-6">
        <div className="border-b border-white/[0.06] pb-4">
          <h2 className="text-lg font-semibold text-zinc-100">
            Yayın ve Ekip Ayarları
          </h2>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            Projenin durumunu, erişimini ve ekip kapasitesini belirle.
          </p>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label>
            <span className={labelClassName}>Proje durumu</span>
            <select
              name="status"
              defaultValue={defaults.status}
              aria-invalid={Boolean(state.fieldErrors?.status)}
              aria-describedby={
                state.fieldErrors?.status ? "status-error" : undefined
              }
              className={inputClassName}
            >
              {PROJECT_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError state={state} field="status" />
          </label>

          <label>
            <span className={labelClassName}>Görünürlük</span>
            <select
              name="visibility"
              defaultValue={defaults.visibility}
              aria-invalid={Boolean(state.fieldErrors?.visibility)}
              aria-describedby={
                state.fieldErrors?.visibility
                  ? "visibility-error"
                  : "visibility-help"
              }
              className={inputClassName}
            >
              {PROJECT_VISIBILITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p id="visibility-help" className="mt-1.5 text-[11px] text-zinc-600">
              Özel projeleri yalnızca sen görüntüleyebilirsin.
            </p>
            <FieldError state={state} field="visibility" />
          </label>

          <label>
            <span className={labelClassName}>Mevcut ekip büyüklüğü</span>
            <input
              type="number"
              name="teamSize"
              min={1}
              max={50}
              defaultValue={defaults.teamSize}
              aria-invalid={Boolean(state.fieldErrors?.teamSize)}
              aria-describedby={
                state.fieldErrors?.teamSize ? "teamSize-error" : undefined
              }
              className={inputClassName}
            />
            <FieldError state={state} field="teamSize" />
          </label>

          <label>
            <span className={labelClassName}>Hedef ekip büyüklüğü</span>
            <input
              type="number"
              name="maxTeamSize"
              min={1}
              max={50}
              defaultValue={defaults.maxTeamSize}
              aria-invalid={Boolean(state.fieldErrors?.maxTeamSize)}
              aria-describedby={
                state.fieldErrors?.maxTeamSize
                  ? "maxTeamSize-error"
                  : undefined
              }
              className={inputClassName}
            />
            <FieldError state={state} field="maxTeamSize" />
          </label>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href={cancelHref}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[14px] border border-white/[0.08] bg-white/[0.035] px-4 text-sm font-medium text-zinc-400 transition-colors duration-200 hover:bg-white/[0.07] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/65"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Vazgeç
        </Link>
        <SubmitButton mode={mode} />
      </div>
    </form>
  );
}
