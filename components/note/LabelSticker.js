import { useId } from "react";
import styles from "./LabelSticker.module.css";
import Icon from "@/components/icon/Icon";

const STICKER_SPREAD = 2; // luft omkring tekst og ikon
const STICKER_ROUNDING = 2; // hvor blød formen er
const EDGE_WIDTH = 1; // den lyse kant

export default function LabelSticker({
  name,
  icon,
  size,
  className,
  role,
  ariaLabel,
  wrap = false,
}) {
  const filterId = `label-sticker-${useId().replace(/:/g, "")}`;
  const stickerClassName = [
    styles.sticker,
    size === "small" && styles.small,
    wrap && styles.wrap,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      className={stickerClassName}
      role={role}
      aria-label={ariaLabel}
      style={{ filter: `url(#${filterId})` }}
    >
      <svg
        aria-hidden="true"
        className={styles.filterDefinitions}
        focusable="false"
      >
        <filter
          id={filterId}
          colorInterpolationFilters="sRGB"
          x="-50%"
          y="-100%"
          width="200%"
          height="300%"
        >
          {/* Form der følger tekst og ikon */}
          <feMorphology
            in="SourceAlpha"
            operator="dilate"
            radius={STICKER_SPREAD}
          />
          <feGaussianBlur stdDeviation={STICKER_ROUNDING} />
          <feComponentTransfer result="innerShape">
            <feFuncA type="linear" slope="10" intercept="-3" />
          </feComponentTransfer>

          {/* Lys kant udenom */}
          <feMorphology in="innerShape" operator="dilate" radius={EDGE_WIDTH} />
          <feGaussianBlur stdDeviation="0.01" result="outerShape" />

          <feFlood style={{ floodColor: "var(--sticker-edge, #ffffff)" }} />
          <feComposite in2="outerShape" operator="in" result="edge" />

          <feFlood style={{ floodColor: "var(--icons-background)" }} />
          <feComposite in2="innerShape" operator="in" result="fill" />

          {/* Skygge */}
          <feGaussianBlur in="outerShape" stdDeviation="1" />
          <feOffset dy="1.5" />
          <feComponentTransfer result="shadow">
            <feFuncA type="linear" slope="0.4" />
          </feComponentTransfer>

          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="edge" />
            <feMergeNode in="fill" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>
      {icon && (
        <Icon
          src={icon}
          width={size === "small" ? 12 : 14}
          height={size === "small" ? 12 : 14}
        />
      )}
      <span className={styles.name}>{name}</span>
    </span>
  );
}
