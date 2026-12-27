#!/bin/sh
# Pakuje zbudowaną aplikację do dist/Messenger-Mac-Free-App.dmg i zapisuje sumę kontrolną.
set -e
cd "$(dirname "$0")/.."
APP="dist/Messenger Mac Free App-darwin-${ARCH:-universal}/Messenger Mac Free App.app"
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
ditto "$APP" "$W/Messenger Mac Free App.app"
ln -s /Applications "$W/Applications"
rm -f dist/Messenger-Mac-Free-App.dmg
hdiutil create -quiet -volname "Messenger Mac Free App" -srcfolder "$W" -format ULFO dist/Messenger-Mac-Free-App.dmg
cd dist && shasum -a 256 Messenger-Mac-Free-App.dmg | tee Messenger-Mac-Free-App.dmg.sha256
