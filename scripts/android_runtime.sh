#!/usr/bin/env bash
set -euo pipefail
# Use committed inputs, even when prebuild has modified the checkout.
# A change outside the JS allowlist always starts a fresh Play runtime.
git ls-tree -r "${1:-HEAD}" | LC_ALL=C grep -Ev $'\t(src|shared)/[a-zA-Z0-9_./()@+-]+\\.(ts|tsx|js|jsx|css|json)$' | sha256sum | cut -c1-32
