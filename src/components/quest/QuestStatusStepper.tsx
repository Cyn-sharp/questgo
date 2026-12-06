import { Check, X } from "lucide-react";
import { QUEST_STEPS, type QuestStepState } from "@/lib/quests/stepper";

// Molecule: the quest's path as five stamped steps on a ruled line. Done steps
// are inked maroon, the current one is outlined in gold, later ones are blank.
export function QuestStatusStepper({ state }: { state: QuestStepState }) {
  const { current, halted } = state;
  return (
    <div>
      <ol aria-label="Quest progress" className="grid grid-cols-5 gap-1">
        {QUEST_STEPS.map((label, index) => {
          const done = index < current || (index === current && current === QUEST_STEPS.length - 1 && !halted);
          const here = index === current && !done;
          const stopped = here && Boolean(halted);
          return (
            <li key={label} aria-current={here ? "step" : undefined} className="relative flex flex-col items-center text-center">
              {index > 0 && (
                <span aria-hidden className={`absolute right-1/2 top-[13px] h-0.5 w-full ${index <= current ? "bg-maroon" : "border-t-2 border-dashed border-line bg-transparent"}`} />
              )}
              <span
                className={`relative z-[1] flex h-7 w-7 items-center justify-center rounded-full border-2 font-mono text-xs font-bold ${
                  stopped ? "border-danger bg-danger-bg text-danger"
                    : done ? "border-maroon bg-maroon text-white"
                      : here ? "border-gold bg-parchment text-gold-ink shadow-pin-sm"
                        : "border-line bg-white text-muted"
                }`}
              >
                {stopped ? <X aria-hidden className="h-3.5 w-3.5" /> : done ? <Check aria-hidden className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className={`mt-1.5 text-2xs leading-tight sm:text-xs ${here || done ? "font-semibold text-dark" : "text-muted"}`}>
                {label}
                <span className="sr-only">{stopped ? `, ${halted}` : done ? ", done" : here ? ", current step" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
      {halted && <p className="mt-2 text-center text-xs font-semibold text-danger">{halted} at “{QUEST_STEPS[current]}”</p>}
    </div>
  );
}
