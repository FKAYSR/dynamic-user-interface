// Tider i millisekunder til åbneanimationens synkroniserede faser.
export const NOTE_TRANSITION_TIMINGS = {
  peel: 187.5,
  center: 156.25,
  reverse: 187.5,
  fade: 130,
  expand: 203.125,
};

// Kortets position gemmes ved åbning, så lukningen kan finde tilbage til det.
let pendingTransition = null;
let pendingNoteAction = null;

export function announceDeletedNote(noteId) {
  announceNoteAction(noteId, "delete");
}

export function announceArchivedNote(noteId) {
  announceNoteAction(noteId, "archive");
}

function announceNoteAction(noteId, action) {
  pendingNoteAction = { noteId, action };
  window.dispatchEvent(new Event("note-action"));
}

export function takePendingNoteAction() {
  const noteAction = pendingNoteAction;
  pendingNoteAction = null;
  return noteAction;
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
