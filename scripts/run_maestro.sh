#!/usr/bin/env bash
set -euo pipefail
adb install -r Restora-android.apk
export PATH="$HOME/.maestro/bin:$PATH"
mkdir -p .maestro/results
maestro test --format JUNIT --output .maestro/results/guest-sign-in.xml --test-output-dir .maestro/results/guest .maestro/flows/guest-sign-in.yaml

if [ -n "$E2E_EMAIL" ] && [ -n "$E2E_PASSWORD" ]; then
  adb logcat -b crash -c
  maestro test --format JUNIT --output .maestro/results/authenticated-orders.xml --test-output-dir .maestro/results/authenticated \
    -e E2E_EMAIL="$E2E_EMAIL" \
    -e E2E_PASSWORD="$E2E_PASSWORD" \
    .maestro/flows/authenticated-orders.yaml || {
      # Never emit a signed-in hierarchy, screenshots, credentials or server response.
      # Only report fixed markers. Android crash logs can contain sensitive data.
      adb logcat -b crash -d | python3 -c '
import sys
log = sys.stdin.read()
if ">>> app.restora.live <<<" in log or "Process: app.restora.live," in log:
    print("Restora crashed during the authenticated flow")
    for marker in ("SIGSEGV", "libhermesvm.so", "gwp_asan", "android_unsafe_frame_pointer_chase", "FATAL EXCEPTION"):
        if marker in log:
            print("Crash marker:", marker)
'
      adb exec-out uiautomator dump /dev/tty | python3 -c '
import sys
screen = sys.stdin.read().lower()
for marker in ("every order, every guest", "auth-email", "auth-submit", "order-new", "order-discard", "order-add-customer", "invalid email or password", "incorrect email or password", "network request failed", "could not connect", "check your email", "choose a restaurant", "welcome back to restora", "signing in"):
    if marker in screen:
        print("Visible UI marker:", marker)
'
      exit 1
    }
elif [ "$REQUIRE_AUTHENTICATED" = "true" ]; then
  echo "::error::Authenticated Maestro flow was required but credentials were not supplied."
  exit 1
else
  echo "::notice::Authenticated Maestro flow skipped; configure RESTORA_E2E_EMAIL and RESTORA_E2E_PASSWORD to enable it."
fi
