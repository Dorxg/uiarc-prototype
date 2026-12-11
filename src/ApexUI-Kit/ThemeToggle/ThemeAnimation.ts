/** Soft circle reveal from click origin (`--cx` / `--cy`). */
const circleReveal = (at: string) => `
  @property --vt-r { syntax: '<length>'; inherits: false; initial-value: 0px; }
  ::view-transition-new(root) {
    -webkit-mask-image: radial-gradient(circle at ${at}, #000 var(--vt-r), transparent calc(var(--vt-r) + 12vmax));
    mask-image: radial-gradient(circle at ${at}, #000 var(--vt-r), transparent calc(var(--vt-r) + 12vmax));
    animation: vt-circle var(--vt-duration) var(--vt-ease);
  }
  ::view-transition-old(root) { animation: none; }
  @keyframes vt-circle {
    from { --vt-r: -12vmax; }
    to   { --vt-r: 150vmax; }
  }
`;

const footer = `
  ::view-transition-old(root), ::view-transition-new(root) {
    animation-fill-mode: both;
    mix-blend-mode: normal;
  }
`;

export type ThemeToggleAnimation =
  | string
  | { type: "gif"; link?: string }
  | { type?: string };

export function buildAnimationCSS(
  animation: ThemeToggleAnimation = "circle",
  opts: { duration?: string; ease?: string } = {},
): string {
  return presetCSS(animation, opts) + footer;
}

function presetCSS(
  animation: ThemeToggleAnimation,
  opts: { duration?: string; ease?: string } = {},
): string {
  const duration = opts.duration || "1.5s";
  const ease = opts.ease || "var(--vt-ease)";

  const header = `
    :root { --vt-duration: ${duration};${ease === "var(--vt-ease)" ? "" : ` --vt-ease: ${ease};`} }
    ::view-transition-group(root){ animation-timing-function: var(--vt-ease); }
  `;

  if (typeof animation === "object" && animation?.type === "gif") {
    const link = ("link" in animation ? animation.link : undefined) || "";
    return (
      header +
      `
      ::view-transition-new(root) {
        mask: url('${link}') center  / 0 no-repeat;
        -webkit-mask: url('${link}') center  / 0 no-repeat;
        animation: vt-scale-gif var(--vt-duration);
      }
      ::view-transition-old(root) {
        animation: vt-scale-gif var(--vt-duration);
      }
      @keyframes vt-scale-gif {
        0%   { mask-size: 0; -webkit-mask-size: 0; }
        10%  { mask-size: 50vmax; -webkit-mask-size: 40vmax; }
        90%  { mask-size: 50vmax; -webkit-mask-size: 40vmax; }
        100% { mask-size: 2000vmax; -webkit-mask-size: 2000vmax; }
      }
    `
    );
  }

  const preset = typeof animation === "string" ? animation : animation?.type;

  switch (preset) {
    case "circle":
      return header + circleReveal("var(--cx, 50%) var(--cy, 50%)");
    case "circle-left":
      return header + circleReveal("0 0");
    case "circle-right":
      return header + circleReveal("100% 0");
    case "blur-fade":
      return (
        header +
        `
        ::view-transition-new(root) {
          filter: blur(40px);
          animation: vt-fade-in ${duration} forwards;
        }
        ::view-transition-old(root) {
          filter: blur(0);
          animation: vt-fade-out ${duration} forwards;
        }
        @keyframes vt-fade-in   { from { filter: blur(40px); opacity:0; } to { filter: blur(0); opacity:1; } }
        @keyframes vt-fade-out  { from { filter: blur(0); opacity:1; }  to { filter: blur(40px); opacity:0; } }
      `
      );
    default:
      return header;
  }
}
