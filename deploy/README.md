# Arbora on servr

The candidate uses contract 1 and serves static files on port 8080. Compose passes `SERVR_ORIGIN` to the Astro build as `SITE` and sets `BASE_PATH=/`. GitHub Pages builds the same content with `BASE_PATH=/arbora/` through its Deploy workflow.

## Verify locally

Use Node 22 as in `.node-version` and Docker Compose. From the repository root, run the same site gate as the Deploy workflow and build a candidate image with an example private origin.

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

## Release to the private service

The servr registry controls access. The first private deployment requires the `arbora` entry with `exposure = "tailnet"`. Once the tested revision is on GitHub and the owner has approved deployment, run `uv run servr deploy arbora <sha>` from the servr checkout. Verify the revision and health with `uv run servr status` and open the private HTTPS URL from a tailnet device.

For subsequent authorized releases, run `npm run ci`, commit the release on `main`, then run `uv run --project "$SERVR_TOOL" servr ship arbora` from this checkout, with `SERVR_TOOL` set to the path to the servr repository. Shipping pushes `main` to GitHub, which triggers the public Pages workflow, and deploys that commit to the private service. [servr release runbook](https://github.com/adamMgross/servr/blob/main/docs/runbooks/releases.md)

To roll back the private service, use `uv run servr deploy arbora <previous-sha>` with the previous revision from the servr deployment log.
