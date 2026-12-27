#!/bin/sh
# Buduje aplikację do dist/. Do środka trafia tylko to, co jest w kroku „pliki”.
set -e
cd "$(dirname "$0")/.."
APP_NAME="Messenger Mac Free App"
BUNDLE_ID=io.github.jsenko24.messenger-mac-free-app
ICON="$PWD/assets/icon.png"
LOGO="$PWD/assets/logo.png"
# Własne ustawienia budowania (nazwa, ikona, podpis). Tego pliku nie ma w repozytorium.
[ -f signing/local.sh ] && [ -z "$PUBLIC" ] && . signing/local.sh
ARCH=${ARCH:-universal}
[ -f "$ICON" ] || npx electron scripts/icon.js

W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
mkdir -p "$W/icon.iconset" "$W/app/assets"
for s in 16 32 128 256 512; do
  sips -z $s $s "$ICON" --out "$W/icon.iconset/icon_${s}x${s}.png" >/dev/null
  sips -z $((s*2)) $((s*2)) "$ICON" --out "$W/icon.iconset/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$W/icon.iconset" -o "$W/icon.icns"
cat > "$W/extend.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>NSCameraUsageDescription</key><string>Kamera jest potrzebna do rozmów wideo i zdjęć w czacie.</string>
<key>NSMicrophoneUsageDescription</key><string>Mikrofon jest potrzebny do rozmów i wiadomości głosowych.</string>
<key>NSAudioCaptureUsageDescription</key><string>Dźwięk systemu jest potrzebny przy udostępnianiu ekranu.</string>
<key>CFBundleDevelopmentRegion</key><string>pl</string>
</dict></plist>
P

# pliki
cp -R src LICENSE "$W/app/"
cp "$LOGO" "$W/app/assets/logo.png"
node -e 'const p=require("./package.json");const {name,version,description,license,main}=p;require("fs").writeFileSync(process.argv[1],JSON.stringify({name,productName:process.argv[2],version,description,license,main}))' "$W/app/package.json" "$APP_NAME"

npx electron-packager "$W/app" "$APP_NAME" --platform=darwin --arch="$ARCH" ${ELECTRON_ZIPS:+--electron-zip-dir="$ELECTRON_ZIPS"} --out=dist --overwrite \
  --electron-version="$(node -p 'require("electron/package.json").version')" --no-prune \
  --icon="$W/icon.icns" --app-bundle-id="$BUNDLE_ID" --app-category-type=public.app-category.social-networking \
  --extend-info="$W/extend.plist"
APP="dist/$APP_NAME-darwin-$ARCH/$APP_NAME.app"
cp sounds/*.aiff "$APP/Contents/Resources/"
# Stały podpis: macOS pamięta zgodę na kamerę i mikrofon także po aktualizacji.
if [ -f "$KEYCHAIN" ]; then
  security unlock-keychain -p "$KEYCHAIN_PASS" "$KEYCHAIN"
  codesign --force --deep --keychain "$KEYCHAIN" --sign "$SIGN_ID" "$APP"
else
  codesign --force --deep --sign - "$APP"
fi
codesign --verify --deep --strict "$APP" && echo "OK $APP"
