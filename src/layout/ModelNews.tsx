import { useLocale } from "@/i18n/LocaleProvider";
import { MODELS } from "@/pages/home/home-data";
import styles from "./ModelNews.module.css";

/** Rolling "新上线 · model" ticker shown on the left of the home top bar. */
export function ModelNews() {
  const { t } = useLocale();
  const h = t.home;

  return (
    <div className={styles.news} aria-label={h.newsAria}>
      <span className={styles.tag}>{h.newsTag}</span>
      <div className={styles.viewport}>
        <ul className={styles.list}>
          {[...MODELS, MODELS[0]].map((model, index) => (
            <li key={`${model.name}-${index}`}>
              <b>{model.name}</b>
              <span>{h.modelKind[model.kind] ?? model.kind}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
