import Searchbar from "@/components/note/Searchbar";
import HomeSidePanel from "./HomeSidePanel";
import styles from "./HomeHeader.module.css";
import { iconPath } from "@/lib/iconPath";
import Icon from "@/components/icon/Icon";

// Samler sidemenuen med søgning eller overskriften for den aktuelle visning.
export default function HomeHeader({ boards, labels, navigationKey, title, titleIcon }) {
  return (
    <header className={styles.header}>
      <HomeSidePanel
        key={navigationKey}
        navigationKey={navigationKey}
        boards={boards}
        labels={labels}
      />
      {title ? (
        <h1 className={styles.pageTitle}>
          {titleIcon && (
            <Icon
              className={styles.pageTitleIcon}
              src={iconPath(titleIcon)}
              width={24}
              height={24}
            />
          )}
          {title}
        </h1>
      ) : (
        <>
          <Searchbar />
          <Icon
            className={styles.sortIcon}
            src={iconPath("sort.svg")}
            width={48}
            height={48}
          />
          <div className={styles.touchArea}>
            <div className={styles.avatar} />
          </div>
        </>
      )}
    </header>
  );
}
