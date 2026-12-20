# Publishing @xsi-ai/x402 (npm + JSR)

Status 2026-12-20: package ready in-repo (version 0.1.0, offline tests 9/9,
live unpaid 402 quotes verified exact for all 8 tools). Not yet published:
the npm scope `@xsi-ai` and JSR scope `@xsi-ai` do not exist yet
(registry.npmjs.org/@xsi-ai%2Fx402 = 404, jsr.io/@xsi-ai/x402 = 404).

## One-time setup (package owner, browser)

1. npm: create account/org `xsi-ai` on npmjs.com (scope `@xsi-ai`), enable 2FA.
2. JSR: create scope `@xsi-ai` on jsr.io (GitHub login), create package `x402`,
   link it to GitHub repo `xsi-hq/xsi-agent-tools`.
3. Add `.github/workflows/publish-sdk.yml` (YAML below) to the repo — the
   GitHub App used by automation lacks the `workflows` permission (403 on
   2026-12-20), so this file must be committed by a human/admin or after
   granting that permission.
4. npm trusted publishing: after the first publish (or via package settings
   once the package exists), register GitHub Actions trusted publisher:
   org `xsi-hq`, repo `xsi-agent-tools`, workflow `publish-sdk.yml`.
   Until then the first publish can be manual: `cd packages/x402-client &&
   npm publish --access public` (provenance requires CI; drop `--provenance`
   locally) and `npx jsr publish`.

## Release

Bump `version` in both `package.json` and `jsr.json`, merge to `main`, then
tag `x402-client-v<version>` and push the tag. The workflow re-runs offline
tests, checks tag == package version, then publishes to npm (OIDC trusted
publishing + provenance, no stored secret) and JSR (GitHub OIDC).

## Workflow file to add: `.github/workflows/publish-sdk.yml`

```yaml
# Publishes @xsi-ai/x402 (packages/x402-client) to npm and JSR on a version tag.
# Auth is OIDC only (npm trusted publishing + JSR GitHub OIDC): no stored secret.
# One-time setup by the package owner: create the npm scope/org @xsi-ai and the
# JSR scope @xsi-ai, then register this repo + workflow as trusted publisher
# on npmjs.com (package settings) and link the package on jsr.io.
# Tag format: x402-client-v<version> matching package.json/jsr.json version.

name: Publish @xsi-ai/x402 SDK

on:
  push:
    tags: ["x402-client-v*"]

jobs:
  test:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Offline tests
        working-directory: packages/x402-client
        run: node --test "test/*.test.js"
      - name: Tag matches package version
        working-directory: packages/x402-client
        run: |
          set -euo pipefail
          tag="${GITHUB_REF_NAME#x402-client-v}"
          pkg="$(node -p "require('./package.json').version")"
          jsr="$(node -p "require('./jsr.json').version")"
          [ "$tag" = "$pkg" ] && [ "$tag" = "$jsr" ] || {
            echo "tag $tag != package.json $pkg / jsr.json $jsr"; exit 1; }

  publish-npm:
    needs: [test]
    runs-on: ubuntu-latest
    permissions:
      id-token: write
      contents: read
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          registry-url: "https://registry.npmjs.org"
      - name: npm with trusted-publishing support
        run: npm install -g npm@latest
      - name: Publish to npm (OIDC trusted publishing, provenance)
        working-directory: packages/x402-client
        run: npm publish --access public --provenance

  publish-jsr:
    needs: [test]
    runs-on: ubuntu-latest
    permissions:
      id-token: write
      contents: read
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Publish to JSR (GitHub OIDC)
        working-directory: packages/x402-client
        run: npx --yes jsr publish
```
