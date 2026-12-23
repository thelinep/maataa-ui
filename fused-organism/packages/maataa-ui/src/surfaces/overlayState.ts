/** Common controlled-open compatibility for overlay components. */
const warned = new Set<string>();

export function resolveOverlayOpen(open?: boolean, legacyIsOpen?: boolean): boolean {
  return open ?? legacyIsOpen ?? false;
}

export function warnDeprecatedOverlayProps(name: string, used: boolean): void {
  if (!used || typeof process === "undefined" || process.env.NODE_ENV === "production" || warned.has(name)) return;
  warned.add(name);
  console.warn(`${name}: isOpen/onClose/onDismiss/onCancel are deprecated; use open/onOpenChange.`);
}

export function requestOverlayClose(
  onOpenChange?: (open: boolean) => void,
  legacyClose?: () => void,
): void {
  if (onOpenChange) onOpenChange(false);
  else legacyClose?.();
}
