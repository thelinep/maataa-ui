/**
 * @maataa/ui/surfaces/Sheet
 * Bottom sheet overlay — the mobile-friendly counterpart to Modal/Drawer
 */

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { colorTokens, radiusTokens, spacingTokens, zIndexTokens } from "../tokens";
import { useDialogFocus } from "./focusManagement";
import { requestOverlayClose, resolveOverlayOpen, warnDeprecatedOverlayProps } from "./overlayState";

export interface SheetProps {
  /**
   * Whether the sheet is open
   */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** @deprecated Use `open`. */
  isOpen?: boolean;

  /**
   * Called when the backdrop is clicked or the Escape key is pressed
   */
  /** @deprecated Use `onOpenChange`. */
  onClose?: () => void;

  /**
   * Title shown above the content, with a drag handle above it
   */
  title?: string;

  /**
   * How much of the viewport height the sheet occupies
   * @default 'md'
   */
  height?: "sm" | "md" | "lg" | "full";

  children: React.ReactNode;
}

const heightByToken = {
  sm: "33vh",
  md: "50vh",
  lg: "75vh",
  full: "100vh",
};

const SHEET_DESKTOP_QUERY = "(min-width: 768px)";

function subscribeToDesktopViewport(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => undefined;
  const query = window.matchMedia(SHEET_DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getDesktopViewportSnapshot() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(SHEET_DESKTOP_QUERY).matches
    : false;
}

/**
 * Sheet
 * A panel that slides up from the bottom of the screen, with a drag
 * handle and rounded top corners — the standard mobile pattern for
 * contextual actions and forms. Closes on backdrop click or Escape.
 *
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 * <Sheet isOpen={isOpen} onClose={() => setIsOpen(false)} title="Share" height="sm">
 *   <p>Sheet content</p>
 * </Sheet>
 * ```
 */
export const Sheet: React.FC<SheetProps> = ({
  open,
  isOpen,
  onOpenChange,
  onClose,
  title,
  height = "md",
  children,
}) => {
  const visible = resolveOverlayOpen(open, isOpen);
  const close = React.useCallback(() => requestOverlayClose(onOpenChange, onClose), [onOpenChange, onClose]);
  warnDeprecatedOverlayProps("Sheet", isOpen !== undefined || onClose !== undefined);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(visible, dialogRef, close);
  const desktopViewport = useSyncExternalStore(
    subscribeToDesktopViewport,
    getDesktopViewportSnapshot,
    () => false
  );

  useEffect(() => {
    if (!visible) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  if (!visible) return null;
  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="maataa-sheet-backdrop"
      onClick={close}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: zIndexTokens.modal,
        display: "flex",
        alignItems: desktopViewport ? "stretch" : "flex-end",
        justifyContent: desktopViewport ? "flex-end" : "center",
        background: "rgba(61, 40, 23, 0.4)",
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        data-maataa-sheet=""
        onClick={(e) => e.stopPropagation()}
        style={{
          display: "flex",
          flexDirection: "column",
          width: desktopViewport ? "480px" : "100%",
          maxWidth: desktopViewport ? "min(480px, 100vw)" : "640px",
          height: desktopViewport ? "100dvh" : undefined,
          maxHeight: desktopViewport ? "100dvh" : heightByToken[height],
          background: colorTokens.background.primary,
          borderRadius: desktopViewport ? 0 : `${radiusTokens.xl} ${radiusTokens.xl} 0 0`,
          borderLeft: desktopViewport ? `1px solid ${colorTokens.border.secondary}` : undefined,
          boxShadow: colorTokens.shadow.xl,
        }}
      >
        <div
          style={{ display: "flex", justifyContent: "center", padding: `${spacingTokens.sm} 0` }}
        >
          <div
            aria-hidden="true"
            style={{
              width: "40px",
              height: "4px",
              borderRadius: radiusTokens.full,
              backgroundColor: colorTokens.border.primary,
            }}
          />
        </div>
        {title && (
          <div
            style={{
              padding: `0 ${spacingTokens.md} ${spacingTokens.md}`,
              borderBottom: `1px solid ${colorTokens.border.secondary}`,
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: "18px",
                fontWeight: 600,
                color: colorTokens.text.primary,
              }}
            >
              {title}
            </h2>
          </div>
        )}
        <div style={{ flex: 1, overflowY: "auto", padding: spacingTokens.md }}>{children}</div>
      </div>
    </div>,
    document.body
  );
};

Sheet.displayName = "Sheet";
