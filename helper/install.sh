#!/bin/sh
# One-time Magpie helper setup for macOS / Linux.
set -e
cd "$(dirname "$0")"
[ -d .venv ] || python3 -m venv .venv
.venv/bin/python -m pip install -U "yt-dlp[default]"
chmod +x magpie-host.sh
HOST_PATH="$(pwd)/magpie-host.sh"
MANIFEST='{"name":"com.magpie.helper","description":"Magpie local download helper","path":"'"$HOST_PATH"'","type":"stdio","allowed_origins":["chrome-extension://heffdgmdkkgclkdlijfafolegpcmcjoa/"]}'
case "$(uname)" in
  Darwin)
    DIR="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts" ;;
  *)
    DIR="$HOME/.config/google-chrome/NativeMessagingHosts" ;;
esac
mkdir -p "$DIR"
printf '%s\n' "$MANIFEST" > "$DIR/com.magpie.helper.json"
echo "Magpie helper installed: $DIR/com.magpie.helper.json"
echo "Reload Magpie at chrome://extensions (restart Chrome once if it was open), then just use Magpie."
