# API stability policy

- **Stable:** semver-protected API. Breaking changes require a major version and migration path.
- **Beta:** may change in a minor version; every change requires a changelog entry and an affected-consumer check.
- **Experimental:** new development belongs only in `@maataa/labs`. During migration, historical `@maataa/ui` names remain compatibility re-exports for one minor version and carry a deprecation notice; they are not a supported place for new experimental work.

The existing 36 stable exports keep their current policy. The 1,288 beta and 131 experimental entry classifications are preserved as generated evidence. The product-domain classification is separate from stability: an export can be beta and belong to film or events.
