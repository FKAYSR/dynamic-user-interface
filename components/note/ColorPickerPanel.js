import styles from "./ToolPanel.module.css";
import { iconPath } from "@/lib/iconPath";
import noteColors from "./noteColors";
import Icon from "@/components/icon/Icon";

// Viser farver, så brugeren kan ændre notens baggrund.
export default function ColorPickerPanel({ selectedColor, onSelectColor }) {
  return (
    <section
      className={`${styles.panel} ${styles.colorPanel}`}
      aria-label="Farver"
    >
      <h2>Farver</h2>
      <div className={styles.colorOptions}>
        {noteColors.map((color) => {
          const selected = color.value === selectedColor;
          return (
            <button
              className={`${styles.colorOption} ${selected ? styles.selectedColor : ""}`}
              type="button"
              key={color.value}
              aria-label={color.name}
              aria-pressed={selected}
              style={{ backgroundColor: color.value }}
              onClick={() => onSelectColor(color.value)}
            >
              {selected && <Icon className={styles.selectedMark} src={iconPath("color-selected.svg")} width={20} height={20} />}
            </button>
          );
        })}
      </div>
    </section>
  );
}
