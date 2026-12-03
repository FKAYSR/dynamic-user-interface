"use client";

import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import styles from "./NoteCard.module.css";
import noteColors from "./noteColors";
import { getNoteText } from "./noteContent";

export default function NoteCard({ note, interactive = true }) {
  // Displays the note preview as an article or makes the whole card a link.
  const title = getNoteText(note.title);
  const content = getNoteText(note.content);
  const CardElement = interactive ? Link : "article";
  const preview = content.slice(0, 100).trim();
  const labels = note.labels ?? [];
  const labelsDescription = labels.length
    ? `, etiketter: ${labels.map((label) => label.name).join(", ")}`
    : "";
  const cardLabel = title
    ? `Åbn note: ${title}${labelsDescription}`
    : preview
      ? `Åbn note: ${preview}${content.length > preview.length ? "…" : ""}${labelsDescription}`
      : `Åbn note uden titel eller indhold${labelsDescription}`;
  const activeColor =
    noteColors.find((color) => color.id === note.color)
    ?? noteColors.find((color) => color.value === note.color)
    ?? noteColors[0];
  const href = `/note/${note.id}`;

  const card = (
    <CardElement
      {...(interactive ? { href } : {})}
      className={styles.card}
      style={{ backgroundColor: activeColor.value }}
      aria-label={interactive ? cardLabel : undefined}
    >
      {labels.length > 0 && (
        <div className={styles.labelsBox} role="list" aria-label="Etiketter">
          {labels.map((label) => (
            <span className={styles.labelPill} key={label.id} role="listitem">
              {label.name}
            </span>
          ))}
        </div>
      )}

      <div className={styles.body}>
        {note.imageUrl && (
          <div className={styles.image}>
            <Image
              src={note.imageUrl}
              alt={note.imageAlt ?? title ?? "Billede i note"}
              fill
              sizes="(max-width: 768px) 194px, 216px"
              unoptimized
              className={styles.imageContent}
            />
          </div>
        )}

        <div className={styles.heading}>
          {title && <h2 className={styles.title}>{title}</h2>}
        </div>

        {content && <p className={styles.content}>{content}</p>}
      </div>
    </CardElement>
  );

  return interactive ? (
    <ViewTransition
      name={`note-${note.id}`}
      share="note-morph"
      default="none"
    >
      {card}
    </ViewTransition>
  ) : card;
}
