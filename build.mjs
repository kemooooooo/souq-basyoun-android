import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ORIGIN = 'https://souq-basyoun.pages.dev';

// 0. حارس التطبيق: الـAPK ممنوع يشيل نسخة متجمدة من الموقع. لو الإعداد ده اتغير، البيلد بيفشل
// بصوت عالي بدل ما الناس تفضل على نسخة قديمة ومحدش يعرف.
{
    const cap = JSON.parse(readFileSync('capacitor.config.json', 'utf8'));
    const url = cap?.server?.url;
    if (url !== ORIGIN) {
        console.error('\n[BUILD FAILED] capacitor.config.json: server.url لازم يكون ' + ORIGIN + ' — لكنه ' + String(url) + '\n' +
            'التطبيق بيحمّل الموقع الحقيقي دايمًا. لو شيلت السطر ده، الـAPK بيشتغل على نسخة متجمدة ومحدش بيشوف أي تحديث.\n');
        process.exit(1);
    }
    if (cap?.server?.androidScheme !== 'https') {
        console.error('\n[BUILD FAILED] capacitor.config.json: androidScheme لازم يكون https\n');
        process.exit(1);
    }
    console.log('[guard] app points at the live site: ' + url);
}

// 1. Shop index. The Pages Functions and the link-preview cards read the same list the app shows,
//    so a shop is never described two different ways.
rmSync('.build', { recursive: true, force: true });
await build({
    entryPoints: ['src/shops.ts'],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    target: ['es2020'],
    outfile: '.build/shops.mjs',
});
const data = await import(pathToFileURL(process.cwd() + '/.build/shops.mjs').href + '?t=' + Date.now());
writeFileSync(
    'src/shop-index.json',
    JSON.stringify({
        categories: data.categories.map(({ key, label, short }) => ({ key, label, short })),
        shops: data.shops.map(({ id, name, cat, area, hours, wa, tel }) => ({ id, name, cat, area, hours: hours || null, wa: wa || null, tel: tel || null })),
    })
);

// 2. The app bundle.
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });

await build({
    entryPoints: ['src/main.tsx'],
    bundle: true,
    minify: true,
    charset: 'utf8',
    format: 'esm',
    target: ['es2020'],
    jsx: 'automatic',
    alias: { '@instinct/files': './src/instinct.tsx' },
    outfile: 'dist/app.js',
    loader: { '.png': 'file', '.jpg': 'file', '.webp': 'file' },
    define: { 'process.env.NODE_ENV': '"production"' },
});

cpSync('index.html', 'dist/index.html');
cpSync('public', 'dist', { recursive: true });

// 3. Sitemap: the pages people and search engines should find, with the real shop addresses.
const paths = ['/', '/shops', '/tuk-tuk', '/blog', '/about', '/add', ...data.shops.map((shop) => '/shop/' + encodeURIComponent(shop.id))];
writeFileSync(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        paths.map((path) => `  <url><loc>${ORIGIN}${path}</loc></url>`).join('\n') +
        '\n</urlset>\n'
);

console.log('built dist/ + src/shop-index.json (' + data.shops.length + ' shops)');
