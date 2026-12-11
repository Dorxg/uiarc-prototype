import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/** Prototype feedback for actions that are not wired yet: one polite status line that clears itself. */
export function useTip(className: string): [ReactNode, (message: string) => void] {
  const [message, setMessage] = useState("");
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((next: string) => {
    window.clearTimeout(timer.current);
    setMessage(next);
    timer.current = window.setTimeout(() => setMessage(""), 2200);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const node = message ? (
    <p className={className} role="status">
      {message}
    </p>
  ) : null;

  return [node, show];
}
