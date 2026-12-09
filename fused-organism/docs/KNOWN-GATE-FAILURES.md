# Known gate failures

Failures listed here are known, predate the work that observes them, and must not be read as regressions. Remove an entry when its gate passes again.

## `gate:version-sync` / `check:version-sync` — open since 2026-12-09

**Status:** FAIL, 11 findings (7 package versions, 4 internal dependency ranges).

**Introduced by:** `a9ac181` (feat: establish MAATAA product shell and package map). The gate passes on `a9ac181^` (`version sync PASS (0.4.2-alpha.0 ...)`) and fails on every commit since, including the shell `0.1.0-alpha.6` release (`f5c90d9`).

**Findings on `f5c90d9`:**

| Kind    | Package                                       | Found            | Gate expects                 |
| ------- | --------------------------------------------- | ---------------- | ---------------------------- |
| Version | `@maataa/events`                              | `0.1.0-alpha.1`  | root `0.4.2-alpha.0`         |
| Version | `@maataa/film`                                | `0.1.0-alpha.2`  | root `0.4.2-alpha.0`         |
| Version | `@maataa/labs`                                | `0.1.0-alpha.2`  | root `0.4.2-alpha.0`         |
| Version | `@maataa/shell`                               | `0.1.0-alpha.6`  | root `0.4.2-alpha.0`         |
| Version | `@maataa-app/shell-reference`                 | `0.1.1-alpha.0`  | root `0.4.2-alpha.0`         |
| Version | `@maataa/primitives`                          | `0.4.2-alpha.1`  | root `0.4.2-alpha.0`         |
| Version | `@maataa/tokens`                              | `0.4.2-alpha.1`  | root `0.4.2-alpha.0`         |
| Range   | `@maataa/ui` → `@maataa/primitives`           | `^0.4.2-alpha.0` | range naming `0.4.2-alpha.1` |
| Range   | `@maataa/primitives` → `@maataa/tokens`       | `^0.4.2-alpha.0` | range naming `0.4.2-alpha.1` |
| Range   | `@maataa-app/admin-template` → `@maataa/ui`   | `^1.0.0-alpha.3` | range naming `1.0.0-alpha.5` |
| Range   | `@maataa-app/tlps-application` → `@maataa/ui` | `^1.0.0-alpha.3` | range naming `1.0.0-alpha.5` |

**Why it is not fixed in place:** each fix is a versioning decision, not a mechanical edit.

1. The five product-phase packages (`events`, `film`, `labs`, `shell`, `shell-reference`) already carry their own `0.1.x` version lines. Fixing them means adding `"maataaPolicy": { "versioning": "independent" }` to each, as `@maataa/ui` and `@maataa/domain-registry` do. That is a policy choice about how these packages are released.
2. `@maataa/primitives` and `@maataa/tokens` were bumped ahead of the root. Fixing them means either bumping the root, lockfile, `api/public-api.json`, `registry/components.registry.json` and `architecture.json` to `0.4.2-alpha.1` (a kernel release), or reverting the two packages to `0.4.2-alpha.0`.
3. The four ranges still resolve the newer versions under semver (`^0.4.2-alpha.0` accepts `0.4.2-alpha.1`). The gate checks that the range string names the current version, so they need raising after decision 2, followed by a lockfile refresh.

**Impact on TLPS:** none at runtime. TLPS vendors `@maataa/shell` `0.1.0-alpha.6`, and its `scripts/check-maataa-vendor.mjs` passes (27 tarballs, source `08ff5cd`). This failure only blocks `check:product`, `certify:kernel` and any MAATAA command that chains `gate:version-sync`.

**To close:** the MAATAA owner picks the policy for (1) and (2); then apply it, raise the ranges in (3), refresh `package-lock.json`, and rerun `npm run gate:version-sync`.
