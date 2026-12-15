# Arbora on servr

The iMac serves Arbora at https://arbora.tailcf72eb.ts.net/ through Tailscale Funnel. Compose passes `SERVR_ORIGIN` to the Astro build as `SITE` and sets `BASE_PATH=/`. Nginx serves the built files on port 8080.

## Verify locally

Use Node 22 as in `.node-version` and Docker Compose. From the repository root, run the GitHub CI gate, which checks both root and subpath builds, and build a test image with an example origin.

```sh
npm ci
npx playwright install chromium
npm run ci
SERVR_ORIGIN=https://arbora.example.ts.net docker compose -f deploy/compose.yaml build app
```

Start the image in a disposable Compose project with a loopback port. `--wait` uses the health check from `compose.yaml`. The smoke test verifies HTTP routes, the build origin, and real CSS, JavaScript, and WebP assets.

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

For an authorized public release, run `npm run ci`, commit the release on `main`, and make sure the Arbora checkout is clean. Set `SERVR_TOOL` to the local servr checkout.

| Development machine | Command |
|---|---|
| Laptop | `SERVR_TOOL="$HOME/projects/servr"` |
| iMac | `SERVR_TOOL="$HOME/servr"` |

From the Arbora checkout, ship the commit and verify its revision and public routes. Shipping pushes `main` to GitHub and deploys the same commit on the iMac. GitHub runs CI on pushes to `main` and pull requests targeting it.

```sh
uv run --project "$SERVR_TOOL" servr ship arbora
uv run --project "$SERVR_TOOL" servr status
ORIGIN=https://arbora.tailcf72eb.ts.net
node deploy/verify-container.mjs "$ORIGIN" "$ORIGIN"
```

Compare the healthy revision in status with the SHA reported by `ship`. For a failed deployment, use the guarded retry that `ship` prints. To roll back, set `PREVIOUS_SHA` to the full previous revision from the deployment log and run `uv run --project "$SERVR_TOOL" servr deploy arbora "$PREVIOUS_SHA"`. Then repeat the status and route checks. [servr release runbook](https://github.com/adamMgross/servr/blob/main/docs/runbooks/releases.md)
