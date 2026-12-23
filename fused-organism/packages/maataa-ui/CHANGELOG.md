# @maataa/ui

## Unreleased

### Patch Changes

- Load Hindi strings as a locale-specific chunk, keep theme fonts and kernel integration on explicit subpaths, mark CSS side effects, and remove ten empty TODO-only exports: code, deploy, devices, effects, hud, mobile, notebook, observability, runtime, topology.

## 1.0.0-alpha.29

### Patch Changes

- Ship accessible overlays, semantic dark text, and new shared components.
- Updated dependencies
  - @maataa/primitives@0.4.2-alpha.12
  - @maataa/tokens@0.4.2-alpha.12
  - @maataa/governance@0.4.2-alpha.12
  - @maataa/react@0.4.2-alpha.12

## 1.0.0-alpha.28

### Patch Changes

- Replace remaining component color literals with semantic theme tokens and correct the shared frame font token.

## 1.0.0-alpha.27

### Patch Changes

- Fix portal popup positioning, ship the shared frame stylesheet, theme trust and AI surfaces, and replace the privacy-request placeholder with a callback-driven list.

## 1.0.0-alpha.26

### Patch Changes

- Position multi-select menus relative to their selected chips so the options remain usable without host-side repositioning.

## 1.0.0-alpha.25

### Patch Changes

- Keep mobile sheets above fixed application navigation so sheet actions remain reachable.

## 1.0.0-alpha.24

### Patch Changes

- Allow list-inspector consumers to hide the default narrow-screen open action when list rows open details directly.

## 1.0.0-alpha.23

### Patch Changes

- Apply the active document CSP nonce to the responsive sheet stylesheet.

## 1.0.0-alpha.22

### Patch Changes

- Make shared sheets open as right-side panels on tablet and desktop widths.

## 1.0.0-alpha.21

### Patch Changes

- Increase TLPS success text contrast and let document canvases drop the panel frame on mobile. Improve pipeline card status and keyboard move actions, and let OTP fields omit redundant helper copy.
- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.11
  - @maataa/primitives@0.4.2-alpha.11
  - @maataa/governance@0.4.2-alpha.11
  - @maataa/react@0.4.2-alpha.11

## 1.0.0-alpha.20

### Patch Changes

- 6c041d8: Render OTP values in six visual digit cells while preserving one accessible input for paste and one-time-code autofill.

## 1.0.0-alpha.19

### Minor Changes

- Align the shared Film OS theme, controls, typography, charts, and finance displays with the approved kit.

### Patch Changes

- @maataa/governance@0.4.2-alpha.10
  - @maataa/primitives@0.4.2-alpha.10
  - @maataa/react@0.4.2-alpha.10
  - @maataa/tokens@0.4.2-alpha.10

## 1.0.0-alpha.18

### Patch Changes

- Show the muted text token in the Film OS kit palette preview.

## 1.0.0-alpha.17

### Patch Changes

- Use the white surface token for Film OS secondary actions to maintain the shared button contrast contract.
- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.9
  - @maataa/primitives@0.4.2-alpha.9
  - @maataa/governance@0.4.2-alpha.9
  - @maataa/react@0.4.2-alpha.9

## 1.0.0-alpha.16

### Patch Changes

- Align the shared MAATAA component kit with the TLPS Film OS palette, type, spacing, controls, and status treatment.
- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.8
  - @maataa/primitives@0.4.2-alpha.8
  - @maataa/governance@0.4.2-alpha.8
  - @maataa/react@0.4.2-alpha.8

## 1.0.0-alpha.15

### Patch Changes

- @maataa/governance@0.4.2-alpha.7
  - @maataa/primitives@0.4.2-alpha.7
  - @maataa/react@0.4.2-alpha.7
  - @maataa/tokens@0.4.2-alpha.7

## 1.0.0-alpha.14

### Patch Changes

- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.6
  - @maataa/primitives@0.4.2-alpha.6
  - @maataa/governance@0.4.2-alpha.6
  - @maataa/react@0.4.2-alpha.6

## 1.0.0-alpha.13

### Patch Changes

- Give work-surface inspectors a stable accessible name and keep document and board titles below the application page heading.

## 1.0.0-alpha.12

### Patch Changes

- Updated dependencies
  - @maataa/primitives@0.4.2-alpha.5

## 1.0.0-alpha.11

### Patch Changes

- Updated dependencies
  - @maataa/primitives@0.4.2-alpha.4

## 1.0.0-alpha.10

### Patch Changes

- Expose all client-used data components through the explicit client entrypoint.

## 1.0.0-alpha.9

### Patch Changes

- Add a narrow named client entrypoint for Next.js client boundaries.

## 1.0.0-alpha.8

### Patch Changes

- Render DocumentTemplate as a named section so it composes inside application main landmarks.

## 1.0.0-alpha.7

### Minor Changes

- Add responsive List + Inspector, Document, and Board/Timeline work-surface templates.

### Patch Changes

- Updated dependencies
  - @maataa/governance@0.4.2-alpha.3
  - @maataa/primitives@0.4.2-alpha.3
  - @maataa/react@0.4.2-alpha.3
  - @maataa/tokens@0.4.2-alpha.3

## 1.0.0-alpha.6

### Patch Changes

- Release the MAATAA UI, primitive extensions, and aligned workspace packages on one patch alpha train.
- Updated dependencies
  - @maataa/governance@0.4.2-alpha.2
  - @maataa/primitives@0.4.2-alpha.2
  - @maataa/react@0.4.2-alpha.2
  - @maataa/tokens@0.4.2-alpha.2

## 1.0.0-alpha.4

### Minor Changes

- Add the first product package map and a CSP-safe shared shell. Add film and labs compatibility facades while preserving historical `@maataa/ui` exports.

### Patch Changes

- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.1

## 1.0.0-alpha.3

### Minor Changes

- NativeSelect and PasswordInput show the same required marker as FieldShell and
  Textarea, so every required field is marked the same way.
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
- New `NativeSelect` (`@maataa/ui/forms`): the browser's own `<select>`
  styled like `Input`. Accepts `<option>` children or `options`, an optional
  `placeholder`, `defaultValue`, `label` / `error` / `helperText`, and works
  inside `FieldShell`. Use it for plain form fields (submits with the form,
  works before JavaScript loads, platform picker on phones); use `Select` for
  search, multi-select or rich options.
- One control family. Input, NativeSelect, PasswordInput (field and reveal
  button), Select and Button share a 44px control height (36 sm, 48 lg),
  12px side padding, the theme radius and a single 2px `:focus-visible` ring
  with a 2px offset (`controlCss`, `CONTROL_HEIGHTS`, `CONTROL_ATTRIBUTE` in
  the style engine). Select gets a 2px border and the chevron icon; label to
  field gap is 6px everywhere.
- Buttons: disabled buttons use a pale fill, muted text and a quiet border
  instead of 60% opacity; secondary buttons get a 1px border.
- NativeSelect with `multiple` renders as a list box (no chevron, auto height).
- Checkbox works uncontrolled: omit `checked`, use `defaultChecked`; it
  follows the user and resets with its form; `required` and `name` are native.
- New `Disclosure` (`@maataa/ui/surfaces`): native `<details>` with a 44px
  header, rotating chevron and the shared focus ring.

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

### Deprecations

- Film/production exports are now catalogued in `@maataa/film`; import them from that package for new work. Existing `@maataa/ui` imports remain supported during the compatibility window. Source modules are still shared with `@maataa/ui` in this first facade release.
- Experimental/esoteric exports belong in `@maataa/labs`; existing `@maataa/ui` imports remain supported during the compatibility window.
