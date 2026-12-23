/**
 * @maataa/ui/surfaces/Popover
 * Floating panel with more content than a tooltip
 */

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Portal } from "../primitives/Portal";
import { Stack } from "../primitives/Stack";
import { colorTokens, spacingTokens, radiusTokens, zIndexTokens } from "../tokens";
import { useAnchoredFloatingPosition } from "./floatingPosition";
import { requestOverlayClose, warnDeprecatedOverlayProps } from "./overlayState";

/** Assigns a node to a forwarded ref (callback or object form). */
function assignRef<T>(ref: React.ForwardedRef<T>, node: T | null): void {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

export interface PopoverProps {
  /**
   * Popover content
   */
  content: React.ReactNode;

  /**
   * Element that triggers the popover
   */
  children: React.ReactElement;

  /**
   * Popover position
   * @default 'bottom'
   */
  position?: "top" | "right" | "bottom" | "left";

  /**
   * Popover title
   */
  title?: string;

  /**
   * Whether popover is controlled
   */
  open?: boolean;
  /** @deprecated Use `open`. */
  isOpen?: boolean;

  /**
   * Callback when popover open state changes
   */
  onOpenChange?: (isOpen: boolean) => void;
  /** @deprecated Use `onOpenChange`. */
  onClose?: () => void;
  /** @deprecated Use `onOpenChange`. */
  onDismiss?: () => void;
  /** @deprecated Use `onOpenChange`. */
  onCancel?: () => void;

  /**
   * Whether popover is disabled
   * @default false
   */
  disabled?: boolean;
}

/**
 * Popover
 * Floating panel with more content than a tooltip
 */
type PopoverTriggerProps = {
  onClick?: React.MouseEventHandler<HTMLElement>;
  "aria-haspopup"?: "dialog";
  "aria-expanded"?: boolean;
};

export const Popover = React.forwardRef<HTMLDivElement, PopoverProps>(
  (
    {
      content,
      children,
      position = "bottom",
      title,
      open: controlledOpen,
      isOpen: legacyIsOpen,
      onOpenChange,
      onClose,
      onDismiss,
      onCancel,
      disabled = false,
    },
    ref
  ) => {
    const deprecatedUsed = legacyIsOpen !== undefined || onClose !== undefined || onDismiss !== undefined || onCancel !== undefined;
    warnDeprecatedOverlayProps("Popover", deprecatedUsed);
    const [uncontrolledIsOpen, setUncontrolledIsOpen] = useState(false);
    const controlledIsOpen = controlledOpen ?? legacyIsOpen;
    const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : uncontrolledIsOpen;
    const triggerRef = useRef<HTMLDivElement | null>(null);
    const popoverRef = useRef<HTMLDivElement | null>(null);
    const floating = useAnchoredFloatingPosition(
      isOpen && !disabled,
      triggerRef,
      position,
      "center"
    );
    const positionPopup = floating.popupRef;
    const setPopoverRef = useCallback(
      (node: HTMLDivElement | null) => {
        popoverRef.current = node;
        positionPopup(node);
      },
      [positionPopup]
    );
    const trigger = children as React.ReactElement<PopoverTriggerProps>;

    const handleOpenChange = useCallback(
      (newIsOpen: boolean) => {
        if (!disabled) {
          setUncontrolledIsOpen(newIsOpen);
          if (onOpenChange) onOpenChange(newIsOpen);
          else if (!newIsOpen) requestOverlayClose(undefined, onClose ?? onDismiss ?? onCancel);
        }
      },
      [disabled, onOpenChange, onClose, onDismiss, onCancel]
    );

    const handleClickOutside = useCallback(
      (event: MouseEvent) => {
        if (
          triggerRef.current &&
          popoverRef.current &&
          !triggerRef.current.contains(event.target as Node) &&
          !popoverRef.current.contains(event.target as Node)
        ) {
          handleOpenChange(false);
        }
      },
      [handleOpenChange]
    );

    useEffect(() => {
      if (!isOpen) return;

      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, handleClickOutside]);

    useEffect(() => {
      if (!isOpen) return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        handleOpenChange(false);
        const node = triggerRef.current;
        (node?.matches("button, a[href], [role=button]") ? node : node?.querySelector<HTMLElement>("button, a[href], [role=button]"))?.focus();
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }, [isOpen, handleOpenChange]);

    return (
      <div
        ref={(node) => {
          triggerRef.current = node;
          assignRef(ref, node);
        }}
        style={{
          display: "inline-block",
        }}
      >
        {React.cloneElement(trigger, {
          // Keep the trigger's own click handler; a handler that calls
          // preventDefault() opts out of toggling.
          onClick: (event: React.MouseEvent<HTMLElement>) => {
            trigger.props.onClick?.(event);
            if (!event.defaultPrevented) handleOpenChange(!isOpen);
          },
          "aria-haspopup": "dialog",
          "aria-expanded": isOpen,
        })}

        {isOpen && !disabled && (
          <Portal>
            <div
              ref={setPopoverRef}
              role="dialog"
              style={{
                ...floating.style,
                zIndex: zIndexTokens.dropdown,
                backgroundColor: colorTokens.background.primary,
                border: `1px solid ${colorTokens.border.primary}`,
                borderRadius: radiusTokens.lg,
                boxShadow: colorTokens.shadow.lg,
                minWidth: "200px",
                maxWidth: "400px",
              }}
            >
              <Stack direction="vertical" spacing="0">
                {title && (
                  <div
                    style={{
                      padding: spacingTokens.md,
                      borderBottom: `1px solid ${colorTokens.border.primary}`,
                      fontWeight: 600,
                      color: colorTokens.text.primary,
                    }}
                  >
                    {title}
                  </div>
                )}
                <div
                  style={{
                    padding: spacingTokens.md,
                    color: colorTokens.text.primary,
                  }}
                >
                  {content}
                </div>
              </Stack>
            </div>
          </Portal>
        )}
      </div>
    );
  }
);

Popover.displayName = "Popover";
