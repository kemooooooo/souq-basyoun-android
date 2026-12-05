import { json, limited, readJson } from '../../_shared/lib.js';
import { isBazaarId, readBz, readProducts, readVinfo, saveShopData, shopOfToken, MAX_PRODUCTS } from '../../_shared/vendor.js';

// The vendor link is the only credential: a 64-hex-character random token, one per shop.
async function whoIs(env, request) {
    const t = new URL(request.url).searchParams.get('t') || '';
    const v = await shopOfToken(env, t);
    if (!v) {
        await limited(env, request, 'vbad', 1000, 3600); // count misses; guessing 2^256 is hopeless anyway
        return null;
    }
    return v;
}

export async function onRequestGet({ env, request }) {
    if (await limited(env, request, 'vget', 120, 3600)) return json({ error: 'too_many' }, 429);
    const v = await whoIs(env, request);
    if (!v) return json({ error: 'bad_link' }, 404);
    const info = (await readVinfo(env))[v.shop] || {};
    const bz = isBazaarId(v.shop) ? (await readBz(env)).find((x) => x.id === v.shop) : null;
    return json({ shop: v.shop, bazaar: Boolean(bz), name: bz ? bz.name : v.name, about: bz ? bz.about : '', products: await readProducts(env, v.shop), phone: info.phone || '', hours: info.hours || null, max: MAX_PRODUCTS });
}

// Saves publish immediately. No approval step.
export async function onRequestPut({ env, request }) {
    if (await limited(env, request, 'vput', 30, 3600)) return json({ error: 'too_many' }, 429);
    const v = await whoIs(env, request);
    if (!v) return json({ error: 'bad_link' }, 404);
    let b;
    try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    const patch = {};
    if (Array.isArray(b.products)) patch.products = b.products;
    if ('phone' in b) patch.phone = b.phone;
    if ('hours' in b) patch.hours = b.hours;
    if (isBazaarId(v.shop)) { if ('name' in b) patch.name = b.name; if ('about' in b) patch.about = b.about; }
    const r = await saveShopData(env, v.shop, v.name, patch, 'vendor');
    if (r.error) return json({ error: r.error }, 400);
    return json({ ok: true, products: r.products });
}
