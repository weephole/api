#!/bin/sh
# The public Weephole API with curl alone. Free, no key.
#   sh examples/curl.sh https://github.com/Uniswap/v4-core
set -eu
API="${WEEPHOLE_URL:-https://weephole.run}"
INPUT="${1:-https://github.com/Uniswap/v4-core}"

echo "== The card slug of $INPUT"
curl -sS --get "$API/v1/projects/lookup" --data-urlencode "input=$INPUT"
echo

SLUG=$(curl -sS --get "$API/v1/projects/lookup" --data-urlencode "input=$INPUT" | sed -n 's/.*"slug":"\([a-z0-9-]*\)".*/\1/p')
if [ -z "$SLUG" ]; then
  echo "No card yet. Scan it at $API first."
  exit 0
fi

echo "== Its public card"
curl -sS "$API/v1/cards/$SLUG"
echo

echo "== The three latest checks"
curl -sS "$API/v1/checks?limit=3"
echo

echo "== Its share image, saved as $SLUG.png"
curl -sS -o "$SLUG.png" -w "%{http_code} %{content_type} %{size_download} bytes\n" "$API/card/$SLUG/share.png"
