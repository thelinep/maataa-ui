# Package map

| Package                         | Purpose                                                          | Product use in this checkout                                                          |
| ------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `@maataa/tokens`                | Theme data, semantic tokens and shared layout scales.            | Used by primitives and UI.                                                            |
| `@maataa/primitives`            | Stable layout, form and interaction primitives.                  | Used by `@maataa/ui`; shared consumers are intended.                                  |
| `@maataa/ui`                    | Existing domain-neutral and legacy visual component surface.     | Used by MAATAA demo surfaces and vendored by TLPS; still contains domain exports.     |
| `@maataa/shell`                 | Product-neutral application frame and navigation contracts.      | New in Phase 1; exercised by shell-reference.                                         |
| `@maataa/film`                  | Film/production exports identified by the classification ledger. | New compatibility facade; source relocation remains open.                             |
| `@maataa/events`                | Reserved event domain package.                                   | Empty scaffold; NEVO migration is later.                                              |
| `@maataa/labs`                  | Experimental/esoteric export surface.                            | New compatibility facade; source relocation remains open.                             |
| `@maataa/core`                  | Domain model/kernel foundation.                                  | Internal kernel; no app-level direct consumer found in the audited package manifests. |
| `@maataa/contracts`             | Shared contract schemas and compatibility surfaces.              | Used by governance, registry and adapters.                                            |
| `@maataa/registry`              | Component and capability registry.                               | Consumed by API/stability generators and demos.                                       |
| `@maataa/renderer`              | Rendering orchestration and host adapters.                       | No product package direct dependency found in the current manifests.                  |
| `@maataa/react`                 | React bindings for the kernel contracts.                         | Used by MAATAA visual integrations.                                                   |
| `@maataa/ai`                    | Provider-neutral AI orchestration contracts.                     | Optional; no evidence that TLPS or NEVO uses it as a runtime dependency.              |
| `@maataa/governance`            | Approval/policy decision primitives.                             | Internal integration dependency of `@maataa/ui`.                                      |
| `@maataa/control`               | Control-plane and governed operations surface.                   | Consumed by control-plane examples/apps.                                              |
| `@maataa/adapter-sdk`           | SDK contracts for product adapters.                              | Intended for external product adapters; no checked-in customer adapter package.       |
| `@maataa/testing`               | Test helpers and conformance utilities.                          | Development-only; not a runtime product dependency.                                   |
| `@maataa/recipes`               | Composition recipes and examples.                                | Example-oriented; no direct customer app dependency found.                            |
| `@maataa/domain-primitives`     | Domain-oriented primitives.                                      | TLPS package; used by its app build.                                                  |
| `@maataa/workflow-primitives`   | Workflow state components/primitives.                            | TLPS package; used by its app build.                                                  |
| `@maataa/evidence-primitives`   | Evidence and provenance controls.                                | TLPS package; used by its app build.                                                  |
| `@maataa/generative-primitives` | Generative workflow primitives.                                  | TLPS package; used by its app build.                                                  |
| `@maataa/composites`            | Composite product components.                                    | TLPS package; used by its app build.                                                  |
| `@maataa/templates`             | Product templates.                                               | TLPS package; used by its app build.                                                  |

Direct-use notes are based on package manifests and repository scripts, not a full runtime import graph. `@maataa/core`, `@maataa/renderer`, `@maataa/ai`, `@maataa/recipes`, `@maataa/adapter-sdk` and `@maataa/testing` are candidates for a later consumer/dependency audit; they are retained unchanged in this phase.
