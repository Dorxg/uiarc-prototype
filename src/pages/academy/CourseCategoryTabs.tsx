import type { CourseCategory } from "./academyData";
import styles from "./AcademyPage.module.css";

const CATEGORY_ORDER: CourseCategory[] = ["short", "drama", "elite"];

interface CourseCategoryTabsProps {
  categories: Record<CourseCategory, string>;
  categorySub: Record<CourseCategory, string>;
  value: CourseCategory;
  ariaLabel: string;
  onSelect: (id: CourseCategory) => void;
}

/** 分类切换栏：首页「AI成长集训营」与课程广场共用同一套样式与结构。 */
export function CourseCategoryTabs({ categories, categorySub, value, ariaLabel, onSelect }: CourseCategoryTabsProps) {
  return (
    <div className={styles.courseTabsPill} role="tablist" aria-label={ariaLabel}>
      {CATEGORY_ORDER.map((id) => (
        <button
          key={id}
          type="button"
          role="tab"
          id={`academy-cat-${id}`}
          aria-selected={value === id}
          className={styles.courseTab}
          onClick={() => onSelect(id)}
        >
          <span className={styles.courseTabSub}>{categorySub[id]}</span>
          <span className={styles.courseTabTitle}>{categories[id]}</span>
        </button>
      ))}
    </div>
  );
}
