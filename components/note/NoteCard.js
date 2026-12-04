"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { flushSync } from "react-dom";
import styles from "./NoteCard.module.css";
import noteColors from "./noteColors";
import { getNoteText } from "./noteContent";

export default function NoteCard({
  note,
  interactive = true,
  returnToHome = false,
}) {
  // Displays the note preview as an article or makes the whole card a link.
  const router = useRouter();
  const navigationTimer = useRef(null);
  const isNavigating = useRef(false);
  const [animationRun, setAnimationRun] = useState(null);
  const title = getNoteText(note.title);
  const content = getNoteText(note.content);
  const CardElement = interactive ? Link : "article";
  const preview = content.slice(0, 100).trim();
  const labels = note.labels ?? [];
  const visibleLabels = labels.slice(0, 3);
  const hiddenLabels = labels.slice(visibleLabels.length);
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

  useEffect(() => () => {
    if (navigationTimer.current !== null) {
      window.clearTimeout(navigationTimer.current);
    }
  }, []);

  function handleNavigate(event) {
    event.preventDefault();

    if (isNavigating.current) return;
    isNavigating.current = true;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) {
      router.push(href);
      isNavigating.current = false;
      return;
    }

    setAnimationRun(Date.now());
    navigationTimer.current = window.setTimeout(
      () => {
        navigationTimer.current = null;
        // Reset before routing so the card is flat when users return.
        flushSync(() => setAnimationRun(null));
        isNavigating.current = false;
        router.push(href);
      },
      450,
    );
  }

  return (
    <CardElement
      {...(interactive ? { href, onNavigate: handleNavigate } : {})}
      className={`${styles.card}${animationRun !== null ? ` ${styles.flapping}` : ""}`}
      style={{
        "--note-color": activeColor.value,
        // Unique URLs restart the frame animations in the external SVG masks.
        ...(animationRun !== null && {
          "--peel-mask-image": `url("/images/note-peel-mask.svg?run=${animationRun}")`,
          "--peel-flap-mask-image": `url("/images/note-peel-flap.svg?run=${animationRun}")`,
        }),
      }}
      aria-label={interactive ? cardLabel : undefined}
    >
      <div className={styles.paper} style={{ backgroundColor: activeColor.value }}>
        <div
          className={styles.labelsBox}
          role={labels.length > 0 ? "list" : undefined}
          aria-label={labels.length > 0 ? "Etiketter" : undefined}
        >
          {visibleLabels.map((label) => (
            <span className={styles.labelPill} key={label.id} role="listitem">
              {label.name}
            </span>
          ))}
          {hiddenLabels.length > 0 && (
            <span
              className={`${styles.labelPill} ${styles.labelOverflow}`}
              role="listitem"
              aria-label={`${hiddenLabels.length} flere etiketter: ${hiddenLabels.map((label) => label.name).join(", ")}`}
            >
              +{hiddenLabels.length}
            </span>
          )}
        </div>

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
      </div>

      {animationRun !== null && <span className={styles.peelFlap} aria-hidden="true" />}
    </CardElement>
  );
}
