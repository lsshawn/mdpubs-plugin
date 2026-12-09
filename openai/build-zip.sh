#!/bin/sh
# Build mdpubs-openai.zip for platform.openai.com/plugins (ChatGPT uses the MCP server, not the CLI).
set -eu
cd "$(dirname "$0")"
rm -f ../mdpubs-openai.zip
zip -qr ../mdpubs-openai.zip plugin.json mcp.json assets
echo "Built $(cd .. && pwd)/mdpubs-openai.zip"
