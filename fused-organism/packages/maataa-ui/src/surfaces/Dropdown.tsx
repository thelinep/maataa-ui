/**
 * @maataa/ui/surfaces/Dropdown
 * Context menu or action dropdown component
 */

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Portal } from "../primitives/Portal";
import { Stack } from "../primitives/Stack";
import { colorTokens, spacingTokens, radiusTokens, zIndexTokens } from "../tokens";
import { useAnchoredFloatingPosition } from "./floatingPosition";

export interface DropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  divider?: boolean;
}

export interface DropdownProps {
  /**
   * Dropdown trigger button content
   */
  trigger: React.ReactNode;

  /**
   * Dropdown menu items
   */
  items: DropdownItem[];

  /**
   * Callback when item is clicked
   */
  onSelect?: (itemId: string) => void;

  /**
   * Position relative to trigger
   * @default 'bottom'
   */
  position?: "top" | "bottom" | "left" | "right";

  /**
   * Whether dropdown is disabled
   * @default false
   */
  disabled?: boolean;
}

/**
 * Dropdown
 * Context menu or action dropdown component
 */
type DropdownTriggerProps = {
  onClick?: React.MouseEventHandler<HTMLElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLElement>;
  disabled?: boolean;
  "aria-haspopup"?: "menu";
  "aria-expanded"?: boolean;
  "aria-disabled"?: boolean;
};

export const Dropdown = React.forwardRef<HTMLDivElement, DropdownProps>(
  ({ trigger, items, onSelect, position = "bottom", disabled = false }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const triggerRef = useRef<HTMLElement | null>(null);
    const dropdownRef = useRef<HTMLDivElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const floating = useAnchoredFloatingPosition(isOpen && !disabled, triggerRef, position);
    const positionPopup = floating.popupRef;
    const setDropdownRef = useCallback(
      (node: HTMLDivElement | null) => {
        dropdownRef.current = node;
        menuRef.current = node;
        positionPopup(node);
        if (node && isOpen) {
          queueMicrotask(() => {
            const enabled = Array.from(node.querySelectorAll<HTMLElement>("[role=menuitem]:not([disabled])"));
            enabled[Math.min(activeIndex, Math.max(0, enabled.length - 1))]?.focus();
          });
        }
      },
      [activeIndex, isOpen, positionPopup]
    );
    const focusTrigger = () => {
      const triggerNode = triggerRef.current;
      if (!triggerNode) return;
      (triggerNode.matches("button, a[href], [role=button]") ? triggerNode : triggerNode.querySelector<HTMLElement>("button, a[href], [role=button]"))?.focus();
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        triggerRef.current &&
        dropdownRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleItemClick = (itemId: string) => {
      const item = items.find((i) => i.id === itemId);
      if (item && !item.disabled) {
        item.onClick?.();
        onSelect?.(itemId);
        setIsOpen(false);
        focusTrigger();
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
        focusTrigger();
      } else if (!isOpen && e.key === "ArrowDown") {
        e.preventDefault(); setActiveIndex(0); setIsOpen(true);
      } else if (!isOpen && e.key === "ArrowUp") {
        e.preventDefault(); setActiveIndex(items.length - 1); setIsOpen(true);
      }
    };

    useEffect(() => {
      if (!isOpen) return;
      const enabled = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]:not([disabled])") ?? []);
      enabled[Math.min(activeIndex, Math.max(0, enabled.length - 1))]?.focus();
    }, [activeIndex, isOpen]);

    const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const enabled = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]:not([disabled])"));
      if (!enabled.length) return;
      const current = enabled.indexOf(document.activeElement as HTMLElement);
      let next = current;
      if (event.key === "ArrowDown") next = (current + 1 + enabled.length) % enabled.length;
      else if (event.key === "ArrowUp") next = (current - 1 + enabled.length) % enabled.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = enabled.length - 1;
      else if (event.key === "Escape") { event.preventDefault(); setIsOpen(false); focusTrigger(); return; }
      else if (event.key === "Tab") { setIsOpen(false); return; }
      else return;
      event.preventDefault(); setActiveIndex(next); enabled[next]?.focus();
    };

    useEffect(() => {
      if (!isOpen) return;

      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen]);

    return (
      <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
        {React.isValidElement<DropdownTriggerProps>(trigger) ? (
          // An element trigger (usually a <button>) is enhanced in place rather
          // than wrapped in another <button>, which would be invalid nesting.
          <span
            ref={(node) => {
              triggerRef.current = node;
            }}
            style={{ display: "inline-block" }}
          >
            {React.cloneElement(trigger, {
              onClick: (event: React.MouseEvent<HTMLElement>) => {
                trigger.props.onClick?.(event);
                if (!disabled && !event.defaultPrevented) setIsOpen(!isOpen);
              },
              onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
                trigger.props.onKeyDown?.(event);
                handleKeyDown(event);
              },
              "aria-haspopup": "menu",
              "aria-expanded": isOpen,
              ...(disabled ? { "aria-disabled": true } : {}),
              ...(disabled && trigger.type === "button" ? { disabled: true } : {}),
            })}
          </span>
        ) : (
          <button
            ref={(node) => {
              triggerRef.current = node;
            }}
            type="button"
            onClick={() => !disabled && setIsOpen(!isOpen)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            style={{
              cursor: disabled ? "not-allowed" : "pointer",
              opacity: disabled ? 0.6 : 1,
            }}
          >
            {trigger}
          </button>
        )}

        {isOpen && !disabled && (
          <Portal>
              <div
              ref={setDropdownRef}
              role="menu"
              onKeyDown={handleMenuKeyDown}
              style={{
                ...floating.style,
                zIndex: zIndexTokens.dropdown,
                backgroundColor: colorTokens.background.primary,
                border: `1px solid ${colorTokens.border.primary}`,
                borderRadius: radiusTokens.md,
                boxShadow: colorTokens.shadow.lg,
                minWidth: "160px",
                overflow: "hidden",
              }}
            >
              <Stack direction="vertical" spacing="0">
                {items.map((item, index) => {
                  if (item.divider) {
                    return (
                      <div
                        key={`divider-${index}`}
                        style={{
                          height: "1px",
                          backgroundColor: colorTokens.border.primary,
                          margin: `${spacingTokens.xs} 0`,
                        }}
                      />
                    );
                  }

                  return (
                    <button
                      key={item.id}
                        role="menuitem"
                        tabIndex={item.disabled ? -1 : (items.filter((candidate) => !candidate.divider && !candidate.disabled).findIndex((candidate) => candidate.id === item.id) === activeIndex ? 0 : -1)}
                      onClick={() => handleItemClick(item.id)}
                      disabled={item.disabled}
                      style={{
                        width: "100%",
                        padding: spacingTokens.md,
                        border: "none",
                        backgroundColor: "transparent",
                        textAlign: "left",
                        color: colorTokens.text.primary,
                        cursor: item.disabled ? "not-allowed" : "pointer",
                        opacity: item.disabled ? 0.6 : 1,
                        transition: "background-color 0.2s ease",
                      }}
                      onMouseEnter={(e) => {
                        if (!item.disabled) {
                          (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                            colorTokens.background.secondary;
                        }
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                          "transparent";
                      }}
                    >
                      <span
                        style={{ display: "flex", alignItems: "center", gap: spacingTokens.sm }}
                      >
                        {item.icon && <span>{item.icon}</span>}
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </Stack>
            </div>
          </Portal>
        )}
      </div>
    );
  }
);

Dropdown.displayName = "Dropdown";
