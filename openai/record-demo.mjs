// Records the OpenAI review demo: a test MCP client calling the live
// https://mdpubs.com/mcp, plus the client side in a browser. Output: video/*.webm
import { readFileSync } from 'node:fs';
import { chromium } from '/mnt/storage/projects/mdpubs/mdpubs-ui/node_modules/@playwright/test/index.mjs';

const KEY = readFileSync(process.env.HOME + '/.config/nvim/lua/plugins/ss.lua', 'utf8').match(
	/api_key = "([^"]+)"/
)[1];
const W = 1280, H = 800;

async function mcp(name, args) {
	const r = await fetch('https://mdpubs.com/mcp', {
		method: 'POST',
		headers: { 'content-type': 'application/json', 'x-api-key': KEY },
		body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })
	});
	const j = await r.json();
	if (j.error) throw new Error(JSON.stringify(j.error));
	return j.result.content[0].text;
}

const doc = (deposit) => `---
title: Website redesign for Acme Co
mdpubs-is-private: true
mdpubs-comments: public
mdpubs-signers-open:
  - Acme Co
mdpubs-sign: true
---

Rivera Studio will redesign the Acme Co website in six weeks.

## Scope

- New home page, services page and contact page
- Mobile layout for every page
- Handover of all design files

## Price

| Item | Fee (RM) |
|---|---:|
| Design and build | 12,000 |
| **Total** | **12,000** |

A ${deposit}% deposit is due when you sign. The rest is due at handover.

## Sign-off

**For Acme Co**

<!-- mdpubs-sign-here: Acme Co -->
`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const log = []; // {kind:'user'|'call'|'result'|'note', text}

function consoleHtml() {
	const items = log
		.map((m) => {
			if (m.kind === 'user') return `<div class="row user"><div class="bubble">${esc(m.text)}</div></div>`;
			if (m.kind === 'call')
				return `<div class="row"><div class="call"><span class="tag">tool call</span> <b>${esc(m.name)}</b><pre>${esc(m.args)}</pre></div></div>`;
			if (m.kind === 'result')
				return `<div class="row"><div class="result"><span class="tag ok">mdpubs.com/mcp</span><pre>${esc(m.text)}</pre></div></div>`;
			return `<div class="row"><div class="note">${esc(m.text)}</div></div>`;
		})
		.join('');
	return `<!doctype html><html><head><meta charset="utf-8"><style>
	*{box-sizing:border-box} body{margin:0;font:15px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;background:#f6f7f9;color:#111}
	header{position:sticky;top:0;background:#111;color:#fff;padding:14px 28px;display:flex;justify-content:space-between;align-items:center;z-index:2}
	header b{font-size:17px} header span{opacity:.75;font-size:13px}
	main{max-width:900px;margin:0 auto;padding:20px 28px 120px}
	.row{display:flex;margin:10px 0} .row.user{justify-content:flex-end}
	.bubble{background:#111;color:#fff;border-radius:16px 16px 4px 16px;padding:10px 14px;max-width:70%}
	.call,.result{background:#fff;border:1px solid #e3e5e8;border-radius:12px;padding:10px 14px;max-width:85%;width:100%}
	.result{border-color:#c9e7d3;background:#f3fbf6}
	pre{margin:6px 0 0;white-space:pre-wrap;font:13px/1.45 ui-monospace,Menlo,monospace;color:#333}
	.tag{display:inline-block;font-size:11px;text-transform:uppercase;letter-spacing:.04em;background:#eef0f3;border-radius:6px;padding:1px 7px;color:#555}
	.tag.ok{background:#d8f1e1;color:#16623a}
	.note{color:#666;font-style:italic;margin:4px auto}
	</style></head><body><header><b>mdpubs MCP server · demo</b><span>A test MCP client calling the live server at https://mdpubs.com/mcp</span></header><main>${items}</main>
	<script>window.scrollTo(0, document.body.scrollHeight)</script></body></html>`;
}

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: 'video', size: { width: W, height: H } } });
const p = await ctx.newPage();
const wait = (ms) => p.waitForTimeout(ms);

