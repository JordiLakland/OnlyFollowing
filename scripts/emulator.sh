#!/bin/zsh
# Opens the Android emulator in a window. Your Instagram session is kept between launches.
# Set AVD to use another virtual device (default: "onlyfollowing").
export ANDROID_SDK_ROOT="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
"$ANDROID_SDK_ROOT/emulator/emulator" -avd "${AVD:-onlyfollowing}" -no-audio -no-boot-anim
