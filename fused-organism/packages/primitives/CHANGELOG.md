# @maataa/primitives

## Unreleased (rides 0.4.2-alpha.0 tarball rebuild)

### Patch Changes

- Input shows the same required marker as FieldShell (an `aria-hidden` red `*` after
  the label) when `required` is set.
- CSP-safe styling. Adds `@maataa/primitives/style-engine` and MAATAA's own
  `jsx-runtime` / `jsx-dev-runtime`: host-element `style={{…}}` becomes
  deterministic `m-<hash>` classes and bare `<style>` tags are registered, so
  server-rendered HTML carries no `style="…"` attributes for a strict
  `style-src` CSP to drop. @maataa/ui re-exports the same engine (one registry).
- Input and Button use the shared control height (44px; Button sm 36 / lg 48),
  the shared focus ring and, for Button, distinct disabled and bordered
  secondary styles. New style-engine exports: `CONTROL_ATTRIBUTE`,
  `CONTROL_HEIGHTS`, `controlCss`.

## 0.4.2-alpha.12

### Patch Changes

- Ship accessible overlays, semantic dark text, and new shared components.
- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.12

## 0.4.2-alpha.11

### Patch Changes

- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.11

## 0.4.2-alpha.10

### Patch Changes

- @maataa/tokens@0.4.2-alpha.10

## 0.4.2-alpha.9

### Patch Changes

- Use the white surface token for Film OS secondary actions to maintain the shared button contrast contract.
- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.9

## 0.4.2-alpha.8

### Patch Changes

- Align the shared MAATAA component kit with the TLPS Film OS palette, type, spacing, controls, and status treatment.
- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.8

## 0.4.2-alpha.7

### Patch Changes

- @maataa/tokens@0.4.2-alpha.7

## 0.4.2-alpha.6

### Patch Changes

- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.6

## 0.4.2-alpha.5

### Patch Changes

- Keep icon controls fixed at a 44px square touch target and size the mobile shell to its containing viewport without `100vw` overflow.

## 0.4.2-alpha.4

### Patch Changes

- Add a labelled 44px icon button size and make the production page bar shrink with secondary actions available from its overflow menu.

## 0.4.2-alpha.3

### Patch Changes

- Align the remaining lockstep packages with the combined MAATAA 0.4.2 alpha release.
- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.3

## 0.4.2-alpha.2

### Patch Changes

- Release the MAATAA UI, primitive extensions, and aligned workspace packages on one patch alpha train.
- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.2

## 0.4.2-alpha.0

### Patch Changes

- Align remaining private workspaces with the MAATAA 0.4.2 alpha release train.
- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.0
