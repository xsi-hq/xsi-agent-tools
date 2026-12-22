# Publishing @xsi-ai/x402 (npm + JSR)

Status 2026-12-22: version 0.1.0 ready in-repo, offline tests 9/9, listed
prices re-verified exact against the live free 402 for all 14 tools.
Not yet published: npm `@xsi-ai/x402` = 404, npm org `xsi-ai` = 404,
JSR `@xsi-ai/x402` = 404, JSR scope `@xsi-ai` = 404. Nothing is reserved;
whoever creates the scope/org first owns the name.

Workflows (manual only, OIDC, no stored secret):
`.github/workflows/publish-sdk.yml` — `workflow_dispatch`, dry-run unless
`confirm_publish` is ticked, publish jobs run from `main` only behind the
GitHub environments `npm` / `jsr` and the quality gate.

## One-time setup (package owner, browser)

1. npm: create the account and org `xsi-ai` on npmjs.com (scope `@xsi-ai`),
   enable 2FA (authenticator app). Free for public packages.
2. JSR: sign in on jsr.io with GitHub, create scope `@xsi-ai`, create
   package `x402`, then in the package settings link GitHub repository
   `xsi-hq/xsi-agent-tools` and enable OIDC-only publishing. The first JSR
   version can then come from GitHub Actions with no token.
3. GitHub: create environments `npm` and `jsr`
   (repo Settings → Environments) with a required reviewer.
4. npm first publish caveat: a trusted publisher can only be attached to a
   package that already exists on npmjs.com — there is no pending-publisher
   equivalent. So publish 0.1.0 once manually from a logged-in machine
   (`cd packages/x402-client && npm publish --access public`, 2FA prompt;
   no provenance on a manual publish), or stage it
   (`npm stage publish`, then approve with 2FA). Then, in the package
   settings on npmjs.com → Trusted Publisher → GitHub Actions, enter
   exactly: organization `xsi-hq`, repository `xsi-agent-tools`, workflow
   filename `publish-sdk.yml`, environment `npm`, and enable the allowed
   action `npm publish` (new configurations only allow
   `npm stage publish` by default). Run the first OIDC publish within
   48 hours of configuring it, or the configuration expires. Afterwards
   set publishing access to require 2FA and disallow tokens.

## Release (after setup)

Bump `version` in both `package.json` and `jsr.json`, merge to `main`
(quality verdict PASS for the content SHA), then Actions →
"Publish @xsi-ai/x402 SDK (npm + JSR)" → Run workflow on `main`: first run
unticked (tests + `npm pack --dry-run` + JSR dry-run), then run again with
`confirm_publish` ticked and approve the `npm` / `jsr` environments.
npm provenance is generated automatically under trusted publishing
(public package + public repo); JSR provenance is generated for GitHub
Actions OIDC publishes. Verify afterwards: registry pages show 0.1.0,
`npm audit signatures` in a scratch project verifies the attestation.
