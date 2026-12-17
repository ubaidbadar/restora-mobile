#!/usr/bin/env bash
set -euo pipefail
fixture=$(mktemp -d)
trap 'rm -rf -- "$fixture"' EXIT
export ANDROID_HOME="$fixture/sdk" RUNNER_TEMP="$fixture" RESTORA_NDK_VERSION=27.1.12297006
mkdir -p "$ANDROID_HOME/cmdline-tools/latest/bin" "$ANDROID_HOME/licenses" "$fixture/bin"
export PATH="$fixture/bin:$PATH"
ln -s /bin/true "$fixture/bin/sleep"
cat >"$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" <<'MOCK'
#!/usr/bin/env bash
set -eu
root=${1#--sdk_root=}
echo "$root" >> "$RUNNER_TEMP/calls"
[[ $3 == "ndk;$RESTORA_NDK_VERSION" && -d "$root/licenses" ]]
if [[ ${FAIL:-} || $root == */1 ]]; then exit 1; fi
dir="$root/ndk/$RESTORA_NDK_VERSION"
mkdir -p "$dir/build/cmake"
echo "Pkg.Revision = $RESTORA_NDK_VERSION" > "$dir/source.properties"
touch "$dir/build/cmake/android.toolchain.cmake"
if [[ $root == */2 ]]; then exit 0; fi
bin="$dir/toolchains/llvm/prebuilt/linux-x86_64/bin"
mkdir -p "$bin"
ln -s /bin/true "$bin/clang"
ln -s /bin/true "$bin/llvm-ar"
MOCK
chmod +x "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager"
target="$ANDROID_HOME/ndk/$RESTORA_NDK_VERSION"
mkdir -p "$target"
bash scripts/ensure_ndk.sh
bash scripts/ensure_ndk.sh
[[ $(sort -u "$fixture/calls" | wc -l) == 3 && $(wc -l < "$fixture/calls") == 3 ]]
rm "$target/toolchains/llvm/prebuilt/linux-x86_64/bin/clang"
if FAIL=1 bash scripts/ensure_ndk.sh >"$fixture/log"; then exit 1; fi
[[ $(wc -l < "$fixture/calls") == 6 ]]
echo 'NDK retry, validation, cache reuse and exhaustion checks passed'
