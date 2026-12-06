"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BoardIcon } from "@/components/navigation/HomeSidePanel";
import sidePanelStyles from "@/components/navigation/HomeSidePanel.module.css";
import BoardCreateDialog from "@/components/navigation/BoardCreateDialog";
import { sortBoardsByLastAccessed } from "@/components/navigation/boardUtils";
import { iconPath } from "@/lib/iconPath";
import styles from "./ToolPanel.module.css";

export default function BoardPanel({ noteId, onClose }) {
  const [boards, setBoards] = useState([]);
  const [selectedBoardId, setSelectedBoardId] = useState(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [createBoardOpen, setCreateBoardOpen] = useState(false);
  const createBoardButtonRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function loadBoards() {
      if (!noteId) {
        setErrorMessage("Noten kunne ikke findes.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/notes/${noteId}/board`);
        if (!response.ok) throw new Error("Tavlerne kunne ikke hentes.");
        const data = await response.json();
        if (!active) return;
        setBoards(data.boards ?? []);
        setSelectedBoardId(data.selectedBoardId ?? null);
      } catch {
        if (active) setErrorMessage("Tavlerne kunne ikke hentes. Prøv igen.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBoards();
    return () => { active = false; };
  }, [noteId]);

  async function saveBoard(boardId, closeOnSuccess = true) {
    if (!noteId || saving) {
      if (!noteId) setErrorMessage("Noten kunne ikke findes.");
      return false;
    }

    setSaving(true);
    setErrorMessage("");

    try {
      const response = await fetch(`/api/notes/${noteId}/board`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ boardId }),
      });
      if (!response.ok) throw new Error("Tavlen kunne ikke gemmes.");

      setSelectedBoardId(boardId);
      if (closeOnSuccess) onClose?.();
      return true;
    } catch {
      setErrorMessage("Tavlen kunne ikke gemmes. Prøv igen.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleBoardCreated(board) {
    setBoards((current) => [
      board,
      ...current.filter((item) => item.id !== board.id),
    ]);
    return saveBoard(board.id, false);
  }

  const filteredBoards = sortBoardsByLastAccessed(boards).filter((board) =>
    board.name.toLocaleLowerCase("da-DK").includes(query.toLocaleLowerCase("da-DK")),
  );

  return (
    <>
      <section
        className={`${styles.panel} ${styles.labelPanel} ${styles.boardPanel}`}
        aria-label="Føj tavle til note"
        aria-busy={loading || saving}
      >
        <div className={styles.labelHeader}>
          <h2>Føj tavle til note</h2>
          <button
            className={styles.labelClose}
            type="button"
            aria-label="Luk"
            onClick={onClose}
          >
            <Image src={iconPath("cancel.svg")} alt="" width={24} height={24} />
          </button>
        </div>

        <div className={styles.labelSearch}>
          <span className={styles.labelSearchIcon} aria-hidden="true" />
          <input
            type="text"
            aria-label="Søg tavle"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Søg tavle"
          />
          {query && (
            <button
              className={styles.labelClear}
              type="button"
              aria-label="Ryd søgning"
              onClick={() => setQuery("")}
            >
              ×
            </button>
          )}
        </div>

        {errorMessage && (
          <p className={styles.labelError} role="alert">{errorMessage}</p>
        )}

        <div className={styles.labelList}>
          <button
            className={`${sidePanelStyles.createButton} ${styles.boardCreate}`}
            type="button"
            ref={createBoardButtonRef}
            onClick={() => setCreateBoardOpen(true)}
            disabled={saving}
          >
            <Image
              src={iconPath("plus.svg")}
              alt=""
              width={48}
              height={48}
              className={sidePanelStyles.createIcon}
            />
            <span>Opret en ny tavle</span>
          </button>
          {loading ? (
            <span className={styles.labelEmpty} role="status">Indlæser tavler...</span>
          ) : filteredBoards.length ? (
            filteredBoards.map((board) => {
              const selected = selectedBoardId === board.id;
              return (
                <button
                  className={styles.boardOption}
                  type="button"
                  key={board.id}
                  aria-pressed={selected}
                  disabled={saving}
                  onClick={() => saveBoard(selected ? null : board.id)}
                >
                  <BoardIcon color={board.color} />
                  <span>{board.name}</span>
                  <span className={`${styles.labelCheckbox} ${selected ? styles.labelChecked : ""}`}>
                    {selected && <Image src={iconPath("check.svg")} alt="" width={24} height={24} />}
                  </span>
                </button>
              );
            })
          ) : (
            <span className={styles.labelEmpty} role="status">
              {query.trim() ? "Ingen tavler matcher søgningen." : "Ingen tavler fundet."}
            </span>
          )}
        </div>
      </section>

      <BoardCreateDialog
        open={createBoardOpen}
        onClose={() => setCreateBoardOpen(false)}
        onCreated={handleBoardCreated}
        onComplete={onClose}
        triggerRef={createBoardButtonRef}
      />
    </>
  );
}
