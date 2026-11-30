# @maataa/primitives

## Unreleased (rides 0.4.2-alpha.0 tarball rebuild)

### Patch Changes

- CSP-safe styling. Adds `@maataa/primitives/style-engine` and MAATAA's own
  `jsx-runtime` / `jsx-dev-runtime`: host-element `style={{…}}` becomes
  deterministic `m-<hash>` classes and bare `<style>` tags are registered, so
  server-rendered HTML carries no `style="…"` attributes for a strict
  `style-src` CSP to drop. @maataa/ui re-exports the same engine (one registry).

## 0.4.2-alpha.0

### Patch Changes

- Align remaining private workspaces with the MAATAA 0.4.2 alpha release train.
- Updated dependencies
  - @maataa/tokens@0.4.2-alpha.0
