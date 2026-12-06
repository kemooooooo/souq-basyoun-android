import { serveShell, ORIGIN } from '../_shared/shell.js';
import { findShop, catLabel, catShort, hoursSummary, seedHas, shopIdOk } from '../_shared/shop.js';

// A shop opens as a real page (/shop/<id>) with its own preview, then the app takes over.
export async function onRequestGet({ env, request, params }) {
    const id = String(params.id || '');
    const path = '/shop/' + encodeURIComponent(id);
    const shop = shopIdOk(id) ? await findShop(env, id) : null;

    if (!shop) {
        return serveShell(env, request, {
            title: 'المحل مش موجود — سوق بسيون',
            description: 'المحل ده مش في الدليل. بص على محلات ومطاعم بسيون كلها في سوق بسيون.',
            path,
            image: ORIGIN + '/og/default.png',
            noindex: true,
            initialPath: '/shop/' + id,
            status: 404,
        });
    }

    const cat = catLabel(shop.cat);
    const hours = hoursSummary(shop);
    // Short enough that WhatsApp shows all of it.
    const title = `${shop.name} — ${catShort(shop.cat)}`;
    const description = `اطلب من ${shop.name} على واتساب. ${cat} في ${shop.area}، بسيون${hours ? ' · ' + hours : ''}.`;
    const image = seedHas(id) ? `${ORIGIN}/og/${encodeURIComponent(id)}.png` : `${ORIGIN}/og/default.png`;

    return serveShell(env, request, { title, description, path, image, initialPath: '/shop/' + id });
}
