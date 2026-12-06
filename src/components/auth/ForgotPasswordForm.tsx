"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/auth/firebase";
import { EMAIL_PLACEHOLDER, EMAIL_POLICY_MESSAGE, isAllowedEmail } from "@/lib/auth/email-policy";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    setMessage("");
    if (!isAllowedEmail(normalizedEmail)) {
      setMessage(EMAIL_POLICY_MESSAGE);
      return;
    }

    setIsSending(true);
    try {
      await sendPasswordResetEmail(auth, normalizedEmail, {
        url: `${window.location.origin}/reset-password`,
        handleCodeInApp: false,
      });
      setSent(true);
      setMessage("Password reset link sent. Check your email Inbox, Junk, or Spam folder.");
    } catch {
      setMessage("We could not send a reset link for that account.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-transparent p-4 sm:p-6">
      <section className="w-full max-w-[400px] rounded-2xl border border-white/40 bg-white p-6 text-center shadow-lg sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#f0d98e] bg-cream text-[#c99a16]">
          <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" aria-hidden="true">
            <rect x="7" y="14" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11 14V10a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="mt-5 font-display text-xl font-extrabold text-maroon sm:text-h3">
          Forgot Your Password?
        </h1>
        <p className="mt-2 font-sans text-xs leading-[16px] text-muted sm:text-ui">
          Enter your email and we&apos;ll send you a password reset link.
        </p>
        <form onSubmit={handleSubmit} className="mt-5 text-left">
          <label htmlFor="reset-email" className="font-sans text-xs font-semibold text-dark">
            Email
          </label>
          <input
            id="reset-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={EMAIL_PLACEHOLDER}
            className="mt-1 h-11 w-full rounded-lg border border-line bg-cream px-3 font-sans text-ui outline-none transition-colors focus:border-maroon focus:bg-white focus:ring-2 focus:ring-maroon/20"
            required
          />
          <button
            type="submit"
            disabled={isSending}
            className="mt-4 h-11 w-full rounded-lg bg-maroon font-sans text-xs font-semibold text-white shadow-brand transition-surface hover:opacity-95 hover:shadow-brand active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100"
          >
            {isSending ? "SENDING..." : "SEND RESET LINK"}
          </button>
        </form>
        {message ? (
          <p
            role="status"
            className={`mt-4 rounded-lg border px-3 py-2 font-sans text-xs leading-4 ${
              sent
                ? "border-[#a8dcc0] bg-success-bg text-success"
                : "border-red-200 bg-red-50 text-maroon"
            }`}
          >
            {message}
          </p>
        ) : null}
        <p className="mt-6 font-sans text-xs text-muted">
          Remember your password?{" "}
          <Link href="/login" className="font-semibold text-maroon hover:underline">
            Back to Login
          </Link>
        </p>
        <p className="mt-5 border-t border-line pt-4 font-sans text-xs text-muted">
          Secured Firebase credential gateway.
        </p>
      </section>
    </main>
  );
}