import { useEffect, useRef, type ReactNode } from "react";

interface ModalShellProps {
  readonly open: boolean;
  readonly titleId: string;
  readonly title: string;
  readonly closeLabel: string;
  readonly backdropLabel: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

export function ModalShell({
  open,
  titleId,
  title,
  closeLabel,
  backdropLabel,
  onClose,
  children,
}: ModalShellProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialog = dialogRef.current;
    if (dialog) {
      const firstFocusable = dialog.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (firstFocusable) {
        firstFocusable.focus();
      } else {
        dialog.focus();
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      );
      if (items.length === 0) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label={backdropLabel}
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
        onClick={() => onCloseRef.current()}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative max-h-[100dvh] w-full overflow-y-auto rounded-t-[24px] border border-slate-200/90 bg-white p-6 text-[#111318] shadow-[0_28px_80px_-20px_rgba(15,23,42,0.3)] outline-none sm:m-4 sm:max-h-[calc(100dvh-2rem)] sm:max-w-[520px] sm:rounded-[24px]"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-[18.5px] font-semibold text-[#111318]" style={{ letterSpacing: "-0.02em" }}>
            {title}
          </h2>
          <button
            type="button"
            onClick={() => onCloseRef.current()}
            className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[12px] font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-[#111318]"
          >
            {closeLabel}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
