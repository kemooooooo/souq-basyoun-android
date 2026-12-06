// Builds the link-preview cards (1200x630 PNG) that WhatsApp and the rest show when a shop is forwarded.
// Run it after changing shop names or adding shops:  node scripts/og-cards.mjs
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { promisify } from 'node:util';

const run = promisify(execFile);
const index = JSON.parse(readFileSync('src/shop-index.json', 'utf8'));
const CHROME = process.env.CHROME_BIN || 'google-chrome';
const OUT = 'public/og';
const TMP = '/tmp/sq-og-cards';

rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
mkdirSync(OUT, { recursive: true });

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const catLabel = (key) => (index.categories.find((c) => c.key === key) || {}).label || 'محل';
const nameSize = (name) => (name.length > 42 ? 44 : name.length > 30 ? 54 : name.length > 18 ? 66 : 80);

const card = ({ title, meta, tag = 'اطلب على واتساب', size = 80 }) => `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; }
  body {
    font-family: "Noto Sans Arabic", "Noto Kufi Arabic", "DejaVu Sans", sans-serif;
    background:
      radial-gradient(620px 620px at 88% -12%, rgba(185, 138, 60, 0.30), rgba(185, 138, 60, 0) 70%),
      radial-gradient(700px 700px at 8% 112%, rgba(18, 160, 109, 0.22), rgba(18, 160, 109, 0) 72%),
      linear-gradient(160deg, #0f5c54 0%, #0a443e 52%, #08362f 100%);
    color: #f8f3e8;
    padding: 58px 64px 52px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .top, .foot { display: flex; align-items: center; justify-content: space-between; position: relative; }
  .brand { font-size: 38px; font-weight: 700; color: #f0dfb4; }
  .pill { background: #1fa855; color: #ffffff; font-size: 27px; font-weight: 700; padding: 14px 30px; border-radius: 999px; }
  .mid { position: relative; }
  .title { font-size: ${size}px; font-weight: 700; line-height: 1.22; margin: 0; }
  .meta { font-size: 34px; color: #cfe0da; margin-top: 18px; }
  .foot { font-size: 25px; color: #a9c6bf; }
  .dot { color: #7d9a92; }
</style></head>
<body>
  <div class="top"><span class="brand">سوق بسيون</span><span class="pill">${esc(tag)}</span></div>
  <div class="mid">
    <p class="title">${esc(title)}</p>
    <p class="meta">${esc(meta)}</p>
  </div>
  <div class="foot"><span>souq-basyoun.pages.dev</span><span>دليل محلات ومطاعم بسيون</span></div>
</body></html>`;

const jobs = index.shops.map((shop) => ({
    file: shop.id + '.png',
    html: card({
        title: shop.name,
        meta: `${catLabel(shop.cat)} · ${shop.area} · بسيون`,
        size: nameSize(shop.name),
    }),
}));
jobs.push({ file: 'home.png', html: card({ title: 'سوق بسيون', meta: 'محلات ومطاعم بسيون — اطلب وهنوصّلك', tag: 'اطلب على واتساب', size: 96 }) });
jobs.push({ file: 'default.png', html: card({ title: 'سوق بسيون', meta: 'دليل محلات ومطاعم بسيون', tag: 'اطلب على واتساب', size: 96 }) });

let done = 0;
async function one(job) {
    // Already drawn and the shop did not change: leave it alone, so a rerun only fills the gaps.
    if (!process.env.OG_FORCE && existsSync(`${OUT}/${job.file}`)) {
        done += 1;
        return;
    }
    const htmlPath = `${TMP}/${job.file.replace(/\.png$/, '')}.html`;
    writeFileSync(htmlPath, job.html);
    await run(CHROME, [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        '--window-size=1200,630',
        '--virtual-time-budget=1500',
        `--screenshot=${OUT}/${job.file}`,
        'file://' + htmlPath,
    ]);
    done += 1;
}

const only = process.env.OG_ONLY || '';
const queue = only ? jobs.filter((job) => job.file.includes(only)) : [...jobs];
await Promise.all(
    Array.from({ length: only ? 1 : 4 }, async () => {
        while (queue.length) await one(queue.shift());
    })
);
console.log(`wrote ${done} cards to ${OUT}`);
