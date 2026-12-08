# MAATAA UI product roadmap

## Phase 0 — Product structure

**Entry:** existing monorepo and API inventories are available. **Exit:** every current public API entry is classified, package ownership and stability are documented, compatibility aliases remain, packages build, and local tarball checksums can be reproduced.

## Phase 1 — Shared application shell

**Entry:** Phase 0 package boundaries exist. **Exit:** `@maataa/shell` provides product-neutral contracts and responsive frame; film/events sample products run in the reference app; accessibility, viewport, overflow, keyboard, CSP and first-content geometry checks pass.

## Phase 2 — Product adoption

**Entry:** Phase 1 shell is packed and its consumer contract is stable. **Exit:** TLPS and NEVO adopt shared tokens, primitives and shell in separate reviewed migrations; no consumer is edited in Phase 0/1 except the explicitly authorized TLPS tarball copy.

## Phase 3 — Domain packs

**Entry:** shared core and shell have two real customer integrations. **Exit:** `@maataa/film` and `@maataa/events` own source implementations; NEVO's colliding `@maataa/ui` name is replaced via a compatibility migration; labs remains isolated.

## Phase 4 — Independent product releases

**Entry:** package boundaries, tests and customer compatibility are verified. **Exit:** per-package Changesets release notes, pack checksums, reproducible release artifacts and owner-operated private GitHub Packages publishing are ready.
