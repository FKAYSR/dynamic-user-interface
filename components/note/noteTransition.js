// Tider i millisekunder; samme værdier holder åbning og omvendt lukning synkroniseret.
export const NOTE_TRANSITION_TIMINGS = {
  peel: 187.5,
  center: 156.25,
  reverse: 187.5,
  fade: 130,
  expand: 203.125,
};

// Kortets position gemmes ved åbning, så lukningen kan finde tilbage til det.
let pendingTransition = null;
let pendingDeletedNote = null;

export function announceDeletedNote(noteId) {
  pendingDeletedNote = { noteId };
  window.dispatchEvent(new Event("note-deleted"));
}

export function takePendingDeletedNote() {
  const deletedNote = pendingDeletedNote;
  pendingDeletedNote = null;
  return deletedNote;
}

export function rememberNoteTransition(transition) {
  pendingTransition = transition;
}

// Snapshot bruges kun én gang og kun, hvis det hører til noten, der lukkes.
export function takeNoteTransition(noteId) {
  if (pendingTransition?.noteId !== noteId) return null;

  const transition = pendingTransition;
  pendingTransition = null;
  return transition;
}
