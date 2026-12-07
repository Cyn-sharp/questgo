"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Panel } from "@/components/profile/SubPage";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { applyThemePref, readThemePref, type ThemePref } from "@/lib/theme";

const OPTIONS: { value: ThemePref; label: string }[] = [
  { value: "light", label: "Paper" },
  { value: "dark", label: "Maroon Night" },
  { value: "system", label: "Match device" },
];

const CHANGE_EVENT = "qg-theme-change";
const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
};

export function AppearancePanel() {
  const pref = useSyncExternalStore(subscribe, readThemePref, () => "light" as ThemePref);

  // Follow the device while "Match device" is picked.
  useEffect(() => {
    if (pref !== "system") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => applyThemePref("system");
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, [pref]);

  const choose = (next: ThemePref) => {
    applyThemePref(next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  return (
    <Panel title="Appearance">
      <p className="mb-3 text-sm">Saved on this device only.</p>
      <SegmentedControl label="Theme" options={OPTIONS} value={pref} onChange={choose} />
    </Panel>
  );
}
