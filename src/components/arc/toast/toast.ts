export type ToastTone = "neutral" | "success" | "error";

export type ToastAction = { label: string; onClick: () => void };

export type ToastOptions = {
  /** Milliseconds on screen. Defaults to 2.6s, 4s for errors and 8s when there are actions. */
  duration?: number;
  actions?: ToastAction[];
};

export type ToastItem = {
  id: number;
  message: string;
  tone: ToastTone;
  duration: number;
  actions: ToastAction[];
  closing: boolean;
  /** Bumped when the same message fires again, so its timer restarts instead of stacking a copy. */
  bump: number;
};

const EXIT_MS = 180;
const MAX_VISIBLE = 3;

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function commit(next: ToastItem[]) {
  items = next;
  listeners.forEach((listener) => listener());
}

export function subscribeToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getToasts() {
  return items;
}

function dismiss(id: number) {
  if (!items.some((item) => item.id === id && !item.closing)) return;
  commit(items.map((item) => (item.id === id ? { ...item, closing: true } : item)));
  window.setTimeout(() => commit(items.filter((item) => item.id !== id)), EXIT_MS);
}

function show(tone: ToastTone, message: string, options: ToastOptions = {}) {
  const actions = options.actions ?? [];
  const duration = options.duration ?? (actions.length > 0 ? 8000 : tone === "error" ? 4000 : 2600);
  const same = items.find((item) => !item.closing && item.message === message && item.tone === tone);
  if (same) {
    commit(items.map((item) => (item === same ? { ...item, actions, duration, bump: item.bump + 1 } : item)));
    return same.id;
  }
  const id = nextId++;
  commit([{ id, message, tone, duration, actions, closing: false, bump: 0 }, ...items]);
  items
    .filter((item) => !item.closing)
    .slice(MAX_VISIBLE)
    .forEach((item) => dismiss(item.id));
  return id;
}

/** App-wide feedback. Callable from anywhere; `<Toaster />` in App renders it. */
export const toast = Object.assign(
  (message: string, options?: ToastOptions) => show("neutral", message, options),
  {
    success: (message: string, options?: ToastOptions) => show("success", message, options),
    error: (message: string, options?: ToastOptions) => show("error", message, options),
    dismiss,
  },
);
