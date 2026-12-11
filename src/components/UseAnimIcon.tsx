/**
 * App icons use Kubai Icons (https://icons.kubai.design/zh/).
 * Kept as `UseAnimIcon` so existing call sites stay stable; pass `name` (app id).
 *
 *   <UseAnimIcon name="tools-star" size={16} />
 */
import { Icon, type IconProps } from "@/components/Icon";

export type UseAnimIconProps = IconProps & {
  /** When true (default), icon plays Kubai hover motion. */
  hoverPlay?: boolean;
  /** @deprecated No-op. */
  loop?: boolean;
  /** @deprecated No-op. Prefer Kubai `active` via Icon if needed. */
  selected?: boolean;
  /** @deprecated No-op. */
  autoplay?: boolean;
  /** @deprecated No-op. */
  animation?: unknown;
  /** @deprecated No-op. */
  interaction?: unknown;
  /** @deprecated No-op. */
  strokeColor?: string;
  /** @deprecated No-op. */
  fillColor?: string;
  /** @deprecated No-op. */
  render?: unknown;
};

export function UseAnimIcon({
  name,
  size = 24,
  type = "normal",
  expandHitArea,
  className,
  style,
  hoverPlay = true,
  loop: _loop,
  selected: _selected,
  autoplay: _autoplay,
  animation: _animation,
  interaction: _interaction,
  strokeColor: _strokeColor,
  fillColor: _fillColor,
  render: _render,
  trigger,
  ...rest
}: UseAnimIconProps) {
  if (!name) return null;
  return (
    <Icon
      name={name}
      size={size}
      type={type}
      expandHitArea={expandHitArea}
      className={className}
      style={style}
      trigger={trigger ?? (hoverPlay === false ? "none" : undefined)}
      {...rest}
    />
  );
}

export default UseAnimIcon;
