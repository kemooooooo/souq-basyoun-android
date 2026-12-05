import { isPhotoId } from '../../_shared/vendor.js';
import { readJson } from '../../_shared/lib.js';
// Public product photo. Ids are random and a photo never changes, so it can be cached for good.
export async function onRequestGet({ env, params }) {
    const id = String(params.id || '');
    const miss = new Response('not found', { status: 404 });
    if (!isPhotoId(id)) return miss;
    const rec = await readJson(env, 'ph:' + id, null);
    if (!rec || !rec.b64) return miss;
    const bin = atob(rec.b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Response(bytes, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
}
