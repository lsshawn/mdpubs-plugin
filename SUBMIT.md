# Directory submissions

Both directories take submissions only through their web portals, signed in
as you. Everything they ask for is below.

## Shared answers

- Name: mdpubs
- Developer: Cupbots OÜ
- Short description (30 chars max): E-sign proposals from your AI
- Description: Write a proposal, quote or agreement and publish it with mdpubs. Your client opens the link and signs with a thumb: no account, no app. Ask who has signed, and read and answer the comments clients leave on the document.
- Category: Productivity
- Website: https://mdpubs.com
- Support: https://mdpubs.com (contact hello@cupbots.com)
- Privacy policy: https://mdpubs.com/privacy
- Terms: https://mdpubs.com/terms
- Icon: plugins/mdpubs/.claude-plugin/icon.png (512x512 PNG)
- Data handling: stores the documents the user publishes, signer and commenter
  details (name, email, IP, approximate location, user agent), and hashed access
  tokens. No AI training, no data sales. Hosted on Cloudflare and Turso (AWS
  Ireland, EU).

## Anthropic (Claude)

1. https://claude.ai/directory/manage, then Submit new, then Plugin bundle.
2. Repository: https://github.com/lsshawn/mdpubs-plugin, plugin path `plugins/mdpubs`.
3. Contact email: hello@cupbots.com. Answer the data-handling questions from above.

Check first: `claude plugin validate plugins/mdpubs --profile directory`.

## OpenAI (ChatGPT and Codex directory)

ChatGPT can't run the CLI, so this package is the MCP server at
https://mdpubs.com/mcp (OAuth with dynamic client registration).

1. `openai/build-zip.sh <demo video URL>`, then upload `mdpubs-openai.zip` at
   https://platform.openai.com/plugins (Upload new or existing plugin).
2. Domain check: copy the token the portal gives you, then from mdpubs-ui run
   `npx wrangler secret put OPENAI_APPS_CHALLENGE` and paste it. mdpubs.com
   serves it at https://mdpubs.com/.well-known/openai-apps-challenge.
3. Reviewer account: the reviewer signs in with Google at https://mdpubs.com,
   so no password or MFA is involved. Publishing needs an active plan: give
   that account a free plan before you submit.
4. Demo video: https://img.mdpubs.com/demo/mdpubs-mcp-demo.mp4 (already in
   the ZIP). Re-record with `node openai/record-demo.mjs`, which drives the live
   MCP server and the client's browser.
5. Reviewer sign-in details go in the dashboard: Metadata & Skills, Review
   information, Review details, then Save details. The ZIP can't carry them.

The test cases below are already in `openai/plugin.json`.

Test cases (prompts, and what should happen):

Should use mdpubs:
1. "Turn this proposal into a document my client Sam Rivera can sign." Calls publish_document, returns a link.
2. "Has Sam signed the Acme proposal yet?" Calls list_documents, then signing_status.
3. "What comments did the client leave on the Acme proposal?" Calls list_comments.
4. "Reply to the comment about the deposit: we can do 30%, then resolve it." Calls reply_to_comment, then resolve_comment.
5. "Change the start date in the Acme proposal to 5 January and republish." Calls get_document, then publish_document with the same id.

Should not use mdpubs:
1. "What's the capital of Estonia?"
2. "Summarise this PDF for me." (no publishing asked)
3. "Write a poem about Mondays."
