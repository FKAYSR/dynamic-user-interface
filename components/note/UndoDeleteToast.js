"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./UndoDeleteToast.module.css";
import { takePendingNoteAction } from "./noteTransition";

const DISMISS_DELAY = 8000;
const FADE_DURATION = 180;

export default function UndoDeleteToast({ actionColor }) {
  const router = useRouter();
  const [deletion, setDeletion] = useState(null);
  const [isClosing, setIsClosing] = useState(false);
  const [isUndoing, setIsUndoing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const deletionRef = useRef(null);
  const closingRef = useRef(false);
  const dismissTimeout = useRef(null);
  const fadeTimeout = useRef(null);

  useEffect(() => {
    function clearTimeouts() {
      if (dismissTimeout.current !== null) {
        window.clearTimeout(dismissTimeout.current);
        dismissTimeout.current = null;
      }
      if (fadeTimeout.current !== null) {
        window.clearTimeout(fadeTimeout.current);
        fadeTimeout.current = null;
      }
    }

    function dismiss() {
      if (!deletionRef.current || closingRef.current) return;
      if (dismissTimeout.current !== null) {
        window.clearTimeout(dismissTimeout.current);
        dismissTimeout.current = null;
      }
      closingRef.current = true;
      setIsClosing(true);
      fadeTimeout.current = window.setTimeout(() => {
        deletionRef.current = null;
        closingRef.current = false;
        setDeletion(null);
        setIsClosing(false);
        fadeTimeout.current = null;
      }, FADE_DURATION);
    }

    function showPendingAction() {
      const pending = takePendingNoteAction();
      if (!pending) return;

      clearTimeouts();
      deletionRef.current = pending;
      closingRef.current = false;
      setDeletion(pending);
      setIsClosing(false);
      setErrorMessage("");
      dismissTimeout.current = window.setTimeout(dismiss, DISMISS_DELAY);
    }

    function dismissOnScrollIntent(event) {
      if (event.type === "keydown") {
        const scrollKeys = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "];
        const target = event.target;
        const isInteractive = target instanceof Element
          && target.closest("button, a, input, textarea, select, [contenteditable='true']");
        if (!scrollKeys.includes(event.key) || isInteractive) return;
      }

      dismiss();
    }

    window.addEventListener("note-action", showPendingAction);
    window.addEventListener("wheel", dismissOnScrollIntent, { passive: true });
    window.addEventListener("touchmove", dismissOnScrollIntent, { passive: true });
    window.addEventListener("keydown", dismissOnScrollIntent);
    showPendingAction();

    return () => {
      window.removeEventListener("note-action", showPendingAction);
      window.removeEventListener("wheel", dismissOnScrollIntent);
      window.removeEventListener("touchmove", dismissOnScrollIntent);
      window.removeEventListener("keydown", dismissOnScrollIntent);
      clearTimeouts();
    };
  }, []);

  async function undoDelete() {
    const noteId = deletionRef.current?.noteId;
    if (!noteId || isUndoing) return;

    setIsUndoing(true);
    setErrorMessage("");
    try {
      const response = await fetch(`/api/notes/${noteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: deletionRef.current.action === "archive" ? "unarchive" : "restore",
        }),
      });

      if (!response.ok) {
        throw new Error("Kunne ikke gendanne noten.");
      }

      if (dismissTimeout.current !== null) {
        window.clearTimeout(dismissTimeout.current);
        dismissTimeout.current = null;
      }
      if (fadeTimeout.current !== null) {
        window.clearTimeout(fadeTimeout.current);
        fadeTimeout.current = null;
      }
      deletionRef.current = null;
      closingRef.current = false;
      setDeletion(null);
      setIsClosing(false);
      router.refresh();
    } catch {
      if (deletionRef.current?.noteId === noteId) {
        setErrorMessage("Kunne ikke fortryde. Prøv igen.");
      }
    } finally {
      setIsUndoing(false);
    }
  }

  if (!deletion) return null;

  return (
    <button
      className={`${styles.toast} ${isClosing ? styles.closing : ""}`}
      aria-live="polite"
      aria-atomic="true"
      type="button"
      style={{ "--undo-color": actionColor }}
      onClick={undoDelete}
      disabled={isUndoing}
    >
      <span className={styles.message}>
        {errorMessage || (
          deletion.action === "archive"
            ? "Noten er arkiveret"
            : "Noten er flyttet til papirkurven"
        )}
      </span>
      <span className={styles.undoButton}>
        {isUndoing ? "Fortryder..." : "Fortryd"}
      </span>
    </button>
  );
}
