"use client";

import { useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { EyeIcon } from "@/components/ui/icons/EyeIcon";

// Form atoms. One look for every text field: a cream slip that turns white
// with a maroon ring when focused, and red when it has an error. Field wires
// the label, hint and error to the control for screen readers.

type FieldProps = { id: string; label: ReactNode; hint?: ReactNode; error?: string; required?: boolean; className?: string };

export const fieldBox = (invalid = false) =>
  cn(
    "w-full rounded-control border font-sans text-md text-dark outline-none transition-colors placeholder:text-muted/80",
    "disabled:cursor-not-allowed disabled:opacity-60",
    invalid
      ? "border-danger/60 bg-danger-bg focus:border-danger focus:bg-card focus:ring-2 focus:ring-danger/20"
      : "border-field bg-cream focus:border-maroon focus:bg-card focus:ring-2 focus:ring-maroon/20",
  );

const describedBy = (id: string, hint?: ReactNode, error?: string) =>
  [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;

export function Field({ id, label, hint, error, required, className, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <label htmlFor={id} className="font-sans text-sm font-semibold text-dark">
        {label}
        {required && <span aria-hidden className="ml-0.5 text-maroon-ink">*</span>}
      </label>
      {hint && <p id={`${id}-hint`} className="-mt-0.5 font-sans text-xs leading-relaxed text-muted">{hint}</p>}
      {children}
      {error && <p id={`${id}-error`} className="font-sans text-xs font-semibold text-danger">{error}</p>}
    </div>
  );
}

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & Omit<FieldProps, "className"> & { fieldClassName?: string; leading?: ReactNode };

// An icon or symbol inside the left edge of a field.
const Leading = ({ children }: { children?: ReactNode }) =>
  children ? <span aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 text-muted [&_svg]:h-4 [&_svg]:w-4">{children}</span> : null;

export function Input({ id, label, hint, error, required, className, fieldClassName, leading, ...props }: InputProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={fieldClassName}>
      <div className="relative">
        <Leading>{leading}</Leading>
        <input
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(fieldBox(Boolean(error)), "h-12 pr-3.5", leading ? "pl-10" : "pl-3.5", className)}
          {...props}
        />
      </div>
    </Field>
  );
}

export function PasswordInput({ id, label, hint, error, required, className, fieldClassName, ...props }: Omit<InputProps, "type">) {
  const [visible, setVisible] = useState(false);
  const name = typeof label === "string" ? label.toLowerCase() : "password";
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={fieldClassName}>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(fieldBox(Boolean(error)), "h-12 pl-3.5 pr-14", className)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          disabled={props.disabled}
          aria-label={visible ? `Hide ${name}` : `Show ${name}`}
          aria-pressed={visible}
          className="absolute right-1 top-1/2 flex h-10 w-11 -translate-y-1/2 items-center justify-center rounded-control text-muted transition-colors hover:bg-surface-2 hover:text-dark disabled:opacity-50"
        >
          <span className="h-[18px] w-[18px]"><EyeIcon open={visible} /></span>
        </button>
      </div>
    </Field>
  );
}

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> & Omit<FieldProps, "className"> & { fieldClassName?: string; leading?: ReactNode };

export function Select({ id, label, hint, error, required, className, fieldClassName, leading, children, ...props }: SelectProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={fieldClassName}>
      <div className="relative">
        <Leading>{leading}</Leading>
        <select
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(fieldBox(Boolean(error)), "h-12 cursor-pointer appearance-none pr-10", leading ? "pl-10" : "pl-3.5", !props.value && "text-muted", className)}
          {...props}
        >
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </div>
    </Field>
  );
}

type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & Omit<FieldProps, "className"> & { fieldClassName?: string };

export function Textarea({ id, label, hint, error, required, className, fieldClassName, rows = 4, ...props }: TextareaProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={fieldClassName}>
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(fieldBox(Boolean(error)), "min-h-28 resize-y px-3.5 py-3 leading-relaxed", className)}
        {...props}
      />
    </Field>
  );
}

// A message box above or below a form.
export function FormNotice({ tone = "error", title, children, id }: { tone?: "error" | "success" | "info"; title?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <div
      id={id}
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-control border px-3.5 py-3 font-sans text-sm leading-relaxed",
        tone === "error" && "border-danger/30 bg-danger-bg text-danger",
        tone === "success" && "border-success/30 bg-success-bg text-success",
        tone === "info" && "border-line bg-cream text-muted",
      )}
    >
      {title && <p className="font-bold">{title}</p>}
      <div className={title ? "mt-0.5" : undefined}>{children}</div>
    </div>
  );
}
