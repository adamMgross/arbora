# Arbora on servr

The iMac serves Arbora at https://arbora.tailcf72eb.ts.net/ through Tailscale Funnel. Compose passes `SERVR_ORIGIN` to the Astro build as `SITE` and sets `BASE_PATH=/`. Nginx serves the built files on port 8080.

`deploy/nginx.conf` is the one home of the security headers. The browser tests read it and serve the build under the same policy, and any test fails on a policy violation. A page that needs a new outside origin, an inline script, or an inline handler needs a policy change first ([decision 0016](../docs/decisions/0016-a-strict-content-security-policy.md)).

Both base images in `deploy/Dockerfile` are pinned by digest, so security updates arrive only when someone moves the pin. To move one, run `docker pull` on the tag, read the digest with `docker image inspect --format '{{.RepoDigests}}'`, replace it, and repeat the checks below.

## Verify locally

Use Node 22 as in `.node-version` and Docker Compose. From the repository root, run the GitHub CI gate, which checks both root and subpath builds, and build a test image with an example origin.

```sh
npm ci
npx playwright install chromium
npm run ci
SERVR_ORIGIN=https://arbora.example.ts.net docker compose -f deploy/compose.yaml build app
```

Start the image in a disposable Compose project with a loopback port. `--wait` uses the health check from `compose.yaml`. The smoke test verifies HTTP routes, the security headers, the build origin, and real CSS, JavaScript, and WebP assets.

```sh
(
  set -eu
  override=$(mktemp)
  project="arbora-smoke-$$"
  candidate() {
    docker compose -p "$project" -f deploy/compose.yaml -f "$override" "$@"
  }
  cleanup() {
    candidate down
    rm -f "$override"
  }
  trap cleanup EXIT
  cat > "$override" <<'YAML'
services:
  app:
    image: arbora-app:latest
    ports: ["127.0.0.1::8080"]
YAML
  candidate up --no-build --pull never --wait --wait-timeout 30 app
  address=$(candidate port app 8080)
  node deploy/verify-container.mjs "http://$address" https://arbora.example.ts.net
)
```

## Release from either development machine

Run `npm run ci`, commit on `main` and push. The iMac deploys the tip within about a minute, and no release approval is needed. To deploy without waiting for the poll, use `ship` from a clean Arbora checkout, then verify the revision and public routes. Shipping pushes `main` to GitHub and deploys the same commit on the iMac. GitHub runs CI on pushes to `main` and pull requests targeting it.

```sh
SERVR_TOOL="$HOME/projects/servr"
uv run --project "$SERVR_TOOL" servr ship arbora
uv run --project "$SERVR_TOOL" servr status
ORIGIN=https://arbora.tailcf72eb.ts.net
node deploy/verify-container.mjs "$ORIGIN" "$ORIGIN"
```

Compare the healthy revision in status with the SHA reported by `ship`. For a failed deployment, use the guarded retry that `ship` prints. To roll back, set `PREVIOUS_SHA` to the full previous revision from the deployment log and run `uv run --project "$SERVR_TOOL" servr deploy arbora "$PREVIOUS_SHA"`. Then repeat the status and route checks. [servr release runbook](https://github.com/adamMgross/servr/blob/main/docs/runbooks/releases.md)
