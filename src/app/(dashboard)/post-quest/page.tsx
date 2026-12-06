"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { useMyQuests, useQuestClock } from "@/hooks/useQuests";
import { useAuth } from "@/hooks/useAuth";
import { useMinimumLoading } from "@/hooks/useMinimumLoading";
import { createQuest, getQuestExpirationMillis } from "@/lib/db/quests";
import { CATEGORY_FIELDS } from "@/lib/quests/requirements";
import { validateQuest } from "@/lib/quests/policy";
import { buildQuestPayload, effectiveFunding, formatMeetupTime, needsFile, needsVendorInstructions, purchaseLimitFromItemBudget } from "@/lib/quests/form";
import { clearDraft, loadDraft, loadLastPlaces, saveDraft, saveLastPlaces } from "@/lib/quests/post-draft";
import { ErrorCard } from "@/components/ui/ErrorCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Button } from "@/components/ui/Button";
import { FormNotice } from "@/components/ui/Input";
import { PostQuestSkeleton } from "@/components/skeletons/PageSkeletons";
import { ReviewQuestDialogBody } from "@/components/quest/ReviewQuestDialogBody";
import { useToast } from "@/components/providers/FeedbackProvider";
import { basicErrors, fieldProblems, initialForm, printFileProblem, stepsDone, type FieldErrors, type FormState } from "@/lib/quests/post-form";
import { FormProgress, Reveal } from "@/components/quest/post/parts";
import { DetailsStep, FundingStep, LocationStep, PaymentStep, RewardStep, ScheduleStep, TaskStep } from "@/components/quest/post/sections";
import { PostQuestSummary } from "@/components/quest/post/PostQuestSummary";

