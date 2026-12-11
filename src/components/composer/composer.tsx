import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type FormEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import styles from "./composer.module.css";

/**
 * Composer for chat / AI-assistant style inputs. Mirrors the anatomy of coss ui's Composer
 * (https://coss.com/ui/docs/components/composer): a framed form with a growing input, a persistent
 * action row, Enter to submit and Shift+Enter for a line break. Plain-text only here.
 *
 * Row limits are set with CSS variables on <Composer>: --composer-min-rows / --composer-max-rows.
 */

type ComposerContextValue = {
  value: string;
  setValue: (value: string) => void;
  canSubmit: boolean;
  submit: () => void;
  focusInput: () => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  submitOnEnter: boolean;
};

const ComposerContext = createContext<ComposerContextValue | null>(null);

export function useComposerContext() {
  const context = useContext(ComposerContext);
  if (!context) throw new Error("Composer parts must be rendered inside <Composer>.");
  return context;
}

export function Composer({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  allowEmpty = false,
  submitDisabled = false,
  submitOnEnter = true,
  className,
  children,
  ...rest
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  /** Let the draft be submitted while it is empty (e.g. when other fields carry the request). */
  allowEmpty?: boolean;
  submitDisabled?: boolean;
  submitOnEnter?: boolean;
  className?: string;
  children?: ReactNode;
} & Omit<HTMLAttributes<HTMLFormElement>, "onSubmit" | "children">) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : inner;
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const setValue = useCallback(
    (next: string) => {
      if (!controlled) setInner(next);
      onValueChange?.(next);
    },
    [controlled, onValueChange],
  );

  const canSubmit = !submitDisabled && (allowEmpty || value.trim().length > 0);
  const submit = useCallback(() => {
    if (canSubmit) onSubmit?.(value);
  }, [canSubmit, onSubmit, value]);
  const focusInput = useCallback(() => inputRef.current?.focus(), []);

  const context = useMemo<ComposerContextValue>(
    () => ({ value, setValue, canSubmit, submit, focusInput, inputRef, submitOnEnter }),
    [value, setValue, canSubmit, submit, focusInput, submitOnEnter],
  );

  const onFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit();
  };

  // Clicking empty frame space focuses the input, like the reference component.
  const onFrameMouseDown = (event: MouseEvent<HTMLFormElement>) => {
    if (event.target === event.currentTarget) {
      event.preventDefault();
      focusInput();
    }
  };

  return (
    <ComposerContext.Provider value={context}>
      <form
        {...rest}
        className={[styles.composer, className].filter(Boolean).join(" ")}
        onSubmit={onFormSubmit}
        onMouseDown={onFrameMouseDown}
      >
        {children}
      </form>
    </ComposerContext.Provider>
  );
}

export const ComposerInput = forwardRef<
  HTMLTextAreaElement,
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange">
>(function ComposerInput({ className, onKeyDown, ...props }, forwarded) {
  const { value, setValue, submit, inputRef, submitOnEnter } = useComposerContext();

  // Grow with the draft; the CSS min/max rows clamp the result and longer drafts scroll.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value, inputRef]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (submitOnEnter && event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <textarea
      {...props}
      ref={(node) => {
        inputRef.current = node;
        if (typeof forwarded === "function") forwarded(node);
        else if (forwarded) forwarded.current = node;
      }}
      className={[styles.input, className].filter(Boolean).join(" ")}
      rows={1}
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={handleKeyDown}
    />
  );
});

export function ComposerActions({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={[styles.actions, className].filter(Boolean).join(" ")} />;
}

export function ComposerActionGroup({
  align = "start",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { align?: "start" | "end" }) {
  return (
    <div
      {...props}
      data-align={align}
      className={[styles.group, className].filter(Boolean).join(" ")}
    />
  );
}

export function ComposerSubmit({ className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { canSubmit } = useComposerContext();
  return (
    <button
      type="submit"
      {...props}
      disabled={props.disabled || !canSubmit}
      className={[styles.submit, className].filter(Boolean).join(" ")}
    >
      {children}
    </button>
  );
}
