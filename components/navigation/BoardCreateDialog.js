"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import noteColors from "@/components/note/noteColors";
import { iconPath } from "@/lib/iconPath";
import styles from "./BoardCreateDialog.module.css";

function keepTabFocusInside(event, container) {
  if (event.key !== "Tab" || !container) return;

  const controls = container.querySelectorAll(
    'a[href], button:not(:disabled), input:not(:disabled)',
  );
  const firstControl = controls[0];
  const lastControl = controls[controls.length - 1];

  if (event.shiftKey && document.activeElement === firstControl) {
    event.preventDefault();
    lastControl?.focus();
  } else if (!event.shiftKey && document.activeElement === lastControl) {
    event.preventDefault();
    firstControl?.focus();
  }
}

export default function BoardCreateDialog({
  open,
  onClose,
  onCreated,
  onComplete,
  triggerRef,
}) {
  const dialogId = useId().replace(/:/g, "-");
  const boardDialogRef = useRef(null);
  const boardNameFieldRef = useRef(null);
  const colorPickerButtonRef = useRef(null);
  const colorPanelRef = useRef(null);
  const wasOpen = useRef(false);
  const wasColorPanelOpen = useRef(false);
  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] = useState(
    noteColors.find((color) => color.id === "peach") ?? noteColors[0],
  );
  const [colorPanelOpen, setColorPanelOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) triggerRef?.current?.focus();
      wasOpen.current = false;
      wasColorPanelOpen.current = false;
      return;
    }

    wasOpen.current = true;
    if (colorPanelOpen) {
      colorPanelRef.current?.querySelector("button")?.focus();
      wasColorPanelOpen.current = true;
    } else if (wasColorPanelOpen.current) {
      colorPickerButtonRef.current?.focus();
      wasColorPanelOpen.current = false;
    } else if (boardDialogRef.current) {
      boardNameFieldRef.current?.focus();
    }
  }, [open, colorPanelOpen, triggerRef]);

  function handleDialogKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      if (colorPanelOpen) setColorPanelOpen(false);
      else onClose();
      return;
    }

    if (event.key === "Tab") event.stopPropagation();
    const container = colorPanelOpen
      ? colorPanelRef.current
      : boardDialogRef.current;
    keepTabFocusInside(event, container);
  }

  async function createBoard(event) {
    event.preventDefault();
    const boardName = name.trim();
    if (!boardName) {
      setError("Skriv et navn til tavlen.");
      boardNameFieldRef.current?.focus();
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: boardName, color: selectedColor.id }),
      });

      if (!response.ok) {
        throw new Error("Tavlen kunne ikke oprettes.");
      }

      const { board } = await response.json();
      if (!board) {
        throw new Error("Serveren returnerede ikke den nye tavle.");
      }

      const complete = await onCreated?.(board);
      setName("");
      setColorPanelOpen(false);
      onClose();
      if (complete) onComplete?.();
    } catch (requestError) {
      console.error("Tavlen kunne ikke oprettes:", requestError);
      setError("Tavlen kunne ikke oprettes. Kontrollér forbindelsen, og prøv igen.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <>
      <div
        className={styles.modalLayer}
        role="presentation"
        inert={colorPanelOpen || undefined}
      >
        <button
          className={styles.modalBackdrop}
          type="button"
          aria-label="Luk oprettelsesvindue"
          onClick={onClose}
        />
        <form
          className={styles.modal}
          ref={boardDialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${dialogId}-title`}
          aria-busy={saving}
          onKeyDown={handleDialogKeyDown}
          onSubmit={createBoard}
        >
          <h2 id={`${dialogId}-title`}>Opret ny Tavle</h2>

          <label className={styles.nameField}>
            <span>Tavle titel</span>
            <small id={`${dialogId}-description`}>
              Noter oprettet inde for en tavle vil automatisk få titlen som
              kategori
            </small>
            <input
              ref={boardNameFieldRef}
              name="name"
              type="text"
              placeholder="Tavletitel"
              value={name}
              aria-invalid={error ? true : undefined}
              aria-describedby={error
                ? `${dialogId}-description ${dialogId}-error`
                : `${dialogId}-description`}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <div className={styles.colorChoice}>
            <div>
              <strong>Farve</strong>
              <span>Farvetemaet for tavlen</span>
            </div>
            <button
              className={styles.colorPicker}
              type="button"
              aria-label={`Vælg tavlefarve, ${selectedColor.name}`}
              aria-expanded={colorPanelOpen}
              aria-controls={`${dialogId}-color-panel`}
              aria-haspopup="dialog"
              ref={colorPickerButtonRef}
              onClick={() => setColorPanelOpen(true)}
            >
              <span
                className={styles.colorCircle}
                style={{ backgroundColor: selectedColor.value }}
              />
              <small>{selectedColor.name}</small>
            </button>
          </div>

          {error && (
            <p id={`${dialogId}-error`} className={styles.formError} role="alert">
              {error}
            </p>
          )}

          <div className={styles.modalActions}>
            <button
              className={styles.cancelButton}
              type="button"
              onClick={onClose}
            >
              Annuller
            </button>
            <button
              className={styles.createButtonPrimary}
              type="submit"
              disabled={saving}
            >
              {saving ? "Gemmer..." : "Gem"}
            </button>
          </div>
        </form>
      </div>

      {colorPanelOpen && (
        <>
          <button
            className={styles.colorBackdrop}
            type="button"
            aria-label="Luk farvevalg"
            onClick={() => setColorPanelOpen(false)}
          />
          <section
            id={`${dialogId}-color-panel`}
            className={styles.colorPanel}
            ref={colorPanelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${dialogId}-color-title`}
            onKeyDown={handleDialogKeyDown}
          >
            <h2 id={`${dialogId}-color-title`}>Vælg tavlefarve</h2>
            <div className={styles.colorOptions}>
              {noteColors.map((color) => (
                <button
                  type="button"
                  key={color.id}
                  aria-label={color.name}
                  aria-pressed={selectedColor.id === color.id}
                  className={styles.colorOption}
                  style={{ backgroundColor: color.value }}
                  onClick={() => {
                    setSelectedColor(color);
                    setColorPanelOpen(false);
                    colorPickerButtonRef.current?.focus();
                  }}
                >
                  {selectedColor.id === color.id && (
                    <span aria-hidden="true">✓</span>
                  )}
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
