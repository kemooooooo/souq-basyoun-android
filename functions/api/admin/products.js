import { json, requireAdmin, cleanText, readJson } from '../../_shared/lib.js';
import { isShopId, readProducts, saveShopData, storePhoto, makeLink, getLink } from '../../_shared/vendor.js';

const shopParam = (request) => new URL(request.url).searchParams.get('id') || '';

// Admin: a shop's products, plus its vendor token (created on first ask).
export async function onRequestGet({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    const id = shopParam(request);
    if (!isShopId(id)) return json({ error: 'bad_id' }, 400);
    return json({ products: await readProducts(env, id), token: await getLink(env, id) });
}

// Admin: replace the product list (edit or delete any product).
export async function onRequestPut({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    const id = shopParam(request);
    if (!isShopId(id)) return json({ error: 'bad_id' }, 400);
    let b;
    try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    const r = await saveShopData(env, id, b.name || id, { products: Array.isArray(b.products) ? b.products : [] }, 'admin');
    if (r.error) return json({ error: r.error }, 400);
    return json({ ok: true, products: r.products });
}

// Admin: photo upload for any shop (raw JPEG body).
export async function onRequestPost({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    const id = shopParam(request);
    if (!isShopId(id)) return json({ error: 'bad_id' }, 400);
    const r = await storePhoto(env, id, new Uint8Array(await request.arrayBuffer()));
    if (r.error) return json({ error: r.error }, 400);
    return json({ ok: true, id: r.id });
}
