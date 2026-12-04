import styles from "./SearchItem.module.css";
import Image from "next/image";

// Viser et klikbart filterforslag med et beskrivende navn for skærmlæsere.
export default function SearchItem({
  title,
  icon,
  iconElement,
  color,
  ariaLabel = `Søg efter ${title}`,
  onClick,
}) {
  return (
    <button className={styles.item} type="button" aria-label={ariaLabel} onClick={onClick}>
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
    </button>
  );
}
