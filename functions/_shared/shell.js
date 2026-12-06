// Serves the app shell with per-page meta tags, so a shared link shows a real preview.
// The static index.html keeps its own tags for the home page; these functions swap that block.
export const ORIGIN = 'https://souq-basyoun.pages.dev';

const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function metaBlock({ title, description, path, image, noindex, initialPath }) {
    const url = ORIGIN + path;
    const tags = [
        `<title>${esc(title)}</title>`,
        `<meta name="description" content="${esc(description)}" />`,
        `<link rel="canonical" href="${esc(url)}" />`,
        noindex ? '<meta name="robots" content="noindex, follow" />' : '<meta name="robots" content="index, follow" />',
        '<meta property="og:type" content="website" />',
        '<meta property="og:site_name" content="سوق بسيون" />',
        '<meta property="og:locale" content="ar_EG" />',
        `<meta property="og:title" content="${esc(title)}" />`,
        `<meta property="og:description" content="${esc(description)}" />`,
        `<meta property="og:url" content="${esc(url)}" />`,
        `<meta property="og:image" content="${esc(image)}" />`,
        '<meta property="og:image:width" content="1200" />',
        '<meta property="og:image:height" content="630" />',
        `<meta property="og:image:alt" content="${esc(title)}" />`,
        '<meta name="twitter:card" content="summary_large_image" />',
        `<meta name="twitter:title" content="${esc(title)}" />`,
        `<meta name="twitter:description" content="${esc(description)}" />`,
        `<meta name="twitter:image" content="${esc(image)}" />`,
    ];
    if (initialPath) tags.push(`<script>window.__SQ_PATH__=${JSON.stringify(initialPath).replace(/</g, '\\u003c')};</script>`);
    return tags.join('\n        ');
}

export async function serveShell(env, request, opts) {
    const url = new URL(request.url);
    const res = await env.ASSETS.fetch(new URL('/index.html', url.origin).toString());
    if (!res.ok) return new Response('not found', { status: 404 });
    let html = await res.text();
    const block = metaBlock(opts);
    if (/<!--SQ_META_START-->[\s\S]*?<!--SQ_META_END-->/.test(html)) {
        html = html.replace(/<!--SQ_META_START-->[\s\S]*?<!--SQ_META_END-->/, block);
    } else {
        html = html.replace('</head>', block + '\n    </head>');
    }
    return new Response(html, {
        status: opts.status || 200,
        headers: {
            'content-type': 'text/html; charset=utf-8',
            // Never cache a page's HTML: each address carries its own route and preview.
            'cache-control': 'no-store, must-revalidate',
        },
    });
}
