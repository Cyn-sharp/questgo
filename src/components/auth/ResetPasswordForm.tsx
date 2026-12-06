"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { confirmPasswordReset, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "@/lib/auth/firebase";
import { FormNotice, PasswordInput } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function ResetPasswordForm({ code }: { code: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState(code ? "" : "This password reset link is missing or invalid.");
  const [isValidCode, setIsValidCode] = useState(false);
  const [isCheckingCode, setIsCheckingCode] = useState(Boolean(code));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!code) return;
    verifyPasswordResetCode(auth, code)
      .then((accountEmail) => {
        setEmail(accountEmail);
        setIsValidCode(true);
      })
      .catch(() => setMessage("This password reset link has expired or was already used."))
      .finally(() => setIsCheckingCode(false));
  }, [code]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    if (password.length < 8) {
      setMessage("Your password must contain at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await confirmPasswordReset(auth, code, password);
      setSuccess(true);
    } catch {
      setMessage("Unable to reset your password. Request a new reset link and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-transparent p-4 sm:p-6">
      <section className="w-full max-w-[420px] rounded-card border-[1.5px] border-edge bg-card p-6 shadow-pin sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-cream text-gold-deep">
          <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" aria-hidden="true">
            <rect x="7" y="14" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11 14V10a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="mt-4 text-center font-display text-xl font-extrabold text-maroon-ink sm:text-h3">
          Create a New Password
        </h1>
        <p className="mt-2 text-center font-sans text-xs leading-4 text-muted sm:text-ui">
          Choose a password that is easy for you to remember and hard for others to guess.
        </p>
        {isCheckingCode ? (
          <div className="mt-5 rounded-lg bg-cream px-3 py-3 text-center font-sans text-xs text-muted">
            Checking your secure reset link...
          </div>
        ) : null}
        {email ? (
          <p className="mt-4 text-center font-sans text-xs text-muted">
            Resetting password for <strong className="text-dark">{email}</strong>
          </p>
        ) : null}
        <form
          onSubmit={handleSubmit}
          className={`mt-5 space-y-4 ${isCheckingCode || !isValidCode ? "opacity-60" : ""}`}
        >
          <PasswordInput
            id="new-password"
            label="New Password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
            disabled={!isValidCode}
          />
          <PasswordInput
            id="confirm-new-password"
            label="Confirm New Password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            minLength={8}
            disabled={!isValidCode}
          />
          <div className="rounded-control bg-cream p-3 font-sans text-xs leading-5 text-muted">
            <p className={password.length >= 8 ? "text-success" : ""}>
              ✓ At least 8 characters <span className="text-muted">(required)</span>
            </p>
            <p className={/\d/.test(password) ? "text-success" : ""}>
              ✓ A number <span className="text-muted">(recommended)</span>
            </p>
            <p className={/[!@#$%^&*]/.test(password) ? "text-success" : ""}>
              ✓ A special character <span className="text-muted">(recommended)</span>
            </p>
          </div>
          <Button type="submit" disabled={!isValidCode || isCheckingCode || isSubmitting || success} className="h-12 w-full">
            {isSubmitting ? "Resetting…" : "Reset password"}
          </Button>
        </form>
        {message ? (
          <div className="mt-4"><FormNotice>{message}</FormNotice></div>
        ) : null}
        {success ? (
          <div className="mt-4">
            <FormNotice tone="success">
              <span className="flex items-center justify-between gap-2 font-semibold">
                Password updated.
                <Link href="/login" className="btn-primary shrink-0 px-4 py-1.5 text-sm">
                  Log in
                </Link>
              </span>
            </FormNotice>
          </div>
        ) : null}
      </section>
    </main>
  );
}