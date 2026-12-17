#!/usr/bin/env bash
set -euo pipefail
: "${ANDROID_HOME:?Missing Android SDK}" "${RUNNER_TEMP:?Missing runner temp directory}"
version=${RESTORA_NDK_VERSION:?Missing NDK revision}
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || exit 2
target="$ANDROID_HOME/ndk/$version"
valid_ndk() {
  local bin="$1/toolchains/llvm/prebuilt/linux-x86_64/bin"
  [[ -x "$bin/clang" && -x "$bin/llvm-ar" && -f "$1/source.properties" && -f "$1/build/cmake/android.toolchain.cmake" ]] &&
    [[ $(awk '$1=="Pkg.Revision"{print $3}' "$1/source.properties") == "$version" ]] &&
    "$bin/clang" --version >/dev/null && "$bin/llvm-ar" --version >/dev/null
}
if valid_ndk "$target"; then
  echo "Using verified NDK $version"
  exit 0
fi
manager="$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
if [[ ! -x "$manager" ]]; then
  manager=$(command -v sdkmanager || find "$ANDROID_HOME/cmdline-tools" -name sdkmanager -type f -executable | sort -V | tail -1)
fi
[[ -x "$manager" ]] || { echo "::error::Android SDK command-line tools missing"; exit 1; }
# A failed SDK install can leave both a bad archive and a partial package.
# Retry in a fresh SDK root and cache, preserving the runner's accepted licenses.
stage=$(mktemp -d "$RUNNER_TEMP/ndk.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT
for attempt in 1 2 3; do
  root="$stage/$attempt"
  mkdir -p "$root/user" "$root/tmp"
  cp -R "$ANDROID_HOME/licenses" "$root/"
  if ANDROID_USER_HOME="$root/user" TMPDIR="$root/tmp" "$manager" --sdk_root="$root" --install "ndk;$version" &&
      valid_ndk "$root/ndk/$version"; then
    mkdir -p "$ANDROID_HOME/ndk"
    if [[ -e "$target" ]]; then mv "$target" "$stage/invalid"; fi
    mv "$root/ndk/$version" "$target"
    valid_ndk "$target"
    exit 0
  fi
  echo "::warning::NDK $version installation failed verification (attempt $attempt/3)"
  rm -rf -- "$root"
  if ((attempt < 3)); then sleep $((attempt * 5)); fi
done
echo "::error::Unable to install a valid Android NDK $version after three attempts"
exit 1
