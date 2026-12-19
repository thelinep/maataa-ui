/**
 * @maataa/ui/surfaces/Sheet
 * Bottom sheet overlay — the mobile-friendly counterpart to Modal/Drawer
 */

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { colorTokens, radiusTokens, spacingTokens } from "../tokens";

export interface SheetProps {
  /**
   * Whether the sheet is open
   */
  isOpen: boolean;

  /**
   * Called when the backdrop is clicked or the Escape key is pressed
   */
  onClose: () => void;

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

const SHEET_RESPONSIVE_CSS = `
  @keyframes maataa-sheet-fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes maataa-sheet-slide-up {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }
  @keyframes maataa-sheet-slide-in-right {
    from { transform: translateX(100%); }
    to { transform: translateX(0); }
  }
  .maataa-sheet-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    background: rgba(61, 40, 23, 0.4);
    animation: maataa-sheet-fade-in 0.2s ease;
  }
  [data-maataa-sheet] {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 640px;
    background: ${colorTokens.background.primary};
    border-radius: ${radiusTokens.xl} ${radiusTokens.xl} 0 0;
    box-shadow: ${colorTokens.shadow.xl};
    animation: maataa-sheet-slide-up 0.25s ease;
  }
  @media (min-width: 768px) {
    .maataa-sheet-backdrop {
      align-items: stretch;
      justify-content: flex-end;
    }
    [data-maataa-sheet] {
      width: 480px;
      max-width: min(480px, 100vw);
      height: 100dvh;
      max-height: 100dvh !important;
      border-radius: 0;
      border-left: 1px solid ${colorTokens.border.secondary};
      animation: maataa-sheet-slide-in-right 0.25s ease;
    }
  }
  @media (max-width: 767px) {
    [data-maataa-sheet] {
      width: 100%;
      max-width: 640px;
    }
  }
`;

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
  isOpen,
  onClose,
  title,
  height = "md",
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;

    let style = document.querySelector<HTMLStyleElement>("style[data-maataa-sheet-styles]");
    if (!style) {
      style = document.createElement("style");
      style.dataset.maataaSheetStyles = "";
      style.textContent = SHEET_RESPONSIVE_CSS;
      document.head.appendChild(style);
    }
    const nonce = document.querySelector("script[nonce]")?.getAttribute("nonce");
    if (nonce) style.setAttribute("nonce", nonce);

    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "unset";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="maataa-sheet-backdrop" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-maataa-sheet=""
        onClick={(e) => e.stopPropagation()}
        style={{
          maxHeight: heightByToken[height],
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
