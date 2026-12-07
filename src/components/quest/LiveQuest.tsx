"use client";

import { releaseQuestMorph } from "@/lib/quest-morph";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuest, useQuestClock } from "@/hooks/useQuests";
import { getQuestExpirationMillis } from "@/lib/db/quests";
import { questRequest } from "@/lib/quests/client";
import { questNextStep } from "@/lib/quests/progress";
import { canCancelUnstarted, type WorkflowQuest } from "@/lib/quests/policy";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { QuestMorph } from "@/components/ui/QuestMorph";
import { CATEGORY_FIELDS } from "@/lib/quests/requirements";
import { QuestRecovery } from "./QuestRecovery";
import { PrintingFile } from "./PrintingFile";
import { SafetyActions } from "./SafetyActions";
import dynamic from "next/dynamic";
// Map and QR code are heavy and only needed on active quests: load them on demand.
const RunnerMap = dynamic(() => import("./RunnerMap").then((m) => m.RunnerMap), { ssr: false, loading: () => <div className="h-64 animate-pulse rounded-xl bg-surface-2" /> });
const HandoverQr = dynamic(() => import("./HandoverQr").then((m) => m.HandoverQr), { ssr: false, loading: () => <div className="skeleton skeleton-gold h-40 rounded-control" /> });
import { QuestDetailSkeleton } from "@/components/skeletons/PageSkeletons";
import { useMinimumLoading } from "@/hooks/useMinimumLoading";
import { useIdStatus } from "@/hooks/useIdStatus";
import { ErrorCard } from "@/components/ui/ErrorCard";
import { idLockedMessage } from "@/lib/auth/id-check";
import { Money } from "@/components/ui/Money";
import { QuestStatusStepper } from "@/components/quest/QuestStatusStepper";
import { KeyValueGrid } from "@/components/quest/KeyValueGrid";
import { questStep } from "@/lib/quests/stepper";
import { useConfirm, useToast } from "@/components/providers/FeedbackProvider";
import { LabelTape } from "@/components/ui/LabelTape";
import { useLocationShare } from "./LocationShare";

