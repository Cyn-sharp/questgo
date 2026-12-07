"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Lock, Send } from "lucide-react";
import { questRequest } from "@/lib/quests/client";
import { Button } from "@/components/ui/Button";
import { fieldBox } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";

// The bottom bar of a chat: a message box, or a read-only note once the quest is closed.
export function MessageComposer({ questId, status, rateLabel, onSent }: {
  questId: string; status: string; rateLabel: string; onSent: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (sending || !draft.trim()) return;
    setSending(true);
    setError("");
    onSent();
    // Clear right away and keep the field focused so the phone keyboard stays open.
    const text = draft.trim();
    setDraft("");
    try {
      await questRequest(`/${encodeURIComponent(questId)}/messages`, { text });
    } catch (problem) {
      setDraft((current) => current || text);
      setError(problem instanceof Error ? problem.message : "Unable to send message.");
    } finally {
      setSending(false);
      input.current?.focus();
    }
  }

  if (status === "completed" || status === "cancelled") {
    return (
      <div className="border-t border-line bg-card p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-dashed border-line bg-surface-2 px-4 py-3 text-sm text-muted">
          <span className="inline-flex items-center gap-2 font-medium"><Lock size={14} aria-hidden />This quest is {status}. The conversation is read-only.</span>
          {status === "completed" && <Link href={`/requests/rate?id=${encodeURIComponent(questId)}`} className="font-semibold text-maroon-ink underline underline-offset-2">{rateLabel}</Link>}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="space-y-1.5 border-t border-line bg-card p-3 sm:p-4">
      {error && <p role="alert" className="rounded-control bg-danger-bg px-3 py-2 text-sm font-medium text-danger">{error}</p>}
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor="message">Message</label>
        <input
          id="message"
          ref={input}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={2000}
          placeholder="Write a message…"
          autoComplete="off"
          enterKeyHint="send"
          className={cn(fieldBox(), "h-11 min-w-0 flex-1 px-4")}
          required
        />
        <Button type="submit" disabled={sending || !draft.trim()} className="shrink-0 gap-1.5">
          <Send size={15} aria-hidden />
          <span>{sending ? "Sending…" : "Send"}</span>
        </Button>
      </div>
      <div className="flex items-center justify-between px-1 text-xs text-muted">
        <span>Text messaging only · Keep meet-ups in public campus areas</span>
        {draft.length > 1600 && <span className="font-mono">{draft.length}/2000</span>}
      </div>
    </form>
  );
}
