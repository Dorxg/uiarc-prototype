import { UseAnimIcon } from "@/components/UseAnimIcon";
import type { PageId } from "@/lib/pages";

const SIZE = 18;

/** Sidebar: app ids → Kubai names via Icon map (https://icons.kubai.design/). */
const ICONS: Record<PageId, string> = {
  home: "tools-sparkles", // sparkles（创作入口）
  film: "playback-film", // film
  marketing: "other-shopping-bag", // shopping-bag
  short: "playback-video", // video
  redraw: "schedule-sync", // sync
  canvas: "layouts-layout-grid", // grid
  script: "documents-file-text", // file-text
  asset: "layouts-layers-2", // layers
  space: "documents-box", // package
  team: "identity-users", // users
  academy: "tools-graduation-cap", // graduation-cap
  contest: "tools-trophy", // trophy
  overseas: "other-globe", // globe
  orders: "layouts-layers-2", // layers
};

export function PageIcon({ id, active }: { id: PageId; active: boolean }) {
  return (
    <UseAnimIcon
      name={ICONS[id]}
      size={SIZE}
      /* Row button carries data-kubai-trigger; hover anywhere on the row plays motion. */
      trigger="parent"
      hoverPlay
      aria-hidden="true"
      data-active={active ? "true" : "false"}
    />
  );
}
