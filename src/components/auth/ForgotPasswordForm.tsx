"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/auth/firebase";
import { FormNotice, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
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
      <section className="w-full max-w-[400px] rounded-card border-[1.5px] border-edge bg-card p-6 text-center shadow-pin sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-cream text-gold-deep">
          <svg viewBox="0 0 32 32" className="h-7 w-7" fill="none" aria-hidden="true">
            <rect x="7" y="14" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11 14V10a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="mt-5 font-display text-xl font-extrabold text-maroon-ink sm:text-h3">
          Forgot Your Password?
        </h1>
        <p className="mt-2 font-sans text-xs leading-4 text-muted sm:text-ui">
          Enter your email and we&apos;ll send you a password reset link.
        </p>
        <form onSubmit={handleSubmit} className="mt-5 text-left">
          <Input
            id="reset-email"
            label="Email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={EMAIL_PLACEHOLDER}
            required
          />
          <Button type="submit" disabled={isSending} className="mt-4 h-12 w-full">
            {isSending ? "Sending…" : "Send reset link"}
          </Button>
        </form>
        {message ? (
          <div className="mt-4 text-left">
            <FormNotice tone={sent ? "success" : "error"}>{message}</FormNotice>
          </div>
        ) : null}
        <p className="mt-6 font-sans text-xs text-muted">
          Remember your password?{" "}
          <Link href="/login" className="font-semibold text-maroon-ink hover:underline">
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