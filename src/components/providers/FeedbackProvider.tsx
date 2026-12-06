"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, m } from "framer-motion";
import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

// App-wide feedback: a branded confirm dialog (instead of window.confirm) and
// toasts for the result of an action. Both follow the noticeboard look: paper
// slips with an ink border and a pinned shadow.

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
};
type ToastTone = "success" | "error" | "info";
type Toast = { id: number; tone: ToastTone; text: string };

type Feedback = {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  toast: (text: string, tone?: ToastTone) => void;
};

const Context = createContext<Feedback>({
  // Outside the provider (tests, isolated renders) fall back to the browser.
  confirm: async ({ message }) => typeof window !== "undefined" && window.confirm(message),
  toast: () => {},
});

export const useConfirm = () => useContext(Context).confirm;
export const useToast = () => useContext(Context).toast;

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const serial = useRef(0);

  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => {
    setRequest((current) => {
      current?.resolve(false); // A second request replaces an unanswered one.
      return { ...options, resolve };
    });
  }), []);

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((item) => item.id !== id)), []);
  const toast = useCallback((text: string, tone: ToastTone = "success") => {
    const id = ++serial.current;
    setToasts((list) => [...list, { id, tone, text }].slice(-3));
    window.setTimeout(() => dismiss(id), tone === "error" ? 7000 : 4000);
  }, [dismiss]);

  const answer = (ok: boolean) => { request?.resolve(ok); setRequest(null); };

  return (
    <Context.Provider value={{ confirm, toast }}>
      {children}
      {request && <ConfirmDialog options={request} onAnswer={answer} />}
      <Toaster toasts={toasts} onDismiss={dismiss} />
    </Context.Provider>
  );
}

function ConfirmDialog({ options, onAnswer }: { options: ConfirmOptions; onAnswer: (ok: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal(); // Native modal: focus is trapped and Escape cancels.
  }, []);
  const danger = options.tone === "danger";
  return (
    <dialog
      ref={dialog}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      onCancel={(event) => { event.preventDefault(); onAnswer(false); }}
      onClick={(event) => { if (event.target === dialog.current) onAnswer(false); }}
      className="m-auto w-[calc(100%-2rem)] max-w-md overflow-visible bg-transparent p-0 backdrop:bg-ink/60"
    >
      <m.div
        initial={{ opacity: 0, scale: 0.94, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        className="rounded-card border border-edge/15 bg-card p-5 text-dark shadow-pin sm:p-6"
      >
        <h2 id="confirm-title" className={`font-display text-h3 font-bold ${danger ? "text-danger" : "text-maroon-ink"}`}>{options.title}</h2>
        <p id="confirm-message" className="mt-2 text-sm leading-relaxed text-muted">{options.message}</p>
        <div className="mt-5 flex flex-col-reverse gap-2 border-t-2 border-dashed border-line pt-4 sm:flex-row sm:justify-end">
          <Button variant="outline" size="sm" autoFocus onClick={() => onAnswer(false)}>{options.cancelLabel ?? "Go back"}</Button>
          <Button size="sm" onClick={() => onAnswer(true)} className={danger ? "border-danger bg-danger" : ""}>{options.confirmLabel ?? "Confirm"}</Button>
        </div>
      </m.div>
    </dialog>
  );
}

const TONE = {
  success: { icon: CheckCircle2, bar: "bg-success", color: "text-success" },
  error: { icon: TriangleAlert, bar: "bg-danger", color: "text-danger" },
  info: { icon: Info, bar: "bg-maroon", color: "text-maroon-ink" },
} as const;

function Toaster({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    // Above the phone bottom nav; bottom-left on desktop, clear of the Messages button.
    <div className="pointer-events-none fixed inset-x-4 bottom-[calc(7.5rem+env(safe-area-inset-bottom))] z-[80] flex flex-col items-center gap-2 md:inset-x-auto md:bottom-6 md:left-6 md:items-start">
      <AnimatePresence initial={false}>
        {toasts.map((item) => {
          const tone = TONE[item.tone];
          const Icon = tone.icon;
          return (
            <m.div
              key={item.id}
              layout
              role={item.tone === "error" ? "alert" : "status"}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, transition: { duration: 0.18 } }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 80) onDismiss(item.id); }}
              className="pointer-events-auto relative flex w-full max-w-sm cursor-grab items-start gap-3 overflow-hidden rounded-control border border-edge/15 bg-card py-3 pl-4 pr-2 text-dark shadow-pin-sm active:cursor-grabbing"
            >
              <span aria-hidden className={`absolute inset-y-0 left-0 w-1.5 ${tone.bar}`} />
              <Icon aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${tone.color}`} />
              <p className="min-w-0 flex-1 text-sm font-semibold">{item.text}</p>
              <button type="button" aria-label="Dismiss" onClick={() => onDismiss(item.id)} className="-my-1 flex min-h-9 min-w-9 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-dark">
                <X aria-hidden className="h-4 w-4" />
              </button>
            </m.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
