import { json, limited } from '../../_shared/lib.js';
import { shopOfToken, storePhoto } from '../../_shared/vendor.js';
// Vendor photo upload: raw JPEG body (the app shrinks it first). Max 300 KB, 30 per hour per device.
export async function onRequestPost({ env, request }) {
    if (await limited(env, request, 'vphoto', 30, 3600)) return json({ error: 'too_many' }, 429);
    const v = await shopOfToken(env, new URL(request.url).searchParams.get('t') || '');
    if (!v) return json({ error: 'bad_link' }, 404);
    const len = parseInt(request.headers.get('content-length') || '0', 10);
    if (len > 400 * 1024) return json({ error: 'too_big' }, 413);
    const r = await storePhoto(env, v.shop, new Uint8Array(await request.arrayBuffer()));
    if (r.error) return json({ error: r.error }, r.error === 'too_big' ? 413 : 400);
    return json({ ok: true, id: r.id });
}
