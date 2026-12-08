# Initial verification and integration order

## Mac baseline
1. Open the upstream signed Apple Silicon app from the official GitHub release. No cloud account or paid keys are required for basic local use.
2. Run the read-only preflight with `bash studio-development/mac-readiness.sh`. Review the indicated tooling and memory before installing anything.
3. Use the app's local model manager to select a commercially suitable model that fits available memory. Record model version, license, and generation time.
4. Generate a simple original apparel concept; verify the saved image and chat locally. Repeat with the network disconnected after required model downloads.
5. Record the result and any failed features. Do not assume Mac supports all Windows/Linux generation lanes.

## Source checkout
- Use the `nine-authority-studio` branch of this fork.
- Install dependencies with `npm ci --ignore-scripts --no-audit --no-fund`; inspect required scripts before enabling them.
- Run `npm run typecheck`, `npm test`, and `npm run build`. For native builds follow CONTRIBUTING.md, including the real sidecar build and matching architecture.
- Do not replace or modify the creative engine during baseline validation.

## Staged development integrations
1. Spec Kit: trial a single feature spec and acceptance test.
2. Superpowers: trial planning and test-first workflows; do not install unreviewed hooks.
3. Graphify: trial against source-only checkout; exclude private material and credentials.
4. gstack: trial review and QA on the test feature, not account-wide automation.
5. Context7: optional public documentation lookups within the free allowance.
6. Firecrawl: evaluate separate local service with permitted public sources; no paid API.
7. n8n: optional separate internal service only after license and scope review.

One integration at a time. Record version, license, upstream commit, install steps, network dependencies, costs, tests, and rollback steps. No private brand records belong in the public fork.
