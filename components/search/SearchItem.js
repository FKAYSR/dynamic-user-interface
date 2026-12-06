import styles from "./SearchItem.module.css";
import Image from "next/image";
import LabelSticker from "@/components/note/LabelSticker";

// Viser et klikbart filterforslag med et beskrivende navn for skærmlæsere.
export default function SearchItem({
  title,
  icon,
  iconElement,
  color,
  ariaLabel = `Søg efter ${title}`,
  onClick,
  sticker = false,
}) {
  return (
    <button
      className={`${styles.item} ${sticker ? styles.stickerItem : ""}`}
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {sticker ? (
        <LabelSticker name={title} icon={icon} wrap />
      ) : (
        <>
          <span className={styles.iconCircle} style={color ? { "--item-color": color } : undefined}>
            {iconElement ?? (
              <Image
                className={title === "Tekst" ? styles.textIcon : undefined}
                src={icon}
                alt=""
                width={24}
                height={24}
              />
            )}
          </span>
          <span className={styles.title}>{title}</span>
        </>
      )}
    </button>
  );
}
