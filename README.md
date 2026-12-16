# mdpubs plugin

Publish a proposal, quote or agreement as a page your client signs on a phone.
Then check who has signed, and read and answer the comments they leave.

Works in Claude Code, Codex and Gemini CLI. Same skill in all three: it writes
the markdown and drives the [`mdpubs` CLI](https://mdpubs.com/install), which
it installs on first use (you log in once in your browser).

## Claude Code

```
/plugin marketplace add lsshawn/mdpubs-plugin
/plugin install mdpubs@mdpubs
```

To get updates as they ship: `/plugin`, Marketplaces, mdpubs, enable auto-update.
Or update by hand with `/plugin marketplace update mdpubs`.

When mdpubs has news you haven't seen, a new session opens with one line saying
so (checked at most once a day, silent otherwise). Ask Claude what's new to
read it; `mdpubs whatsnew` in a terminal does the same.

## Codex

```
codex plugin marketplace add lsshawn/mdpubs-plugin
```

```
codex plugin add mdpubs@mdpubs
```

Update with `codex plugin marketplace upgrade`.

## Gemini CLI

```
gemini extensions install https://github.com/lsshawn/mdpubs-plugin --auto-update
```

## Without a plugin

```
curl -fsSL https://mdpubs.com/install | sh
```

Installs the CLI and the skill for every agent on the machine. `mdpubs update`
keeps both current.

## Maintainers

The skill lives in mdpubs (`src/lib/install/SKILL.md`). After it changes there
and deploys, run `scripts/sync-skill.sh` and commit. Claude Code follows
commits. Codex and Gemini follow the version: bump it in
`plugins/mdpubs/.codex-plugin/plugin.json` and `gemini-extension.json`, then
tag a GitHub release with the same version.

`openai/` is the ChatGPT directory package (the remote MCP server at
https://mdpubs.com/mcp, OAuth with dynamic client registration). Build the ZIP
with `openai/build-zip.sh <demo video URL>` and upload it at https://platform.openai.com/plugins.
