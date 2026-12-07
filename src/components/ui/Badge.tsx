import { LabelTape } from "@/components/ui/LabelTape";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof LabelTape>, "tone"> & {
  tone?: "gold" | "maroon" | "muted";
};

// Atom: a small label, stuck on like a strip of label-maker tape.
export function Badge({ tone = "gold", ...props }: Props) {
  return <LabelTape tone={tone} {...props} />;
}
