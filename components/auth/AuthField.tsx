import type { InputHTMLAttributes } from "react";

export default function AuthField({
  label,
  error,
  ...inputProps
}: {
  label: string;
  error?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-[var(--kal-text-soft)]">
        {label}
      </span>
      <input
        {...inputProps}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputProps.id}-error` : undefined}
        className="h-12 w-full rounded-[15px] border border-[var(--kal-border)] bg-[var(--kal-control)] px-4 text-sm text-[var(--kal-text)] outline-none transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-[var(--kal-muted)]/70 hover:bg-[var(--kal-control-hover)] focus:border-violet-400/45 focus:bg-[var(--kal-control-hover)] focus:ring-4 focus:ring-violet-500/[0.08]"
      />
      {error ? (
        <span
          id={`${inputProps.id}-error`}
          className="mt-1.5 block text-xs text-rose-400"
        >
          {error}
        </span>
      ) : null}
    </label>
  );
}
