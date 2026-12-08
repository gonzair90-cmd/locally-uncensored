#!/usr/bin/env bash
# Read-only preflight; does not install anything or obtain credentials.
set -u
errors=0
check() { if command -v "$1" >/dev/null 2>&1; then printf 'OK: %s\n' "$1"; else printf 'MISSING: %s\n' "$1"; errors=$((errors+1)); fi; }
if [ "$(uname -s)" != Darwin ] || [ "$(uname -m)" != arm64 ]; then
  printf 'This preflight targets an Apple Silicon Mac.\n'
  exit 2
fi
printf 'macOS: '; sw_vers -productVersion
printf 'Memory (bytes): '; sysctl -n hw.memsize
printf 'Available disk:\n'; df -h .
major=$(sw_vers -productVersion | cut -d. -f1)
if [ "$major" -lt 14 ]; then printf 'MISSING: macOS 14 or newer\n'; errors=$((errors+1)); fi
for tool in git node npm rustc cargo cmake xcodebuild; do check "$tool"; done
if command -v node >/dev/null 2>&1; then
  node -e 'if (+process.versions.node.split(".")[0] < 22) process.exit(1)' || { printf 'MISSING: Node 22+\n'; errors=$((errors+1)); }
fi
printf 'Readiness issues: %s\n' "$errors"
[ "$errors" -eq 0 ]
