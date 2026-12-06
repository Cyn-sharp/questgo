"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { m } from "framer-motion";
import { COURSES } from "@/lib/auth/courses";
import { Button } from "@/components/ui/Button";
import { FormNotice, Input, Select } from "@/components/ui/Input";

// Organism: edit name and course in a native modal dialog (focus stays
// inside, Escape closes). Saving goes through onSave; errors stay in the dialog.
export function EditProfileDialog({ name, course, onSave, onClose }: {
  name: string; course: string; onSave: (name: string, course: string) => Promise<void>; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draftName, setDraftName] = useState(name);
  const [draftCourse, setDraftCourse] = useState(course);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    if (!draftName.trim()) { setError("Please enter your name."); return; }
    setSaving(true);
    setError("");
    try {
      await onSave(draftName.trim(), draftCourse);
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not save your profile. Please try again.");
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="edit-profile-title"
      onCancel={(event) => { event.preventDefault(); if (!saving) onClose(); }}
      onClick={(event) => { if (event.target === dialog.current && !saving) onClose(); }}
      className="m-auto w-[calc(100%-2rem)] max-w-md overflow-visible bg-transparent p-0 backdrop:bg-ink/60"
    >
      <m.form
        onSubmit={submit}
        noValidate
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        className="rounded-card border border-edge/15 bg-card p-5 text-dark shadow-pin sm:p-6"
      >
        <h2 id="edit-profile-title" className="font-display text-h3 font-bold text-maroon-ink">Edit profile</h2>
        <p className="mt-1 text-sm text-muted">Runners and requesters see these on your quests.</p>

        <div className="mt-5 space-y-4">
          <Input id="profile-name" label="Display name" autoFocus maxLength={100} autoComplete="name" value={draftName} onChange={(event) => setDraftName(event.target.value)} disabled={saving} />
          <Select id="profile-course" label="Course / program" value={draftCourse} onChange={(event) => setDraftCourse(event.target.value)} disabled={saving}>
            <option value="">Select your course / program</option>
            {draftCourse && !COURSES.includes(draftCourse) && <option value={draftCourse}>{draftCourse}</option>}
            {COURSES.map((option) => <option key={option} value={option}>{option}</option>)}
          </Select>
          {error && <FormNotice>{error}</FormNotice>}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 border-t-2 border-dashed border-line pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" size="sm" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
        </div>
      </m.form>
    </dialog>
  );
}
