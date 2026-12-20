# Publishing xsi-ai-x402 (PyPI)

Status 2026-12-20: package ready in-repo (version 0.1.0, offline tests,
live unpaid 402 quotes verified exact for all 8 tools). Not yet published:
`pypi.org/pypi/xsi-ai-x402/json` = 404 on 2026-12-20.

## One-time setup (package owner, browser)

1. Create / sign in to a PyPI account, enable 2FA.
2. Preferred: PyPI Trusted Publishing (OIDC, no stored secret). On PyPI,
   add a pending publisher: project `xsi-ai-x402`, owner `xsi-hq`,
   repository `xsi-agent-tools`, workflow `publish-pypi.yml`,
   environment `pypi`.
3. Add `.github/workflows/publish-pypi.yml` (YAML below) — the GitHub App
   used by automation lacks the `workflows` permission (403 on
   2026-12-20, same blocker as the npm/JSR workflow), so this file must be
   committed by a human/admin or after granting that permission.
4. Manual alternative for the first release only, from this directory:
   `python -m pip install build twine && python -m build && twine upload dist/*`
   (API token created on PyPI, never committed).

## Release

Bump `version` in `pyproject.toml` and `__version__` in
`src/xsi_ai_x402/__init__.py`, merge to `main`, tag
`x402-client-python-v<version>`, push the tag. The workflow re-runs
offline tests, checks tag == package version, builds sdist+wheel and
publishes via Trusted Publishing.

## Workflow file to add: `.github/workflows/publish-pypi.yml`

```yaml
name: Publish xsi-ai-x402 to PyPI

on:
  push:
    tags: ["x402-client-python-v*"]

jobs:
  publish:
    runs-on: ubuntu-latest
    environment: pypi
    permissions:
      id-token: write
      contents: read
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - name: Offline tests
        working-directory: packages/x402-client-python
        run: python -m unittest discover -s tests -v
      - name: Tag matches package version
        working-directory: packages/x402-client-python
        run: |
          set -euo pipefail
          tag="${GITHUB_REF_NAME#x402-client-python-v}"
          pkg="$(python -c "import tomllib;print(tomllib.load(open('pyproject.toml','rb'))['project']['version'])")"
          [ "$tag" = "$pkg" ] || { echo "tag $tag != pyproject $pkg"; exit 1; }
      - name: Build sdist and wheel
        working-directory: packages/x402-client-python
        run: |
          python -m pip install --upgrade build
          python -m build
      - name: Publish to PyPI (Trusted Publishing OIDC)
        uses: pypa/gh-action-pypi-publish@release/v1
        with:
          packages-dir: packages/x402-client-python/dist
```