export default function PostQuestPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const { posted, loading: requestsLoading, error: requestsError } = useMyQuests();
  const now = useQuestClock();

  const [form, setForm] = useState<FormState>(initialForm);
  // Kept per category so switching category and back does not lose what was typed.
  const [requirementsByCategory, setRequirementsByCategory] = useState<Record<string, Record<string, string>>>({});
  const [file, setFile] = useState<File | undefined>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [showProblems, setShowProblems] = useState(false);
  const [reached, setReached] = useState(0);
  const [review, setReview] = useState(false);
  const [shake, setShake] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const errorSummary = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const posting = useRef(false);

  const requirements = requirementsByCategory[form.category] ?? {};
  const funding = effectiveFunding(form.category, form.fundingMethod);

  useEffect(() => { if (review) dialog.current?.showModal(); else dialog.current?.close(); }, [review]);
  useEffect(() => { if (submissionError && !review) errorSummary.current?.focus(); }, [submissionError, review]);

  // Draft: restore once per account, then save half a second after each change.
  const uid = user?.uid;
  const [draftRestored, setDraftRestored] = useState(false);
  const [draftFor, setDraftFor] = useState<string | null>(null);
  if (uid && draftFor !== uid) {
    setDraftFor(uid);
    const draft = loadDraft<FormState>(uid);
    const places = draft ? null : loadLastPlaces(uid);
    if (draft) {
      setForm({ ...initialForm(), ...draft.form });
      setRequirementsByCategory(draft.requirements);
      setDraftRestored(true);
    } else if (places) setForm((current) => ({ ...current, ...places }));
  }
  useEffect(() => {
    if (!uid || draftFor !== uid || success) return;
    const typed = form.title.trim() || form.description.trim() || Object.values(requirementsByCategory).some((fields) => Object.values(fields).some((value) => value.trim()));
    const timer = window.setTimeout(() => (typed ? saveDraft(uid, form, requirementsByCategory) : clearDraft()), 500);
    return () => window.clearTimeout(timer);
  }, [uid, draftFor, form, requirementsByCategory, success]);

  function discardDraft() {
    clearDraft();
    setDraftRestored(false);
    setForm(initialForm());
    setRequirementsByCategory({});
    setErrors({});
    setShowProblems(false);
  }

  const activeQuest = posted.find((quest) => ["accepted", "in_progress"].includes(quest.status) || (quest.status === "available" && (getQuestExpirationMillis(quest) ?? Infinity) > now));

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setReview(false);
    if (key === "category") { setShowProblems(false); setFile(undefined); }
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }
  const setRequirement = (key: string, value: string) => {
    setReview(false);
    setRequirementsByCategory((current) => ({ ...current, [form.category]: { ...current[form.category], [key]: value } }));
  };

  // Which steps are visible: each unlocks when the ones before it are done, and stays open.
  const stepDone = stepsDone(form, requirements, file);
  const firstUndone = stepDone.indexOf(false);
  const unlocked = firstUndone === -1 ? stepDone.length : firstUndone;
  if (unlocked > reached) setReached(unlocked);
  const shown = Math.max(reached, unlocked);
  // Title and description count as one section in the progress bar.
  const sectionDone = [stepDone[0] && stepDone[1], ...stepDone.slice(2)];
  const firstOpen = sectionDone.indexOf(false);
  const sectionsComplete = firstOpen === -1 ? 6 : firstOpen;

  function validate(): boolean {
    const next = basicErrors(form);
    setErrors(next);
    setShowProblems(true);
    const valid = Object.keys(next).length === 0 && Object.keys(fieldProblems(form, requirements, file)).length === 0;
    // Move focus to the first invalid field so the message is actually seen.
    if (!valid) setTimeout(() => { const first = document.querySelector<HTMLElement>("[aria-invalid=true]"); first?.focus(); first?.scrollIntoView({ block: "center", behavior: "smooth" }); }, 0);
    return valid;
  }

  async function handleSubmit(event?: FormEvent) {
    event?.preventDefault();
    if (shown < 7) return;
    setSuccess(false);
    setSubmissionError("");
    if (!user) { setSubmissionError("You must be logged in to post a quest."); return; }
    if (submitting || requestsLoading || requestsError || activeQuest) return;

    if (!validate()) {
      setSubmissionError("Please fix the highlighted fields.");
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    const payload = buildQuestPayload(form, requirementsByCategory);
    const attachment = needsFile(form.category) ? file : undefined;
    try {
      validateQuest(payload, Boolean(attachment));
      if (attachment && printFileProblem(attachment)) throw new Error(printFileProblem(attachment));
    } catch (error) { setSubmissionError(error instanceof Error ? error.message : "Check your quest details."); return; }
    if (!review) { setReview(true); return; }
    if (posting.current) return;
    posting.current = true;
    setSubmitting(true);
    try {
      const questId = await createQuest(payload, attachment);
      setSuccess(true);
      clearDraft();
      saveLastPlaces(user.uid, form.pickupLocation, form.meetupLocation);
      toast("Quest posted. Runners can see it now.");
      router.replace(`/quests/active?id=${encodeURIComponent(questId)}`);
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : "Unable to post your quest. Please try again.");
    } finally {
      posting.current = false;
      setSubmitting(false);
    }
  }

  const showSkeleton = useMinimumLoading(authLoading || requestsLoading) && !requestsError;
  if (showSkeleton) return <PostQuestSkeleton />;
  if (requestsError) return <ErrorCard message={`${requestsError} Posting is unavailable until your existing quests can be checked.`} />;
  if (activeQuest) {
    return (
      <div className="page-container py-10">
        <div className="card-surface mx-auto max-w-lg space-y-4 p-6 sm:p-8">
          <p className="text-2xs font-bold uppercase tracking-[0.14em] text-muted">One quest at a time</p>
          <h1 className="font-display text-h2 font-bold text-maroon">You already have an active quest</h1>
          <p className="font-semibold text-dark">{activeQuest.title}</p>
          <p className="text-sm text-muted">Complete or cancel your current quest before posting another. Unaccepted quests expire after 30 minutes.</p>
          <Link className="btn-primary" href={`/quests/active?id=${encodeURIComponent(activeQuest.id)}`}>Manage my quest</Link>
        </div>
      </div>
    );
  }
  if (!user) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6">
        <div className="card-surface max-w-md p-8 text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-maroon" aria-hidden />
          <h2 className="mb-2 font-display text-h3 font-bold text-dark">Access restricted</h2>
          <p className="mb-6 text-sm text-muted">You must be logged in with your verified CIT-U account to create a quest.</p>
          <Link href="/login" className="btn-primary w-full justify-center">Log in now</Link>
        </div>
      </div>
    );
  }

  const problems = showProblems ? fieldProblems(form, requirements, file) : {};
  const previewTime = formatMeetupTime(form) || "Agree in Messenger";
  const attachedFile = needsFile(form.category) ? file : undefined;
  const purchaseLimit = funding === "no_purchase" ? "0" : purchaseLimitFromItemBudget(form.category, funding) ? requirements.budget || "" : form.purchaseBudget;

  return (
    <div className="min-h-full bg-transparent">
      <dialog ref={dialog} onCancel={(event) => { if (submitting) event.preventDefault(); else setReview(false); }} aria-labelledby="review-title" className="m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-card border border-dark/15 bg-white p-0 text-dark shadow-pin backdrop:bg-dark/60">
        <ReviewQuestDialogBody
          title={form.title}
          category={form.category}
          description={form.description}
          reward={form.reward}
          pickup={form.pickupLocation}
          meetup={form.meetupLocation}
          time={previewTime}
          details={(CATEGORY_FIELDS[form.category] || []).map((field) => ({ label: field.label, value: requirements[field.key] }))}
          fileLabel={attachedFile ? `${attachedFile.name} · ${(attachedFile.size / 1024).toFixed(1)} KB` : undefined}
          funding={{ method: funding === "abono" ? "Runner advances payment" : funding === "prepaid" ? "Requester pays vendor directly" : "No purchase needed", budget: purchaseLimit || "0" }}
          vendorInstructions={needsVendorInstructions(funding) ? form.vendorInstructions : undefined}
          error={submissionError}
          submitting={submitting}
          onBack={() => setReview(false)}
          onConfirm={() => void handleSubmit()}
        />
      </dialog>
      <div className="page-container py-6 sm:py-10 lg:py-12">
        <PageHeader eyebrow="Post a quest" title="Post a New Quest" description="Describe your task and reward. Runners on campus can accept it for the next 30 minutes." />

        <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-12 lg:gap-8">
          <ScrollReveal className="lg:col-span-8">
            <form onSubmit={handleSubmit} noValidate className={`card-surface p-5 sm:p-8 ${shake ? "animate-form-shake" : ""}`}>
              <div className="mb-6 space-y-3">
                {draftRestored && (
                  <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-gold/40 bg-parchment/60 px-4 py-2 text-sm text-dark">
                    <span>Draft restored from your last visit.{form.category === "Printing" && " Re-attach your file."}</span>
                    <button type="button" onClick={discardDraft} className="min-h-11 px-2 font-semibold text-maroon underline underline-offset-2">Discard</button>
                  </div>
                )}
                {submissionError && !review && <div ref={errorSummary} tabIndex={-1}><FormNotice>{submissionError}</FormNotice></div>}
                <p className="text-sm text-muted"><span aria-hidden="true" className="font-bold text-maroon">*</span> Required. Anything optional can be agreed in Messenger after a runner accepts.</p>
              </div>
              <FormProgress complete={sectionsComplete} />

              <DetailsStep form={form} update={update} errors={errors} showDescription={shown >= 1} />
              <Reveal show={shown >= 2}><RewardStep form={form} update={update} errors={errors} /></Reveal>
              <Reveal show={shown >= 3}><TaskStep form={form} requirements={requirements} setRequirement={setRequirement} problems={problems} file={file} setFile={setFile} /></Reveal>
              <Reveal show={shown >= 4}><FundingStep form={form} update={update} funding={funding} requirements={requirements} problems={problems} /></Reveal>
              <Reveal show={shown >= 5}><LocationStep form={form} update={update} errors={errors} /></Reveal>
              <Reveal show={shown >= 6}><ScheduleStep form={form} update={update} /></Reveal>
              <Reveal show={shown >= 7}><PaymentStep /></Reveal>

              <div className="mt-8 lg:hidden">
                <Button type="submit" disabled={submitting || shown < 7} className="h-12 w-full">
                  {submitting ? "Posting…" : "Review quest"}
                </Button>
              </div>
            </form>
          </ScrollReveal>

          <ScrollReveal delayMs={100} variant="scale" className="lg:col-span-4">
            <PostQuestSummary form={form} time={previewTime} canReview={shown >= 7} submitting={submitting} onReview={() => void handleSubmit()} />
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
