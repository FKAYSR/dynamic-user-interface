import { useId } from "react";
import styles from "./LabelSticker.module.css";
import Icon from "@/components/icon/Icon";

const STICKER_SPREAD = 5;
const STICKER_CORNER_ROUNDING = 4;
const SHADOW_BLUR = 2;
const SHADOW_OPACITY = 0.38;

export default function LabelSticker({
  name,
  icon,
  size,
  className,
  role,
  ariaLabel,
  wrap = false,
}) {
  const filterId = `label-sticker-shadow-${useId().replace(/:/g, "")}`;
  const stickerClassName = [
    styles.sticker,
    size === "small" && styles.small,
    wrap && styles.wrap,
    className,
  ].filter(Boolean).join(" ");

  return (
    <span
      className={stickerClassName}
      role={role}
      aria-label={ariaLabel}
      style={{ filter: `url(#${filterId})` }}
    >
      <svg aria-hidden="true" className={styles.filterDefinitions} focusable="false">
        <defs>
          <filter
            id={filterId}
            colorInterpolationFilters="sRGB"
            primitiveUnits="userSpaceOnUse"
            x="-100%"
            y="-100%"
            width="300%"
            height="300%"
          >
            <feMorphology
              in="SourceAlpha"
              operator="dilate"
              radius={STICKER_SPREAD}
              result="expandedShape"
            />
            <feGaussianBlur
              in="expandedShape"
              stdDeviation={STICKER_CORNER_ROUNDING}
              result="roundedShape"
            />
            <feComponentTransfer in="roundedShape" result="stickerShape">
              <feFuncA type="discrete" tableValues="0 1" />
            </feComponentTransfer>
            <feFlood floodColor="var(--icons-background)" result="white" />
            <feComposite
              in="white"
              in2="stickerShape"
              operator="in"
              result="sticker"
            />
            <feGaussianBlur
              in="stickerShape"
              stdDeviation={SHADOW_BLUR}
              result="blurredShadow"
            />
            <feFlood
              floodColor="#000000"
              floodOpacity={SHADOW_OPACITY}
              result="shadowColor"
            />
            <feComposite
              in="shadowColor"
              in2="blurredShadow"
              operator="in"
              result="shadow"
            />
            <feMerge>
              <feMergeNode in="shadow" />
              <feMergeNode in="sticker" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>
      {icon && (
        <Icon
          src={icon}
          width={size === "small" ? 14 : 18}
          height={size === "small" ? 14 : 18}
        />
      )}
      <span className={styles.name}>{name}</span>
    </span>
  );
}
