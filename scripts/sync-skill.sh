#!/bin/sh
# Pull the live mdpubs skill into every copy in this repo. Run after the skill changes on mdpubs.com.
set -eu
cd "$(dirname "$0")/.."
curl -fsS "https://mdpubs.com/install/skill?via=plugin" -o plugins/mdpubs/skills/mdpubs/SKILL.md
cp plugins/mdpubs/skills/mdpubs/SKILL.md skills/mdpubs/SKILL.md
git diff --stat
