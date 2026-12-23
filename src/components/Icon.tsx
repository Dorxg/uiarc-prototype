/**
 * Global app icons — Kubai Icons (https://icons.kubai.design/zh/).
 * Line style so chrome inherits `currentColor`; hover motion stays on.
 */
import { Ellipsis } from "lucide-react";
import type { ComponentType, CSSProperties, HTMLAttributes } from "react";
import type { KubaiIconProps } from "kubai-icons-react";
import {
  Activity,
  ArrowLeft,
  Award,
  Calendar,
  ChevronUp,
  Clock,
  Lock,
  Play,
  ThumbsUp,
  ArrowUpRight,
  AudioLines,
  Banknote,
  Bell,
  BookMarked,
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  CircleX,
  Clapperboard,
  CloudDownload,
  Copy,
  CreditCard,
  Crown,
  FileText,
  Film,
  Folder,
  Gift,
  Globe,
  GraduationCap,
  Grid,
  Headset,
  Heart,
  Home,
  Image,
  Laptop,
  Layers,
  LayoutList,
  LogIn,
  LogOut,
  Mail,
  MessageCircle,
  MessageSquare,
  Mic,
  Moon,
  Package,
  PanelLeftClose,
  PencilLine,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  Server,
  Settings,
  Share2,
  ShieldCheck,
  Sidebar,
  ShoppingBag,
  Sliders,
  Sparkles,
  Star,
  Sun,
  Sync,
  Trash,
  TriangleAlert,
  Trophy,
  UserPlus,
  UserRound,
  Users,
  Video,
  Wallet,
  Wand,
  X,
  Zap,
} from "kubai-icons-react/line";
import {
  Crown as CrownDuotone,
  Download as DownloadDuotone,
  Layers as LayersDuotone,
  Shield as ShieldDuotone,
  Sparkles as SparklesDuotone,
} from "kubai-icons-react/duotone";

export type IconType = "normal" | "duotone" | "glass";

type Glyph = ComponentType<KubaiIconProps>;

/** Static three dots: the Kubai "more" glyph pulses its dots in a loop, which reads as loading on a plain button. */
function StaticMore({ size = 24 }: KubaiIconProps) {
  return <Ellipsis size={size} aria-hidden="true" />;
}

