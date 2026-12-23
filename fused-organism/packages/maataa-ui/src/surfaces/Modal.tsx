/**
 * @maataa/ui/surfaces/Modal
 * Modal dialog component for focused user interactions
 */

import { useT } from "../i18n/LocaleProvider";
import React from "react";
import { colorTokens, radiusTokens, spacingTokens, zIndexTokens } from "../tokens";
import { Portal } from "../primitives/Portal";
import { requestOverlayClose, resolveOverlayOpen, warnDeprecatedOverlayProps } from "./overlayState";

export interface ModalProps {
  /** Controlled visibility. */
  open?: boolean;
  /** Called when the overlay requests a visibility change. */
  onOpenChange?: (open: boolean) => void;
  /** @deprecated Use `open`. */
  isOpen?: boolean;
  /** @deprecated Use `onOpenChange`. */
  onClose?: () => void;
  title?: string;
  /**
   * Accessible name for a modal without a visible `title`. Ignored when
   * `title` is set (the title names the dialog).
   */
  ariaLabel?: string;
  footer?: React.ReactNode;
  closeButton?: boolean;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

const modalSizes = {
  sm: { width: "400px" },
  md: { width: "600px" },
  lg: { width: "800px" },
};

/**
 * Modal Component
 * A dialog component for displaying content in a focused modal overlay
 *
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 * <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Settings">
 *   <p>Modal content here</p>
 * </Modal>
 * ```
 */
const FOCUSABLE =
  'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

export const Modal: React.FC<ModalProps> = ({
  open,
  isOpen,
  onOpenChange,
  onClose,
  title,
  ariaLabel,
  footer,
  closeButton = true,
  size = "md",
  children,
}) => {
  const visible = resolveOverlayOpen(open, isOpen);
  const close = React.useCallback(() => requestOverlayClose(onOpenChange, onClose), [onOpenChange, onClose]);
  warnDeprecatedOverlayProps("Modal", isOpen !== undefined || onClose !== undefined);
  const t = useT();
  const titleId = React.useId();
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const [dialogNode, setDialogNode] = React.useState<HTMLDivElement | null>(null);
  const onCloseRef = React.useRef(close);
  onCloseRef.current = close;

  // Lock page scroll while open, restoring whatever was there before.
  React.useEffect(() => {
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [visible]);

  // Focus management: move focus into the dialog on open, keep Tab inside
  // it, close on Escape, and return focus to the opener on close.
  React.useEffect(() => {
    if (!visible) return;
    const opener = document.activeElement as HTMLElement | null;
    const dialog = dialogNode;
    if (!dialog) return;
    const focusables = () =>
      dialog
        ? Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
            (el) => !el.hasAttribute("disabled") && el.getAttribute("aria-hidden") !== "true"
          )
        : [];

    const first = focusables()[0];
    (first ?? dialog)?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = focusables();
      if (items.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === firstItem || active === dialog)) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && active === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (opener && typeof opener.focus === "function" && document.contains(opener)) opener.focus();
    };
  }, [visible, dialogNode]);

  if (!visible) return null;

  return (
    <Portal>
    <div
      data-maataa-modal-overlay=""
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(61, 40, 23, 0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: zIndexTokens.modal,
        animation: "fadeIn 0.2s ease",
      }}
      onClick={close}
    >
      <div
        ref={(node) => { dialogRef.current = node; setDialogNode(node); }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : (ariaLabel ?? "Dialog")}
        data-maataa-modal=""
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: colorTokens.background.primary,
          borderRadius: radiusTokens.lg,
          boxShadow: colorTokens.shadow.xl,
          maxHeight: "90vh",
          overflowY: "auto",
          ...modalSizes[size],
          maxWidth: "calc(100vw - 32px)",
          outline: "none",
          animation: "slideUp 0.3s ease",
        }}
      >
        {(title || closeButton) && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: spacingTokens.md,
              borderBottom: `1px solid ${colorTokens.interactive.secondary}`,
            }}
          >
            {title && (
              <h2
                id={titleId}
                style={{
                  margin: "0",
                  fontSize: "18px",
                  fontWeight: "600",
                  color: colorTokens.text.primary,
                }}
              >
                {title}
              </h2>
            )}
            {closeButton && (
              <button
                type="button"
                onClick={close}
                aria-label={t("Close")}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: colorTokens.text.secondary,
                  padding: "0",
                  // 44×44px touch target
                  width: "44px",
                  height: "44px",
                  marginRight: "-6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ×
              </button>
            )}
          </div>
        )}

        <div style={{ padding: spacingTokens.md }}>{children}</div>

        {footer && (
          <div
            style={{
              padding: `${spacingTokens.sm} ${spacingTokens.md}`,
              borderTop: `1px solid ${colorTokens.interactive.secondary}`,
              backgroundColor: colorTokens.background.secondary,
            }}
          >
            {footer}
          </div>
        )}
      </div>

      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes slideUp {
            from { transform: translateY(20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          @media (prefers-reduced-motion: reduce) {
            [data-maataa-modal-overlay], [data-maataa-modal] { animation: none !important; }
          }
        `}
      </style>
    </div>
    </Portal>
  );
};

Modal.displayName = "Modal";
