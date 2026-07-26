"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, Save } from "lucide-react";
import {
  COMMITMENT_TYPE_OPTIONS,
  EXPERIENCE_LEVEL_OPTIONS,
  PROJECT_ROLE_TYPE_OPTIONS,
  WORK_TYPE_OPTIONS,
  type CommitmentTypeValue,
  type ExperienceLevelValue,
  type ProjectRoleTypeValue,
  type WorkTypeValue,
} from "@/lib/team/constants";
import type {
  TeamRoleActionState,
  TeamRoleFormField,
} from "@/lib/team/types";

export type TeamRoleFormDefaults = {
  title: string;
  roleType: ProjectRoleTypeValue;
  description: string;
  responsibilities: string;
  requirements: string;
  experienceLevel: ExperienceLevelValue;
  workType: WorkTypeValue;
  commitment: CommitmentTypeValue;
  openings: number;
};

const INITIAL_STATE: TeamRoleActionState = {};

function FieldError({
  state,
  field,
}: {
  state: TeamRoleActionState;
  field: TeamRoleFormField;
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
          ? "Rolü Yayınla"
          : "Değişiklikleri Kaydet"}
    </button>
  );
}

export default function TeamRoleForm({
  action,
  mode,
  defaults,
  cancelHref,
}: {
  action: (
    state: TeamRoleActionState,
    formData: FormData,
  ) => Promise<TeamRoleActionState>;
  mode: "create" | "edit";
  defaults: TeamRoleFormDefaults;
  cancelHref: string;
}) {
  const [state, formAction] = useActionState(action, INITIAL_STATE);
  const inputClassName =
    "mt-2 h-11 w-full rounded-[13px] border border-white/[0.08] bg-[#101118] px-3.5 text-sm text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 hover:border-white/[0.14] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]";
  const textareaClassName =
    "mt-2 w-full resize-y rounded-[13px] border border-white/[0.08] bg-[#101118] px-3.5 py-3 text-sm leading-6 text-zinc-100 outline-none transition-colors duration-200 placeholder:text-zinc-600 hover:border-white/[0.14] focus:border-violet-400/40 focus:ring-4 focus:ring-violet-500/[0.07]";
  const labelClassName = "text-xs font-semibold text-zinc-300";

  return (
    <form action={formAction} noValidate className="mt-5 space-y-5">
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
            Rol Bilgileri
          </h2>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            İlanın Ekip Bul ekranında nasıl görüneceğini tanımla.
          </p>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className={labelClassName}>Rol başlığı</span>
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
              placeholder="Örneğin: Oynanış Programcısı"
              className={inputClassName}
            />
            <FieldError state={state} field="title" />
          </label>

          <label>
            <span className={labelClassName}>Rol türü</span>
            <select
              name="roleType"
              defaultValue={defaults.roleType}
              aria-invalid={Boolean(state.fieldErrors?.roleType)}
              aria-describedby={
                state.fieldErrors?.roleType ? "roleType-error" : undefined
              }
              className={inputClassName}
            >
              {PROJECT_ROLE_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError state={state} field="roleType" />
          </label>

          <label>
            <span className={labelClassName}>Açık kontenjan</span>
            <input
              type="number"
              name="openings"
              required
              min={1}
              max={20}
              defaultValue={defaults.openings}
              aria-invalid={Boolean(state.fieldErrors?.openings)}
              aria-describedby={
                state.fieldErrors?.openings ? "openings-error" : undefined
              }
              className={inputClassName}
            />
            <FieldError state={state} field="openings" />
          </label>

          <label className="sm:col-span-2">
            <span className={labelClassName}>Kısa açıklama</span>
            <textarea
              name="description"
              required
              minLength={20}
              maxLength={220}
              rows={3}
              defaultValue={defaults.description}
              aria-invalid={Boolean(state.fieldErrors?.description)}
              aria-describedby={
                state.fieldErrors?.description
                  ? "description-error"
                  : "description-help"
              }
              placeholder="Rolün projedeki yerini kısa ve açık biçimde anlat"
              className={textareaClassName}
            />
            <p id="description-help" className="mt-1.5 text-[11px] text-zinc-600">
              En fazla 220 karakter kullanabilirsin.
            </p>
            <FieldError state={state} field="description" />
          </label>
        </div>
      </section>

      <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur-xl sm:p-6">
        <div className="border-b border-white/[0.06] pb-4">
          <h2 className="text-lg font-semibold text-zinc-100">
            Beklentiler
          </h2>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            Adayın üstleneceği işleri ve aradığın özellikleri belirt.
          </p>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <label>
            <span className={labelClassName}>Sorumluluklar</span>
            <textarea
              name="responsibilities"
              required
              minLength={20}
              maxLength={4_000}
              rows={8}
              defaultValue={defaults.responsibilities}
              aria-invalid={Boolean(state.fieldErrors?.responsibilities)}
              aria-describedby={
                state.fieldErrors?.responsibilities
                  ? "responsibilities-error"
                  : undefined
              }
              placeholder="Bu rolde hangi görevler üstlenilecek?"
              className={textareaClassName}
            />
            <FieldError state={state} field="responsibilities" />
          </label>

          <label>
            <span className={labelClassName}>Aranan özellikler</span>
            <textarea
              name="requirements"
              required
              minLength={20}
              maxLength={4_000}
              rows={8}
              defaultValue={defaults.requirements}
              aria-invalid={Boolean(state.fieldErrors?.requirements)}
              aria-describedby={
                state.fieldErrors?.requirements
                  ? "requirements-error"
                  : undefined
              }
              placeholder="Hangi bilgi, deneyim veya çalışma alışkanlıkları aranıyor?"
              className={textareaClassName}
            />
            <FieldError state={state} field="requirements" />
          </label>
        </div>
      </section>

      <section className="rounded-[22px] border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur-xl sm:p-6">
        <div className="border-b border-white/[0.06] pb-4">
          <h2 className="text-lg font-semibold text-zinc-100">
            Çalışma Düzeni
          </h2>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            Deneyim, çalışma ve katılım beklentilerini seç.
          </p>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <OptionSelect
            name="experienceLevel"
            label="Deneyim seviyesi"
            value={defaults.experienceLevel}
            options={EXPERIENCE_LEVEL_OPTIONS}
            error={state.fieldErrors?.experienceLevel?.[0]}
            className={inputClassName}
          />
          <OptionSelect
            name="workType"
            label="Çalışma şekli"
            value={defaults.workType}
            options={WORK_TYPE_OPTIONS}
            error={state.fieldErrors?.workType?.[0]}
            className={inputClassName}
          />
          <OptionSelect
            name="commitment"
            label="Katılım türü"
            value={defaults.commitment}
            options={COMMITMENT_TYPE_OPTIONS}
            error={state.fieldErrors?.commitment?.[0]}
            className={inputClassName}
          />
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

function OptionSelect({
  name,
  label,
  value,
  options,
  error,
  className,
}: {
  name: string;
  label: string;
  value: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  error?: string;
  className: string;
}) {
  const errorId = `${name}-error`;

  return (
    <label>
      <span className="text-xs font-semibold text-zinc-300">{label}</span>
      <select
        name={name}
        defaultValue={value}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={className}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={errorId} className="mt-1.5 text-xs text-rose-300">
          {error}
        </p>
      ) : null}
    </label>
  );
}