/** App ids → Kubai line glyphs (tree-shakeable named imports). */
const ICONS: Record<string, Partial<Record<IconType, Glyph>>> = {
  "arrows-arrow-left": { normal: ArrowLeft },
  "arrows-arrow-up-right": { normal: ArrowUpRight },
  "arrows-chevron-down": { normal: ChevronDown },
  "arrows-chevron-left": { normal: ChevronLeft },
  "arrows-chevron-right": { normal: ChevronRight },
  "arrows-chevron-up": { normal: ChevronUp },
  "code-copy": { normal: Copy },
  "code-server": { normal: Server },
  "documents-book-bookmark": { normal: BookMarked },
  "documents-book-open": { normal: BookOpen },
  "documents-box": { normal: Package },
  "documents-file-pen-line": { normal: PencilLine },
  "documents-file-text": { normal: FileText },
  "documents-folder": { normal: Folder },
  "documents-trash": { normal: Trash },
  "gadgets-laptop": { normal: Laptop },
  "glass-bell-2-2": { glass: Bell, normal: Bell },
  "identity-log-in": { normal: LogIn },
  "identity-log-out": { normal: LogOut },
  "identity-shield-check": { normal: ShieldCheck, duotone: ShieldDuotone },
  "identity-user-plus": { normal: UserPlus },
  "identity-users": { normal: Users },
  "indicators-check": { normal: Check },
  "indicators-circle-dot": { normal: CircleDot },
  "indicators-circle-user": { normal: UserRound },
  "indicators-circle-x": { normal: CircleX },
  "indicators-x": { normal: X },
  "indicators-more": { normal: StaticMore },
  "indicators-plus": { normal: Plus },
  "indicators-triangle-alert": { normal: TriangleAlert },
  "layouts-layers-2": { normal: Layers, duotone: LayersDuotone },
  "layouts-layout-grid": { normal: Grid },
  "layouts-layout-list": { normal: LayoutList },
  "layouts-panel-left": { normal: Sidebar },
  "layouts-panel-left-close": { normal: PanelLeftClose },
  "messaging-mail": { normal: Mail },
  "messaging-message-circle": { normal: MessageCircle },
  "messaging-message-square": { normal: MessageSquare },
  "messaging-headset": { normal: Headset },
  "metrics-activity": { normal: Activity },
  "metrics-audio-lines": { normal: AudioLines },
  "metrics-sliders-horizontal": { normal: Sliders },
  "money-credits": { normal: Zap },
  "tools-wand": { normal: Wand },
  "money-credit-card": { normal: CreditCard },
  "money-dollar-sign": { normal: Banknote },
  "money-gift": { normal: Gift },
  "money-wallet": { normal: Wallet },
  "nature-cloud-download": { normal: CloudDownload, duotone: DownloadDuotone },
  "nature-moon": { normal: Moon },
  "nature-sun": { normal: Sun },
  "other-earth": { normal: Globe },
  "other-globe": { normal: Globe },
  "playback-clapperboard": { normal: Clapperboard },
  "playback-film": { normal: Film },
  "playback-play": { normal: Play },
  "playback-image": { normal: Image },
  "playback-mic": { normal: Mic },
  "playback-video": { normal: Video },
  "schedule-calendar": { normal: Calendar },
  "schedule-clock": { normal: Clock },
  "schedule-rotate-ccw": { normal: RotateCcw },
  "schedule-refresh-cw": { normal: RotateCw },
  "schedule-sync": { normal: Sync },
  "identity-lock": { normal: Lock },
  "tools-award": { normal: Award },
  "tools-thumbs-up": { normal: ThumbsUp },
  "tools-briefcase": { normal: Briefcase },
  "tools-crown": { normal: Crown, duotone: CrownDuotone },
  "tools-graduation-cap": { normal: GraduationCap },
  "tools-heart": { normal: Heart },
  "tools-house": { normal: Home },
  "tools-search": { normal: Search },
  "tools-settings": { normal: Settings },
  "tools-settings-2": { normal: Settings },
  "tools-sparkles": { normal: Sparkles, duotone: SparklesDuotone },
  "tools-star": { normal: Star },
  "other-shopping-bag": { normal: ShoppingBag },
  "tools-trophy": { normal: Trophy },
  "tools-share": { normal: Share2 },
};

export type IconProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** Stable app icon id (legacy rune-style keys), e.g. `tools-star`. */
  name: string;
  size?: number;
  type?: IconType;
  expandHitArea?: boolean;
  /** Kubai hover trigger. Default: parent when expandHitArea, else hover. */
  trigger?: KubaiIconProps["trigger"];
};

/**
 * Global app icon — Kubai Icons (https://icons.kubai.design/zh/).
 */
export function Icon({
  name,
  size = 24,
  type = "normal",
  className,
  style,
  expandHitArea = false,
  trigger,
  ...rest
}: IconProps) {
  const styles = ICONS[name];
  const Glyph = styles?.[type] ?? styles?.normal ?? styles?.glass;
  if (!Glyph) return null;

  const motionTrigger = trigger ?? (expandHitArea ? "parent" : "hover");

  const box: CSSProperties = expandHitArea
    ? {
        display: "grid",
        placeItems: "center",
        width: "100%",
        height: "100%",
        color: "currentColor",
        lineHeight: 0,
        ...style,
      }
    : {
        display: "inline-flex",
        flex: "none",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        color: "currentColor",
        lineHeight: 0,
        ...style,
      };

  return (
    <span
      className={className}
      style={box}
      data-kubai-icon={name}
      data-kubai-trigger={expandHitArea ? "" : undefined}
      {...rest}
    >
      <Glyph size={size} trigger={motionTrigger} />
    </span>
  );
}

export default Icon;
