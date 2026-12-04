"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { flushSync } from "react-dom";
import styles from "./NoteCard.module.css";
import noteColors from "./noteColors";
import { getNoteText } from "./noteContent";

let cardNavigationInProgress = false;
const openingTimings = {
  peel: 375,
  center: 312.5,
  reverse: 375,
  fade: 260,
  expand: 406.25,
};

export default function NoteCard({ note, interactive = true }) {
  // Displays the note preview as an article or makes the whole card a link.
  const router = useRouter();
  const cardRef = useRef(null);
  const navigationTimer = useRef(null);
  const animationFrame = useRef(null);
  const isNavigating = useRef(false);
  const [opening, setOpening] = useState(null);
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
    if (animationFrame.current !== null) {
      window.cancelAnimationFrame(animationFrame.current);
    }
    if (isNavigating.current) {
      cardNavigationInProgress = false;
    }
    isNavigating.current = false;
  }, []);

  function waitForAnimation(duration) {
    return new Promise((resolve) => {
      navigationTimer.current = window.setTimeout(() => {
        navigationTimer.current = null;
        resolve();
      }, duration);
    });
  }

  function setOpeningPhase(phase, extra = {}) {
    setOpening((current) => current && { ...current, ...extra, phase });
  }

  async function handleNavigate(event) {
    event.preventDefault();

    if (isNavigating.current || cardNavigationInProgress) return;
    isNavigating.current = true;
    cardNavigationInProgress = true;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) {
      router.push(href);
      isNavigating.current = false;
      cardNavigationInProgress = false;
      return;
    }

    const rect = cardRef.current.getBoundingClientRect();
    setOpening({
      phase: "peeling",
      run: Date.now(),
      rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
      center: {
        top: (window.innerHeight - rect.height) / 2,
        left: (window.innerWidth - rect.width) / 2,
      },
    });

    await waitForAnimation(openingTimings.peel);
    setOpeningPhase("moving");
    await new Promise((resolve) => {
      animationFrame.current = window.requestAnimationFrame(() => {
        animationFrame.current = null;
        resolve();
      });
    });
    setOpeningPhase("centered");
    await waitForAnimation(openingTimings.center);
    setOpeningPhase("reversing", { reverseRun: Date.now() });
    await waitForAnimation(openingTimings.reverse);
    setOpeningPhase("fading");
    await waitForAnimation(openingTimings.fade);
    setOpeningPhase("expanding");
    await waitForAnimation(openingTimings.expand);

    // Reset before routing so a restored card renders in its passive state.
    flushSync(() => setOpening(null));
    isNavigating.current = false;
    cardNavigationInProgress = false;
    router.push(href);
  }

  const isPeeling = ["peeling", "moving", "centered", "reversing"].includes(opening?.phase);
  const isCentered = ["centered", "reversing", "fading"].includes(opening?.phase);
  const isFading = ["fading", "expanding"].includes(opening?.phase);
  const isExpanding = opening?.phase === "expanding";
  const maskRun = opening?.phase === "reversing"
    ? opening.reverseRun
    : opening?.run;
  // The reverse variants play the same frames backward to restore the flat card.
  const maskSuffix = opening?.phase === "reversing" ? "-reverse" : "";
  const cardClassName = [
    styles.card,
    isPeeling && styles.flapping,
    isFading && styles.fadingContent,
    isExpanding && styles.expandingCard,
  ].filter(Boolean).join(" ");
  const openingStyle = opening
    ? {
        position: "fixed",
        top: isExpanding ? "0px" : `${isCentered ? opening.center.top : opening.rect.top}px`,
        left: isExpanding ? "0px" : `${isCentered ? opening.center.left : opening.rect.left}px`,
        width: isExpanding ? "100vw" : `${opening.rect.width}px`,
        height: isExpanding ? "100dvh" : `${opening.rect.height}px`,
        zIndex: 1000,
        pointerEvents: "none",
        transition: opening.phase === "peeling"
          ? "none"
          : `top ${openingTimings.center}ms ease, left ${openingTimings.center}ms ease, width ${openingTimings.expand}ms ease, height ${openingTimings.expand}ms ease`,
      }
    : undefined;

  return (
    <div
      className={styles.cardSlot}
      style={opening ? { height: `${opening.rect.height}px` } : undefined}
    >
      {/* Let the card finish animating before Next starts loading the destination. */}
      <CardElement
        ref={cardRef}
        {...(interactive
          ? {
              href,
              onNavigate: handleNavigate,
              prefetch: false,
            }
          : {})}
        className={cardClassName}
        style={{
          "--note-color": activeColor.value,
          // Unique URLs restart the frame animations in the external SVG masks.
          ...(isPeeling && {
            "--peel-mask-image": `url("/images/note-peel-mask${maskSuffix}.svg?run=${maskRun}")`,
            "--peel-flap-mask-image": `url("/images/note-peel-flap${maskSuffix}.svg?run=${maskRun}")`,
          }),
          ...openingStyle,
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

        {isPeeling && <span className={styles.peelFlap} aria-hidden="true" />}
      </CardElement>
    </div>
  );
}
