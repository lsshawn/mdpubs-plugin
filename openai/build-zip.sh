#!/bin/sh
# Build mdpubs-openai.zip for platform.openai.com/plugins. Usage: openai/build-zip.sh <demo video URL>
set -eu
demo="${1:?usage: openai/build-zip.sh <demo video URL>}"
cd "$(dirname "$0")"
tmp=$(mktemp -d)
cp -r mcp.json assets "$tmp/"
sed "s#__DEMO_URL__#$demo#" plugin.json > "$tmp/plugin.json"
rm -f ../mdpubs-openai.zip
(cd "$tmp" && zip -qr "$OLDPWD/../mdpubs-openai.zip" plugin.json mcp.json assets)
rm -rf "$tmp"
echo "Built $(cd .. && pwd)/mdpubs-openai.zip"