async function render() {
	await p.setContent(consoleHtml());
	await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
}
async function say(text) {
	log.push({ kind: 'user', text });
	await render();
	await wait(1800);
}
async function call(name, args, shown = args, maxLines = 12) {
	log.push({ kind: 'call', name, args: JSON.stringify(shown, null, 2) });
	await render();
	await wait(900);
	const out = await mcp(name, args);
	const lines = out.split('\n');
	log.push({ kind: 'result', text: lines.length > maxLines ? lines.slice(0, maxLines).join('\n') + '\n…' : out });
	await render();
	await wait(2600);
	return out;
}
async function note(text) {
	log.push({ kind: 'note', text });
	await render();
	await wait(1600);
}

// 1. Publish
await note('The user asks their AI assistant, which has the mdpubs connector, for a proposal.');
await say('Turn this into a proposal my client Acme Co can sign: website redesign, RM 12,000, 50% deposit, six weeks.');
const pub = await call(
	'publish_document',
	{ title: 'Website redesign for Acme Co', markdown: doc(50) },
	{ title: 'Website redesign for Acme Co', markdown: '---\ntitle: Website redesign for Acme Co\nmdpubs-sign: true\n...\n## Price\nA 50% deposit is due when you sign.\n...\n<!-- mdpubs-sign-here: Acme Co -->' }
);
const id = pub.match(/id: (\S+)/)[1];
const url = pub.match(/Published: (\S+)/)[1];

// 2. Client comments
await note('The client opens the link and comments on the deposit.');
await p.goto(url);
await p.waitForSelector('.mc-layer', { state: 'attached' });
await wait(1500);
const para = p.locator('article p', { hasText: 'deposit is due' });
await para.scrollIntoViewIfNeeded();
await wait(800);
let box = await para.boundingBox();
const art = await p.locator('article').boundingBox();
await p.mouse.move(art.x + art.width - 3, box.y + box.height / 2, { steps: 15 });
await p.mouse.click(art.x + art.width - 3, box.y + box.height / 2);
const comp = p.locator('.mc-column .mc-composer');
await comp.waitFor();
await comp.locator('textarea').pressSequentially('Could we do a 30% deposit instead?', { delay: 45 });
await comp.getByPlaceholder('Your name').fill('Jordan Lee');
await wait(500);
await comp.getByRole('button', { name: 'Comment' }).click();
await p.locator('.mc-note', { hasText: '30% deposit' }).waitFor();
await wait(2200);

// 3. Read comments
await say('What did Acme Co say about the proposal?');
const listed = await call('list_comments', { id });
const cid = listed.match(/\[([^\]]+)\]/)[1];

// 4. Change, republish, reply, resolve
await say('Agree to 30%: update the proposal, reply to Jordan, and resolve the comment.');
await call('get_document', { id });
await call(
	'publish_document',
	{ id, title: 'Website redesign for Acme Co', markdown: doc(30) },
	{ id, title: 'Website redesign for Acme Co', markdown: '...\nA 30% deposit is due when you sign.\n...' }
);
await call('reply_to_comment', { id, comment_id: cid, body: 'Done: the deposit is now 30%. The updated proposal is at the same link.' });
await call('resolve_comment', { id, comment_id: cid });

// 5. Client signs
await note('The client reloads the same link, sees 30%, and signs.');
await p.goto(url);
await wait(1500);
const para2 = p.locator('article p', { hasText: 'deposit is due' });
await para2.scrollIntoViewIfNeeded();
await wait(1800);
await p.getByText('Click here to sign').click();
const cv = p.locator('canvas');
await cv.scrollIntoViewIfNeeded();
await wait(600);
box = await cv.boundingBox();
// a handwritten-looking scribble
await p.mouse.move(box.x + 40, box.y + box.height * 0.65);
await p.mouse.down();
for (let i = 0; i <= 80; i++) {
	const t = i / 80;
	const x = box.x + 40 + t * (box.width - 80);
	const y = box.y + box.height * (0.55 - 0.22 * Math.sin(t * 14) * (1 - t * 0.5) - 0.1 * t);
	await p.mouse.move(x, y);
	await wait(8);
}
await p.mouse.up();
await p.getByPlaceholder('Full name').pressSequentially('Jordan Lee', { delay: 60 });
await wait(500);
const signBtn = p.getByRole('button', { name: 'Sign', exact: true });
await signBtn.scrollIntoViewIfNeeded();
await signBtn.click();
await wait(3500);

// 6. Status
await say('Has Acme Co signed?');
await call('signing_status', { id });
await wait(1500);

await p.close();
await ctx.close();
await b.close();
console.log(JSON.stringify({ id, url }));
