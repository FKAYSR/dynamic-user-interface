import styles from "./Icon.module.css";

export default function Icon({ src, width = 24, height = 24, className }) {
  return (
    <span
      aria-hidden="true"
      className={["uiIcon", styles.icon, className].filter(Boolean).join(" ")}
      style={{
        "--icon-mask-image": `url("${src}")`,
        "--icon-width": `${width}px`,
        "--icon-height": `${height}px`,
      }}
    />
  );
}
