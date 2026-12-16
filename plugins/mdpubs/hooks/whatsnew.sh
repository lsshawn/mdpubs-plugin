#!/bin/sh
# Session start: one line when mdpubs has updates you haven't seen. Silent
# otherwise, and on any error. Looks once a day at most. The first run only
# records today's newest update, so a new install doesn't get the backlog.
# Same marker file as `mdpubs whatsnew`, which marks updates seen.
ORIGIN="${MDPUBS_ORIGIN:-https://mdpubs.com}"
DIR="${XDG_CONFIG_HOME:-$HOME/.config}/mdpubs"
SEEN="$DIR/last-update"
CHECKED="$DIR/whatsnew-checked"
today=$(date +%Y-%m-%d)

[ "$(cat "$CHECKED" 2>/dev/null)" = "$today" ] && exit 0
mkdir -p "$DIR" 2>/dev/null || exit 0
feed=$(curl -fsS --max-time 4 "$ORIGIN/updates.md" 2>/dev/null) || exit 0
printf '%s\n' "$today" > "$CHECKED"

newest=$(printf '%s\n' "$feed" | sed -n 's/^## \([0-9-]\{10\}\): .*/\1/p' | sort -r | head -n 1)
[ -n "$newest" ] || exit 0
seen=$(cat "$SEEN" 2>/dev/null)
if [ -z "$seen" ]; then
	printf '%s\n' "$newest" > "$SEEN"
	exit 0
fi

n=$(printf '%s\n' "$feed" | awk -v seen="$seen" '/^## [0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]: / { if (substr($2, 1, 10) > seen) n++ } END { print n + 0 }')
[ "$n" -gt 0 ] || exit 0
[ "$n" = 1 ] && what="1 mdpubs update" || what="$n mdpubs updates"

printf '{"systemMessage":"%s since you last looked. Ask Claude what'"'"'s new in mdpubs to read them.","hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"There are %s the user has not seen. If they ask what is new in mdpubs, run `mdpubs whatsnew` (or read %s/updates.md if the CLI is missing) and say in a line or two what each means for them. Do not bring it up otherwise."}}\n' "$what" "$what" "$ORIGIN"
