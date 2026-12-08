# Private package publishing

MAATAA packages are intended for private distribution under the `@maataa` scope through GitHub Packages at `https://npm.pkg.github.com`. This document records the owner-operated release process; no token is stored in this repository and no publish command was run in Phase 0/1.

Before the first publish, the owner should create a narrowly scoped GitHub token with package write access, store it in the local credential manager or CI secret store, and configure the scope registry:

```ini
@maataa:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

The release operator should verify the exact branch and clean tree, run product gates, review Changesets and independent package versions, run `npm run release:pack`, inspect the SHA-256 manifest, then publish only approved package artifacts with `npm publish`. Never put a literal token in `.npmrc`, a shell transcript, a commit, or a build log. The first publish remains owner-operated and is outside the authorized local-only scope of this task.
