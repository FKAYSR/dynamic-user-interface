import Link from "next/link";
import { iconPath } from "@/lib/iconPath";
import styles from "./SearchField.module.css";
import Icon from "@/components/icon/Icon";

// Viser et søgefelt med tilbage-link og sender formularen videre til søgeren.
export default function SearchField({
  placeholder = "Søg i Dynamiske Noter",
  backHref = "/",
  value = "",
  onChange,
  onSubmit,
}) {
  return (
    <form
      className={styles.searchBar}
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.();
      }}
    >
      <Link className={styles.backButton} href={backHref} aria-label="Tilbage">
        <Icon src={iconPath("arrow-left.svg")} width={24} height={24} />
      </Link>
      <input
        className={styles.input}
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
      />
    </form>
  );
}
