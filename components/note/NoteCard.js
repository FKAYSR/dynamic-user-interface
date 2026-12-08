"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { flushSync } from "react-dom";
import styles from "./NoteCard.module.css";
import LabelSticker from "./LabelSticker";
import noteColors from "./noteColors";
import { getNoteBlocks, getNoteText } from "./noteContent";
import { NOTE_TRANSITION_TIMINGS } from "./noteTransition";
import { iconPath } from "@/lib/iconPath";

let cardNavigationInProgress = false;

export default function NoteCard({
  note,
  interactive = true,
  colorOverride,
  peelMaskImage,
}) {
  // Displays the note preview as an article or makes the whole card a link.
  const router = useRouter();
  const cardRef = useRef(null);
  const navigationTimer = useRef(null);
  const animationFrame = useRef(null);
  const isNavigating = useRef(false);
  const [opening, setOpening] = useState(null);
  const title = getNoteText(note.title);
  const content = getNoteText(note.content);
  const contentBlocks = getNoteBlocks(note.content);
  const CardElement = interactive ? Link : "article";
  const preview = content.slice(0, 100).trim();
  const labels = note.labels ?? [];
  const visibleLabels = labels.slice(0, 1);
  const hiddenLabels = labels.slice(visibleLabels.length);
  const labelsDescription = labels.length
    ? `, etiketter: ${labels.map((label) => label.name).join(", ")}`
    : "";
  const cardLabel = title
    ? `Åbn note: ${title}${labelsDescription}`
    : preview
      ? `Åbn note: ${preview}${content.length > preview.length ? "…" : ""}${labelsDescription}`
      : `Åbn note uden titel eller indhold${labelsDescription}`;
  const activeColor = colorOverride
    ? { value: colorOverride }
    : noteColors.find((color) => color.id === note.color)
      ?? noteColors.find((color) => color.value === note.color)
      ?? noteColors[0];
  const href = interactive ? `/note/${note.id}` : undefined;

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
    const cardRect = {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    };
    setOpening({
      phase: "peeling",
      run: Date.now(),
      rect: cardRect,
      center: {
        top: (window.innerHeight - rect.height) / 2,
        left: (window.innerWidth - rect.width) / 2,
      },
    });

    await waitForAnimation(NOTE_TRANSITION_TIMINGS.peel);
    setOpeningPhase("moving");
    await new Promise((resolve) => {
      animationFrame.current = window.requestAnimationFrame(() => {
        animationFrame.current = null;
        resolve();
      });
    });
    setOpeningPhase("centered");
    await waitForAnimation(NOTE_TRANSITION_TIMINGS.center);
    setOpeningPhase("reversing", { reverseRun: Date.now() });
    await waitForAnimation(NOTE_TRANSITION_TIMINGS.reverse);
    setOpeningPhase("fading");
    await waitForAnimation(NOTE_TRANSITION_TIMINGS.fade);
    setOpeningPhase("expanding");
    await waitForAnimation(NOTE_TRANSITION_TIMINGS.expand);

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
  // Reverse-SVG'erne afspiller de samme peel-frames baglæns og flader kortet ud.
  const maskSuffix = opening?.phase === "reversing" ? "-reverse" : "";
  const cardClassName = [
    styles.card,
    (isPeeling || peelMaskImage) && styles.flapping,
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
          : `top ${NOTE_TRANSITION_TIMINGS.center}ms ease, left ${NOTE_TRANSITION_TIMINGS.center}ms ease, width ${NOTE_TRANSITION_TIMINGS.expand}ms ease, height ${NOTE_TRANSITION_TIMINGS.expand}ms ease`,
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
          ...(peelMaskImage && { "--peel-mask-image": peelMaskImage }),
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
              <LabelSticker
                className={styles.labelPill}
                icon={iconPath(label.icon)}
                key={label.id}
                name={label.name}
                role="listitem"
                size="small"
              />
            ))}
            {hiddenLabels.length > 0 && (
              <LabelSticker
                className={`${styles.labelPill} ${styles.labelOverflow}`}
                key="label-overflow"
                name={`+${hiddenLabels.length}`}
                role="listitem"
                ariaLabel={`${hiddenLabels.length} flere etiketter: ${hiddenLabels.map((label) => label.name).join(", ")}`}
                size="small"
              />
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

            {content && (
              <p className={styles.content}>
                {contentBlocks.map((block, index) => (
                  <span className={styles.contentLine} key={block.id}>
                    {block.type === "checklist" && (
                      <span
                        className={`${styles.checklistMarker} ${block.checked ? styles.checklistMarkerChecked : ""}`}
                        aria-hidden="true"
                      />
                    )}
                    {block.text}
                    {index < contentBlocks.length - 1 && <br />}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>

        {isPeeling && <span className={styles.peelFlap} aria-hidden="true" />}
      </CardElement>
    </div>
  );
}
