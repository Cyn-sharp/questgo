"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import { ClipboardList, CornerDownLeft, Home, MessageSquare, PlusCircle, Search, Settings, Wallet, Zap } from "lucide-react";
import { useMyQuests } from "@/hooks/useQuests";
import type { Quest } from "@/types/quest";

// Ctrl/Cmd+K jump list for the signed-in app: post a quest, open the live
// quest, messages, settings, and recent quests. The header search button
// opens it too, by sending the "questgo:palette" event.
export const PALETTE_EVENT = "questgo:palette";

type Command = { id: string; label: string; hint?: string; href: string; icon: typeof Home; group: string };

const PAGES: Command[] = [
  { id: "post", label: "Post a quest", href: "/post-quest", icon: PlusCircle, group: "Go to" },
  { id: "find", label: "Find a quest", href: "/quests", icon: Search, group: "Go to" },
  { id: "mine", label: "My quests", href: "/requests", icon: ClipboardList, group: "Go to" },
  { id: "messages", label: "Messenger", href: "/messenger", icon: MessageSquare, group: "Go to" },
  { id: "home", label: "Dashboard", href: "/dashboard", icon: Home, group: "Go to" },
  { id: "wallet", label: "Wallet", href: "/profile/wallet", icon: Wallet, group: "Go to" },
  { id: "settings", label: "Settings", href: "/profile/settings", icon: Settings, group: "Go to" },
];

const LIVE = new Set(["accepted", "in_progress", "settlement"]);
const millis = (value: unknown) =>
  value && typeof (value as { toMillis?: unknown }).toMillis === "function" ? (value as { toMillis(): number }).toMillis() : 0;

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(PALETTE_EVENT, onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener(PALETTE_EVENT, onOpen); };
  }, []);
  // Mounted only while open, so the quest listeners run only then.
  return open ? <Palette onClose={() => setOpen(false)} /> : null;
}

function Palette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const { posted, running } = useMyQuests();

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
  }, []);

  const commands = useMemo(() => {
    const quests = [...posted, ...running]
      .filter((quest, i, all) => all.findIndex((other) => other.id === quest.id) === i)
      .sort((a, b) => Number(LIVE.has(b.status)) - Number(LIVE.has(a.status)) || millis(b.createdAt) - millis(a.createdAt))
      .slice(0, 6)
      .map((quest: Quest): Command => {
        const live = LIVE.has(quest.status);
        return {
          id: quest.id,
          label: quest.title || "Untitled quest",
          hint: live ? "Active" : quest.status.replace("_", " "),
          href: `/quests/${live ? "active" : "viewquest"}?id=${encodeURIComponent(quest.id)}`,
          icon: live ? Zap : ClipboardList,
          group: "Your quests",
        };
      });
    const all = [...PAGES, ...quests];
    const needle = text.trim().toLowerCase();
    return needle ? all.filter((command) => command.label.toLowerCase().includes(needle)) : all;
  }, [posted, running, text]);

  const selected = Math.min(index, Math.max(commands.length - 1, 0));
  const go = (command?: Command) => {
    if (!command) return;
    onClose();
    router.push(command.href);
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Jump to"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialog.current) onClose(); }}
      className="mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-lg overflow-visible bg-transparent p-0 backdrop:bg-ink/60"
    >
      <m.div
        initial={{ opacity: 0, y: -8, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 460, damping: 32 }}
        className="overflow-hidden rounded-card border border-edge/15 bg-card text-dark shadow-pin"
      >
        <div className="group flex items-center gap-3 border-b-2 border-dashed border-line bg-surface-2/60 px-4 transition-colors focus-within:border-solid focus-within:border-maroon/40 focus-within:bg-card">
          <Search aria-hidden className="h-4 w-4 shrink-0 text-muted transition-colors group-focus-within:text-maroon-ink" />
          <input
            autoFocus
            value={text}
            onChange={(event) => { setText(event.target.value); setIndex(0); }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") { event.preventDefault(); setIndex((selected + 1) % Math.max(commands.length, 1)); }
              else if (event.key === "ArrowUp") { event.preventDefault(); setIndex((selected - 1 + commands.length) % Math.max(commands.length, 1)); }
              else if (event.key === "Enter") { event.preventDefault(); go(commands[selected]); }
            }}
            role="combobox"
            aria-expanded
            aria-controls="palette-list"
            aria-activedescendant={commands[selected] ? `palette-${commands[selected].id}` : undefined}
            placeholder="Jump to a page or quest…"
            className="field-bare h-14 min-w-0 flex-1 bg-transparent text-md text-dark caret-maroon outline-none placeholder:text-muted/80"
          />
          <kbd className="hidden rounded-md border border-line bg-card px-1.5 py-0.5 font-mono text-2xs text-muted shadow-xs sm:block">Esc</kbd>
        </div>
        <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {commands.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">Nothing matches “{text}”.</li>}
          {commands.map((command, i) => {
            const Icon = command.icon;
            const active = i === selected;
            const header = i === 0 || commands[i - 1].group !== command.group;
            return (
              <li key={command.id} role="presentation">
                {header && <p className="px-3 pb-1 pt-2 text-2xs font-bold uppercase tracking-[0.14em] text-muted">{command.group}</p>}
                <div
                  id={`palette-${command.id}`}
                  role="option"
                  aria-selected={active}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => go(command)}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-control px-3 text-sm ${active ? "bg-maroon-wash text-maroon-ink" : "text-dark"}`}
                >
                  <Icon aria-hidden className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate font-semibold">{command.label}</span>
                  {command.hint && <span className="shrink-0 text-2xs font-bold uppercase tracking-wide text-muted">{command.hint}</span>}
                  {active && <CornerDownLeft aria-hidden className="h-3.5 w-3.5 shrink-0 text-muted" />}
                </div>
              </li>
            );
          })}
        </ul>
      </m.div>
    </dialog>
  );
}
