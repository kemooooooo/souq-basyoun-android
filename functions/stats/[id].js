import { serveShell, ORIGIN } from '../_shared/shell.js';
import { findShop, shopIdOk } from '../_shared/shop.js';

// The numbers page a shop owner opens. Its own address, no index, so it stays a private report.
export async function onRequestGet({ env, request, params }) {
    const id = String(params.id || '');
    const path = '/stats/' + encodeURIComponent(id);
    const shop = shopIdOk(id) ? await findShop(env, id) : null;
    const name = shop ? shop.name : 'المحل';

    return serveShell(env, request, {
        title: `أرقام ${name} — سوق بسيون`,
        description: `دوسات «اطلب على واتساب» من صفحة ${name} في دليل سوق بسيون.`,
        path,
        image: ORIGIN + '/og/default.png',
        noindex: true,
        initialPath: '/stats/' + id,
        status: shop ? 200 : 404,
    });
}
