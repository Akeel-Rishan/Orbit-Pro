#!/bin/bash
set -e

source "$REACT_NATIVE_PATH/scripts/xcode/with-environment.sh"

case "$CONFIGURATION:$PRODUCT_BUNDLE_IDENTIFIER:$ORBIT_ENVIRONMENT:$ORBIT_BUILD_TYPE" in
  Debug:com.orbitpro.dev:development:debug)
    orbit_entry=index.js
    ;;
  Release:com.orbitpro.academic:academic-release:release)
    orbit_entry=index.academic-release.js
    if [ -n "$SKIP_BUNDLING" ]; then
      echo "error: Orbit Pro release requires its bundled entry." >&2
      exit 1
    fi
    ;;
  *)
    echo "error: Unsupported Orbit Pro iOS build configuration." >&2
    exit 1
    ;;
esac

if [ -n "$ENTRY_FILE" ] && [ "$ENTRY_FILE" != "$orbit_entry" ]; then
  echo "error: Orbit Pro entry selection is fixed by the native build." >&2
  exit 1
fi

export ENTRY_FILE="$orbit_entry"
export BUNDLE_NAME=main
exec "$REACT_NATIVE_PATH/scripts/react-native-xcode.sh"
