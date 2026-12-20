#!/bin/zsh
# Builds the dev app, installs it on the running emulator or connected phone, and opens it.
set -e
cd "$(dirname "$0")/.."
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
ADB="${ANDROID_HOME:-$HOME/Library/Android/sdk}/platform-tools/adb"
PKG=app.onlyfollowing.dev
./gradlew assembleDebug -q --console=plain
"$ADB" wait-for-device
"$ADB" install -r app/build/outputs/apk/debug/app-debug.apk >/dev/null
"$ADB" shell am force-stop $PKG
"$ADB" shell am start -n $PKG/app.onlyfollowing.MainActivity >/dev/null
echo "Installed and opened."
