# Development foundation

Optional local-first workflow; the upstream creative runtime stays unchanged.

## Workflow
1. Write acceptance criteria before implementation (Spec Kit).
2. Plan and test changes before review (Superpowers).
3. Map dependencies locally where useful (Graphify).
4. Review the diff and record test evidence before merging (gstack).
5. Use current API documentation (Context7 free tier or official docs).

## Integration boundaries
- Keep development tooling optional and separate from the creative runtime.
- Review licenses, pin dependencies, and inspect third-party hooks before installing.
- Do not enable paid APIs by default.
- Keep private assets, customer data, vendor information and credentials outside this public repository.
- Use only authorized, platform-compliant external integrations.

## Baseline acceptance tests
- Launch on supported macOS Apple Silicon hardware.
- Generate a local image and verify local output.
- Verify original chat and image features remain functional.
- Record reproducible results before adding modules.

## Candidates (not installed)
- https://github.com/github/spec-kit
- https://github.com/obra/superpowers
- https://github.com/Graphify-Labs/graphify
- https://github.com/garrytan/gstack
- https://github.com/upstash/context7
