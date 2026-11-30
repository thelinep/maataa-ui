# @maataa/ui

## 1.0.0-alpha.3

### Minor Changes

- CSP-safe styling. MAATAA components no longer emit `style="…"` attributes or bare
  `<style>` tags, which a strict Content-Security-Policy (`style-src` without
  `'unsafe-inline'`) drops from server-rendered HTML.
  - New `@maataa/ui/jsx-runtime` (MAATAA's own build only) turns host-element
    `style={{…}}` into deterministic `m-<hash>` classes and registers component
    `<style>` tags. A `<style>` that passes a `nonce` prop is left as is.
  - New `@maataa/ui/style-engine`: rules go into a constructable stylesheet in the
    browser (CSSOM, no nonce needed) and into a registry on the server.
    `createStyleFlusher()` emits them for one `<style nonce>` element per request.
  - Tests assert on `declaredStyle(el)` instead of `el.style`.

### Patch Changes

- Form labels no longer inherit their font size from the host page.
  PasswordInput, MFAChallenge, InviteForm, ApplicationForm, ImageCropUpload,
  ReviewerSelector, VersionSelector and the shared fieldKit label now use
  `typographyTokens.fontSize.md`, the same size as Input and FieldShell.

## 1.0.0-alpha.2

### Patch Changes

- Updated dependencies
  - @maataa/primitives@0.4.2-alpha.0
  - @maataa/tokens@0.4.2-alpha.0

## 1.0.0-alpha.1

### Patch Changes

- 866993c: Close M2 evidence gaps before M3: exact Chromium pin, published invariant/gate/surface/exclusion maps, guarded visual baselines, React shipped/deferred hook declaration, CDP tooling ADR, and M0R findings disposition.
- Updated dependencies [866993c]
  - @maataa/governance@0.4.2-alpha.0
  - @maataa/react@0.4.2-alpha.0
