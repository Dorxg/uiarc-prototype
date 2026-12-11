import { HomePage } from "./HomePage";
import styles from "./EmbedHome.module.css";

/** Homepage-only mount for embedding inside the :4173 Vue shell. */
export function EmbedHome() {
  return (
    <div className={styles.embed} data-uiarc-embed="">
      <HomePage />
    </div>
  );
}
