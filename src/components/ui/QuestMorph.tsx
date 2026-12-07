import { ViewTransition } from "react";

// Atom: names a quest's card so it morphs into the quest page and back. The card on
// a list and the card on the detail page share the name `quest-<id>`; React and the
// browser animate between their positions. Does nothing without View Transitions
// support, under reduced motion (see globals.css), or on the first load of a page.
// Names must be unique per page, so use it once per quest id.
export function QuestMorph({ id, children }: { id: string; children: React.ReactElement }) {
  return (
    <ViewTransition name={`quest-${id}`} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