export function LiveQuest({ id, participantsOnly = false }: { id: string; participantsOnly?: boolean }) {
  useEffect(() => { releaseQuestMorph(); }, []);
  const { user, quest, loading: dataLoading, error } = useQuest(id);
  const loading = useMinimumLoading(dataLoading) && !error;
  const now = useQuestClock();
  const router = useRouter();
  const idStatus = useIdStatus();
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState("");
  const confirm = useConfirm();
  const toast = useToast();
  const prevStatusRef = useRef<string | undefined>(undefined);
  const share = useLocationShare();

  const questId = quest?.id;
  const questRequesterId = quest?.requesterId;
  const questRunnerId = quest?.questRunnerId;
  const questStatus = quest?.status;
  const userId = user?.uid;

  useEffect(() => {
    if (!questStatus || !questId) return;
    const prev = prevStatusRef.current;
    prevStatusRef.current = questStatus;

    // Both sides are asked to rate right after the handover completes.
    if (userId && (questRequesterId === userId || questRunnerId === userId) && prev && prev !== "completed" && questStatus === "completed") {
      router.replace(`/requests/rate?id=${encodeURIComponent(questId)}`);
    }
  }, [questId, questRequesterId, questRunnerId, questStatus, router, userId]);

  if (loading) return <QuestDetailSkeleton morphId={id} />;
  if (error || !quest || !user) return <ErrorCard message={error || "Quest not found or you are signed out."} backHref="/requests" backLabel="Back to My Quests" />;
  const requester = user.uid === quest.requesterId;
  const runner = user.uid === quest.questRunnerId;
  if (participantsOnly && !requester && !runner) return <ErrorCard message="Only this quest’s participants can open its active workspace." backHref="/quests" backLabel="Find Quests" />;
  const remaining = Math.max(0, (getQuestExpirationMillis(quest) ?? 0) - now);
  const expired = quest.status === "available" && remaining === 0;
  const status = expired ? "expired" : quest.status;
  async function act(action: string) {
    if (pending) return;
    const confirmations: Record<string, { title: string; message: string; confirmLabel: string }> = {
      "request-cancellation": { title: "Ask to cancel?", confirmLabel: "Ask to cancel", message: "The other person must agree. Discuss any work already done or money spent in chat first." },
      "approve-cancellation": { title: "Agree to cancel?", confirmLabel: "Agree to cancel", message: "Make sure you have settled any work or money spent. This does not issue a refund and will make chat read-only." },
      "cancel-unstarted": { title: "Cancel this quest?", confirmLabel: "Cancel quest", message: "The runner accepted but hasn't started for 15 minutes. You can post it again afterwards." },
    };
    const question = confirmations[action];
    if (question && !(await confirm({ ...question, tone: "danger", cancelLabel: "Keep quest" }))) return;
    if (action === "cancel-unstarted") action = "cancel";
    if (action === "accept" && quest?.fundingMethod === "abono" && !(await confirm({ title: "Accept with abono?", confirmLabel: "Accept quest", message: `This quest requires you to advance up to ₱${quest.purchaseBudget}. The requester owes the approved actual cost plus ₱${quest.reward} reward at handover. The requester can also see your live location while you run it.` }))) return;
    if (action === "accept" && quest?.fundingMethod !== "abono" && !(await confirm({ title: "Accept this quest?", confirmLabel: "Accept quest", message: "While you run it, the requester can see your live location on the map. It stops when the quest ends." }))) return;
    setPending(true); setActionError("");
    try {
      await questRequest(`/${encodeURIComponent(id)}`, { action, ...(action === "accept" && quest?.fundingMethod === "abono" ? { acceptAdvance: true } : {}) });
      const done: Record<string, string> = { accept: "Quest accepted. Message the requester to arrange the meet-up.", start: "Quest started.", "request-completion": "Marked ready for handover.", "request-cancellation": "Cancellation requested.", "withdraw-cancellation": "Cancellation request withdrawn.", "approve-cancellation": "Quest cancelled.", "decline-cancellation": "Quest kept.", cancel: "Quest cancelled." };
      if (done[action]) toast(done[action]);
      if (action === "accept") share.start(id);
      if (action === "accept") router.replace(`/quests/active?id=${encodeURIComponent(id)}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update quest.";
      setActionError(message);
      toast(message, "error");
    }
    finally { setPending(false); }
  }
  // Say up front when the ID check blocks accepting, instead of after a failed tap.
  const acceptLocked = !requester && status === "available" && idStatus.status !== "loading" && !idStatus.approved;
  // The one action that moves this quest forward. On phones it sits in a bar above the tab bar.
  const locationReady = share.questId === id && share.fixed;
  const startBlocked = runner && status === "accepted" && !locationReady;
  const primary =
    !requester && status === "available" && !acceptLocked ? { action: "accept", label: "Accept Quest" }
    : !quest.cancellationRequestedBy && !quest.issueRequestedBy && runner && status === "accepted" ? { action: "start", label: "Start Quest" }
    : !quest.cancellationRequestedBy && runner && status === "in_progress" && !quest.completionRequestedAt && (quest.workflowVersion !== 2 || Boolean(quest.committedAt)) ? { action: "request-completion", label: "Ready for Handover" }
    : null;
  return <div className={`page-container py-8 max-w-4xl ${primary ? "pb-28 md:pb-8" : ""}`}>
    {primary && <div className="fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-40 px-4 md:hidden"><Button className="min-h-12 w-full" disabled={pending || (primary.action === "start" && startBlocked)} onClick={() => act(primary.action)}>{primary.label}</Button></div>}
    <Link href="/requests" onClick={(event) => { if (window.history.length > 1) { event.preventDefault(); router.back(); } }} className="inline-flex min-h-11 items-center text-maroon-ink underline">Back</Link>
    <QuestMorph id={id}>
    <Card className="mt-5 p-6 sm:p-8 space-y-5">
      <div className="flex flex-wrap justify-between gap-3"><LabelTape tone="gold" tilt={-1.5}>{quest.category}</LabelTape><span className="font-semibold capitalize">{status.replaceAll("_", " ")}</span></div>
      <h1 className="font-display text-h2 font-bold text-maroon-ink">{quest.title}</h1>
      <QuestStatusStepper state={questStep({ ...quest, status }, expired)} />
      <section aria-label="Your role and next step" className={`rounded-control border-[1.5px] border-edge p-4 sm:p-5 shadow-pin-sm ${requester ? "bg-maroon text-paper" : runner ? "bg-gold text-ink" : "bg-card text-dark"}`}>
        <p className={`font-mono text-2xs font-medium uppercase tracking-[0.12em] ${requester ? "text-vellum" : runner ? "text-ink/70" : "text-muted"}`}>{requester ? "You posted this quest" : runner ? "You're running this quest" : "Open to any runner"}</p>
        <p className={`mt-1 font-display text-lg font-bold leading-snug sm:text-xl ${requester ? "!text-paper" : runner ? "!text-ink" : "!text-dark"}`}>{questNextStep({ ...quest, status }, requester)}</p>
      </section>
      <p className="whitespace-pre-wrap break-words">{quest.description}</p>
      {quest.requirements && <section aria-label="Task requirements" className="rounded-control border border-line p-4"><h2 className="font-display text-h3 font-bold mb-3">Task requirements</h2><dl className="grid sm:grid-cols-2 gap-3">{(CATEGORY_FIELDS[quest.category] || []).map((field) => <div key={field.key}><dt className="font-semibold">{field.label}</dt><dd className="break-words">{quest.requirements?.[field.key]}</dd></div>)}</dl></section>}
      <PrintingFile quest={quest} canOpen={requester || runner} />
      <p className="text-2xl font-bold"><Money amount={quest.reward} /> <span className="text-sm font-normal">Runner reward — separate from purchase cost</span></p>
      <QuestRecovery quest={quest} uid={user.uid} now={now} />
      <KeyValueGrid items={[
        { label: "Requester", value: <>{quest.requesterName || "Requester"}{requester && " (you)"}</> },
        { label: "Runner", value: <>{quest.runnerName || "Waiting for a runner"}{runner && " (you)"}</> },
        { label: "Pickup location", value: quest.location },
        { label: "Meet-up point", value: quest.meetUpPoint },
        { label: "Preferred time", value: quest.preferredTime || "Not set — agree it in Messenger" },
        ...(quest.status === "available" ? [{ label: "Time to accept", mono: true, value: expired ? "Expired" : `${Math.floor(remaining / 60000)}:${String(Math.floor(remaining / 1000) % 60).padStart(2, "0")}` }] : []),
      ]} />
      {["available", "accepted", "in_progress"].includes(status) && <RunnerMap quest={quest} uid={user.uid} now={now} />}
      {quest.completionRequestedAt && quest.status === "in_progress" ? <p className="rounded-control border border-gold/40 bg-parchment/50 p-4">The runner has marked the work ready. At meet-up, the requester shows the handover QR code and the runner scans it after payment to complete the quest.</p> : null}
      {requester && quest.status === "available" && !expired && <p>Waiting for a runner. You can post again after this quest is cancelled, expires, or is completed.</p>}
      {quest.cancellationRequestedBy && (requester || runner) && ["accepted", "in_progress"].includes(status) && <section aria-label="Cancellation request" className="rounded-control border border-gold/40 bg-parchment/50 p-4 space-y-3">
        <p>{quest.cancellationRequestedBy === user.uid ? "You asked to cancel. Waiting for the other person to respond." : "The other person has asked to cancel this quest."} Discuss any costs or work already done in chat before agreeing. Quest progress is paused until this request is resolved.</p>
        {quest.cancellationRequestedBy === user.uid
          ? <Button variant="outline" disabled={pending} onClick={() => act("withdraw-cancellation")}>Withdraw Request</Button>
          : <div className="flex flex-wrap gap-3"><Button disabled={pending} onClick={() => act("approve-cancellation")}>Agree to Cancel</Button><Button variant="outline" disabled={pending} onClick={() => act("decline-cancellation")}>Keep Quest</Button></div>}
      </section>}
      {(requester || runner) && ["accepted", "in_progress"].includes(status) && quest.workflowVersion !== 2 && !quest.cancellationRequestedBy && <Button variant="outline" disabled={pending} onClick={() => act("request-cancellation")}>Request Cancellation</Button>}
      {status === "in_progress" && Boolean(quest.completionRequestedAt) && !quest.cancellationRequestedBy && !quest.issueRequestedBy && (
        <HandoverQr
          questId={id}
          user={user}
          isRequester={requester}
          isRunner={runner}
          disabled={pending}
        />
      )}
      {acceptLocked && idStatus.status !== "loading" && <p role="status" className="rounded-control border border-gold/40 bg-parchment/50 p-4 text-sm">{idLockedMessage(idStatus.status, "accept")} <Link className="font-semibold text-maroon-ink underline" href="/profile/verification">Open Verification</Link></p>}
      {actionError && <p role="alert" className="text-danger">{actionError}</p>}
      <div className="flex flex-wrap gap-3">
        {primary && <span className="hidden md:contents"><Button disabled={pending || (primary.action === "start" && startBlocked)} onClick={() => act(primary.action)}>{primary.label}</Button></span>}
        {primary?.action === "start" && startBlocked && <p role="status" className="basis-full text-sm font-semibold text-gold-ink">Turn your location on to start. The requester needs to see where you are. Look for &ldquo;Your location is off&rdquo; in the map below.</p>}
        {requester && status === "available" && <Button variant="outline" disabled={pending} onClick={() => act("cancel")}>Cancel Quest</Button>}
        {canCancelUnstarted(quest as WorkflowQuest, user.uid, now) && !quest.cancellationRequestedBy && <Button variant="outline" disabled={pending} onClick={() => act("cancel-unstarted")}>Runner hasn&apos;t started: Cancel Quest</Button>}
        {(requester || runner) && status === "completed" && <Link className="btn-primary" href={`/requests/rate?id=${encodeURIComponent(id)}`}>Rate {requester ? "Runner" : "Requester"}</Link>}
        {(requester || runner) && ["accepted", "in_progress", "settlement", "completed", "cancelled"].includes(status) && <Link className="btn-outline" href={`/messenger?id=${encodeURIComponent(id)}`}>{["completed", "cancelled"].includes(status) ? "View Conversation" : "Open Messenger"}</Link>}
      </div>
      {pending && <p role="status">Updating quest…</p>}
      <SafetyActions quest={quest} uid={user.uid} />
    </Card>
    </QuestMorph>
  </div>;
}