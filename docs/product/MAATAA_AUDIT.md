# MAATAA UI product audit

Audit baseline: `@maataa/ui` 1.0.0-alpha.3 at the Phase 0 branch base. The generated source of truth is `fused-organism/api/ui-public-api.json` plus `fused-organism/api/UI-PUBLIC-API.md`; export classifications are in `EXPORT_CLASSIFICATION.csv`.

## Verified inventory

- The current API manifest records 1,455 public export-entry occurrences across the root and subpath entry points, representing 733 distinct names (712 at the root entry). The provided baseline claim of 1,473 export names differs by 18 from the current manifest. Stability counts do match the supplied claim: 36 stable, 1,288 beta, 131 experimental (1,455 total). The audit does not silently reconcile this discrepancy.
- TLPS uses the reported core controls Button, Input, NativeSelect, Textarea, Disclosure, Checkbox, PasswordInput, Select, DataTable and EmptyState, plus `ThemeStyle`, `tlpsV2Theme`, and the style engine. Its app-owned CSS is inventoried separately below; this checkout is read-only.
- Film-oriented exports remain mixed into `@maataa/ui`; the source inventory and selected package facades are tracked in the export CSV and `@maataa/film` package. This first cut preserves source compatibility and root imports; it does not physically relocate tightly coupled source files whose imports cross the existing category barrels.
- Experimental map, finance, logistics, culture and Web3 exports are treated as `labs` for product discovery. This is a migration classification, not a removal decision.
- No export is classified `remove` without duplicate/dead-code evidence. Repeated names across subpath entries are overlapping public entry points, not proof of duplicate implementations.

## Classification method and uncertainty

The CSV contains one row per actual manifest entry. Film and event classifications use explicit domain-name patterns, experimental API status defaults to labs, and remaining entries default to core. This is suitable as an adoption baseline, not an automated source-ownership proof. The `remove` category is intentionally empty until consumer and implementation evidence supports a removal. Names matching the heuristics should be reviewed before a package-boundary release.

## TLPS CSS observation (read-only)

The TLPS `app/` and `components/` CSS inventory contains 19,913 lines across `.css` and `.module.css` files (read-only `wc -l` on 2026-12-09). The earlier 10,312 figure counted only `app/globals.css`, and the supplied ~12,900 estimate was low against this checkout. Phase 0 did not change TLPS source.

## Package purpose inventory

See [`PACKAGES.md`](./PACKAGES.md) for each existing package, its purpose and direct consumer evidence where available.
