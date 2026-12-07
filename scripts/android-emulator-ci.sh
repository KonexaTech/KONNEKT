#!/usr/bin/env bash
set -euo pipefail
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:?Android SDK is required}}"
SDKMANAGER="$SDK/cmdline-tools/latest/bin/sdkmanager"
AVDMANAGER="$SDK/cmdline-tools/latest/bin/avdmanager"
export ADB="$SDK/platform-tools/adb"
export ANDROID_SERIAL=emulator-5554
export ANDROID_AVD_HOME="$RUNNER_TEMP/konnekt-emulator-avds"
mkdir -p "$ANDROID_AVD_HOME" "$RUNNER_TEMP/konnekt-emulator-baseline"
chmod 700 "$ANDROID_AVD_HOME"
EVIDENCE_DIR="$GITHUB_WORKSPACE/android/app/build/outputs/apk/debug"
APK="$EVIDENCE_DIR/app-debug.apk"
METADATA="$EVIDENCE_DIR/apk-evidence.json"
export APKSIGNER="$(find "$SDK/build-tools" -type f -name apksigner | sort -V | tail -1)"
export AAPT="$(find "$SDK/build-tools" -type f -name aapt | sort -V | tail -1)"
test -x "$APKSIGNER" && test -x "$AAPT"
test -s "$APK" && test -s "$METADATA"
# Free ephemeral GitHub Linux runner only. No hosted device service or live accounts.
test -e /dev/kvm
python3 - "$SDKMANAGER" <<'PY'
import subprocess,sys
subprocess.run([sys.argv[1],'--licenses'],input='y\n'*100,text=True,stdout=subprocess.DEVNULL,check=True)
PY
"$SDKMANAGER" --list > "$RUNNER_TEMP/konnekt-sdk-packages.txt"
IMAGE='system-images;android-26;google_apis;x86_64'
if ! grep -Fq "$IMAGE" "$RUNNER_TEMP/konnekt-sdk-packages.txt"; then
  IMAGE='system-images;android-26;google_apis;x86'
fi
# Both choices are official Android8 images; never substitute a newer API silently.
grep -Fq "$IMAGE" "$RUNNER_TEMP/konnekt-sdk-packages.txt"
"$SDKMANAGER" 'platform-tools' 'emulator' "$IMAGE"
BASELINE_ARGS=()
BASELINE_DIR="$RUNNER_TEMP/konnekt-emulator-baseline"
# Immutable historical artifact is independently pinned by APK checksum, source,
# package and signer in the Node verifier. Never install an unverified download.
if gh api "repos/$GITHUB_REPOSITORY/actions/artifacts/14891625629/zip?acceptance_run=$GITHUB_RUN_ID" > "$BASELINE_DIR/archive.zip" 2> "$BASELINE_DIR/download-error.log"; then
  if python3 - "$BASELINE_DIR" <<'PY'
import pathlib,sys,zipfile
folder=pathlib.Path(sys.argv[1])
with zipfile.ZipFile(folder/'archive.zip') as archive:
 names=archive.namelist()
 if sorted(names)!=['apk-evidence.json','app-debug.apk']:raise SystemExit('Unexpected historical artifact entries')
 for name in names:
  if archive.getinfo(name).file_size>20*1024*1024:raise SystemExit('Historical entry too large')
  (folder/name).write_bytes(archive.read(name))
PY
  then
    BASELINE_ARGS=("$BASELINE_DIR/app-debug.apk" "$BASELINE_DIR/apk-evidence.json")
  else
    echo 'Upgrade baseline archive refused; upgrade will be explicitly BLOCKED.'
  fi
else
  echo 'Previous signed artifact unavailable; upgrade will be explicitly BLOCKED.'
fi
unset GH_TOKEN
EMULATOR_PID=''
stop_emulator() {
  "$ADB" -s "$ANDROID_SERIAL" emu kill >/dev/null 2>&1 || true
  if test -n "$EMULATOR_PID"; then
    kill "$EMULATOR_PID" >/dev/null 2>&1 || true
    wait "$EMULATOR_PID" >/dev/null 2>&1 || true
  fi
  EMULATOR_PID=''
}
trap stop_emulator EXIT
for PHASE in fresh upgrade; do
  # Separate newly-created AVDs: never uninstall/clear data to conceal an update failure.
  # Use a separate console/ADB pair as the previous emulator may still be
  # releasing its sockets after its launcher has exited.
  EMULATOR_PORT=5554
  if test "$PHASE" = upgrade; then EMULATOR_PORT=5556; fi
  export ANDROID_SERIAL="emulator-$EMULATOR_PORT"
  NAME="konnekt-$PHASE-api26"
  printf 'no\n' | "$AVDMANAGER" create avd --name "$NAME" --package "$IMAGE" --device pixel
  # Runner device permissions can be reset after an emulator shuts down.
  # Grant only this ephemeral runner user access before each independent AVD.
  sudo setfacl -m "u:$(id -un):rw" /dev/kvm
  test -r /dev/kvm && test -w /dev/kvm
  "$SDK/emulator/emulator" -avd "$NAME" -port "$EMULATOR_PORT" -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -camera-back none -camera-front none > "$RUNNER_TEMP/konnekt-$PHASE-emulator.log" 2>&1 &
  EMULATOR_PID=$!
  BOOTED=0
  for attempt in $(seq 1 180); do
    if ! kill -0 "$EMULATOR_PID" 2>/dev/null; then break; fi
    if test "$("$ADB" -s "$ANDROID_SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1; then BOOTED=1; break; fi
    sleep 2
  done
  if test "$BOOTED" != 1; then
    echo "API26 $PHASE emulator failed to boot; no installation acceptance claimed."
    tail -n 80 "$RUNNER_TEMP/konnekt-$PHASE-emulator.log"
    exit 1
  fi
  "$ADB" -s "$ANDROID_SERIAL" shell input keyevent 82
  "$ADB" -s "$ANDROID_SERIAL" shell settings put global window_animation_scale 0
  "$ADB" -s "$ANDROID_SERIAL" shell settings put global transition_animation_scale 0
  "$ADB" -s "$ANDROID_SERIAL" shell settings put global animator_duration_scale 0
  if test "$PHASE" = fresh; then
    node scripts/android-emulator-acceptance.mjs fresh "$APK" "$METADATA" "$EVIDENCE_DIR/android-emulator-fresh.json"
  else
    node scripts/android-emulator-acceptance.mjs upgrade "$APK" "$METADATA" "$EVIDENCE_DIR/android-emulator-upgrade.json" "${BASELINE_ARGS[@]}"
  fi
  stop_emulator
  "$AVDMANAGER" delete avd --name "$NAME"
done
