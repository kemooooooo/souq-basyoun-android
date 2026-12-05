// Vendor links, products and photos. KV keys:
//   vt:<token>  -> {shop, name}      (token is 32 random bytes as hex, never derived from the shop id)
//   vs:<shop>   -> token
//   sd:<shop>   -> {products:[{id,name,price,photo,at}]}
//   vinfo       -> {<shop>: {phone, hours:{mode,open,close}}}
//   ph:<id>     -> {shop, b64}       (jpeg only)
import { json, addLog, cleanText, latinDigits, readJson, toIntl, toLocal } from './lib.js';

export const MAX_PRODUCTS = 40;
export const MAX_PHOTO_BYTES = 300 * 1024;
const SHOP_RE = /^[A-Za-z0-9_-]{1,80}$/;
const TOKEN_RE = /^[0-9a-f]{64}$/;
const PHOTO_RE = /^p[0-9a-f]{24}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
export const isShopId = (s) => SHOP_RE.test(String(s || ''));
export const isPhotoId = (s) => PHOTO_RE.test(String(s || ''));

export async function getLink(env, shop) {
    const token = await env.CONTENT.get('vs:' + shop);
    return token && TOKEN_RE.test(token) ? token : null;
}
export async function makeLink(env, shop, name, rotate) {
    const old = await getLink(env, shop);
    if (old && !rotate) {
        await env.CONTENT.put('vt:' + old, JSON.stringify({ shop, name: cleanText(name, 80) }));
        return old;
    }
    if (old) await env.CONTENT.delete('vt:' + old);
    const token = hex(32);
    await env.CONTENT.put('vt:' + token, JSON.stringify({ shop, name: cleanText(name, 80) }));
    await env.CONTENT.put('vs:' + shop, token);
    return token;
}
export async function shopOfToken(env, token) {
    if (!TOKEN_RE.test(String(token || ''))) return null;
    const v = await readJson(env, 'vt:' + token, null);
    return v && isShopId(v.shop) ? v : null;
}

export const readProducts = async (env, shop) => (await readJson(env, 'sd:' + shop, { products: [] })).products || [];
export const readVinfo = (env) => readJson(env, 'vinfo', {});

export function cleanPrice(v) {
    const t = cleanText(v, 20);
    return t;
}

// Photo bytes -> KV. Only real JPEGs, size capped. Unsaved uploads expire after 3 days.
export async function storePhoto(env, shop, bytes) {
    if (!bytes || bytes.length < 200) return { error: 'empty' };
    if (bytes.length > MAX_PHOTO_BYTES) return { error: 'too_big' };
    if (!(bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)) return { error: 'type' };
    let bin = '';
    for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
    const id = 'p' + hex(12);
    await env.CONTENT.put('ph:' + id, JSON.stringify({ shop, b64: btoa(bin) }), { expirationTtl: 3 * 86400 });
    return { id };
}

function cleanHours(h) {
    if (!h || typeof h !== 'object') return null;
    if (h.mode === '24') return { mode: '24' };
    if (h.mode === 'range' && TIME_RE.test(h.open || '') && TIME_RE.test(h.close || '')) return { mode: 'range', open: h.open, close: h.close };
    return null;
}

// Applies one save from a vendor or the admin. Returns {ok, products} or {error}.
// `patch.products` is the full new list; `patch.phone` / `patch.hours` only when present.
export async function saveShopData(env, shop, shopName, patch, actor) {
    const oldProducts = await readProducts(env, shop);
    const oldById = new Map(oldProducts.map((p) => [p.id, p]));
    let next = oldProducts;
    const changes = [];
    if (Array.isArray(patch.products)) {
        if (patch.products.length > MAX_PRODUCTS) return { error: 'too_many_products' };
        const seen = new Set();
        next = [];
        for (const p of patch.products) {
            const name = cleanText(p && p.name, 80);
            if (name.length < 1) return { error: 'name' };
            let id = p.id && /^[a-z0-9]{6,24}$/.test(p.id) && !seen.has(p.id) ? p.id : 'i' + hex(6);
            seen.add(id);
            let photo = null;
            if (p.photo) {
                if (!isPhotoId(p.photo)) return { error: 'photo' };
                const rec = await readJson(env, 'ph:' + p.photo, null);
                if (!rec || rec.shop !== shop) return { error: 'photo' };
                photo = p.photo;
            }
            next.push({ id, name, price: cleanPrice(p.price), photo, at: (oldById.get(id) || {}).at || new Date().toISOString() });
        }
        // tidy: drop repeated names, put products with a photo first (keeps the vendor's order otherwise)
        const names = new Set();
        next = next.filter((p) => { const k = p.name.toLowerCase(); if (names.has(k)) return false; names.add(k); return true; });
        next = [...next.filter((p) => p.photo), ...next.filter((p) => !p.photo)];
        const newIds = new Set(next.map((p) => p.id));
        const added = next.filter((p) => !oldById.has(p.id));
        const removed = oldProducts.filter((p) => !newIds.has(p.id));
        const edited = next.filter((p) => oldById.has(p.id) && JSON.stringify([oldById.get(p.id).name, oldById.get(p.id).price, oldById.get(p.id).photo]) !== JSON.stringify([p.name, p.price, p.photo]));
        if (added.length) changes.push(`أضاف ${added.length} منتج (${added.slice(0, 3).map((p) => p.name).join('، ')})`);
        if (edited.length) changes.push(`عدّل ${edited.length} منتج`);
        if (removed.length) changes.push(`حذف ${removed.length} منتج`);
        // keep newly attached photos for good, drop photos nobody uses any more
        const oldPhotos = new Set(oldProducts.map((p) => p.photo).filter(Boolean));
        for (const p of next) {
            if (p.photo && !oldPhotos.has(p.photo)) {
                const rec = await env.CONTENT.get('ph:' + p.photo);
                if (rec) await env.CONTENT.put('ph:' + p.photo, rec);
            }
        }
        const stillUsed = new Set(next.map((p) => p.photo).filter(Boolean));
        for (const ph of oldPhotos) if (!stillUsed.has(ph)) await env.CONTENT.delete('ph:' + ph);
        await env.CONTENT.put('sd:' + shop, JSON.stringify({ products: next }));
    }
    if ('phone' in patch || 'hours' in patch) {
        const info = await readVinfo(env);
        const cur = info[shop] || {};
        const out = { ...cur };
        if ('phone' in patch) {
            const raw = String(patch.phone || '').trim();
            if (raw) {
                const intl = toIntl(raw);
                if (!intl) return { error: 'phone' };
                if (intl !== cur.phone) changes.push('غيّر رقم التليفون');
                out.phone = intl;
            } else delete out.phone;
        }
        if ('hours' in patch) {
            const h = cleanHours(patch.hours);
            if (patch.hours && !h) return { error: 'hours' };
            if (JSON.stringify(h) !== JSON.stringify(cur.hours || null)) changes.push('عدّل المواعيد');
            if (h) out.hours = h; else delete out.hours;
        }
        if (Object.keys(out).length) info[shop] = out; else delete info[shop];
        if (Object.keys(info).length > 2000) return { error: 'full' };
        await env.CONTENT.put('vinfo', JSON.stringify(info));
    }
    if (isBazaarId(shop)) {
        const list = await readBz(env);
        const v = list.find((x) => x.id === shop);
        if (v) {
            if ('name' in patch && cleanText(patch.name, 80).length >= 2) v.name = cleanText(patch.name, 80);
            if ('about' in patch) { const a = cleanText(patch.about, 400); if (a !== v.about) changes.push('عدّل نبذة البائع'); v.about = a; }
            v.products = next;
            await env.CONTENT.put('bz', JSON.stringify(list));
            shopName = v.name;
        }
    }
    if (changes.length) await addLog(env, actor === 'vendor' ? 'vendor' : 'admin', `${actor === 'vendor' ? 'صاحب المحل' : 'الإدارة'} «${cleanText(shopName, 60)}»: ${changes.join(' + ')}`);
    return { ok: true, products: next };
}


// ---- Bazaar vendors: one list in KV key `bz` (cap 200). Ids start with "bz-". Products live in sd:<id> like any shop,
// and are copied into the list entry on every save so the public bazaar screen needs one read.
export const MAX_BAZAAR = 200;
export const isBazaarId = (s) => /^bz-[0-9a-f]{10}$/.test(String(s || ''));
export const readBz = (env) => readJson(env, 'bz', []);
export async function createBazaarVendor(env, { name, about, area }, source) {
    const list = await readBz(env);
    if (list.length >= MAX_BAZAAR) return { error: 'full' };
    const v = { id: 'bz-' + hex(5), name: cleanText(name, 80), about: cleanText(about, 400), area: cleanText(area, 80), products: [], source, createdAt: new Date().toISOString() };
    list.push(v);
    await env.CONTENT.put('bz', JSON.stringify(list));
    const token = await makeLink(env, v.id, v.name, false);
    return { vendor: v, token };
}
export async function adminBazaar(env) {
    const [list, info] = await Promise.all([readBz(env), readVinfo(env)]);
    return Promise.all(list.map(async (v) => ({ ...v, phone: (info[v.id] || {}).phone || '', token: await getLink(env, v.id) })));
}
export async function setBazaarHidden(env, id, hidden) {
    const list = await readBz(env);
    const v = list.find((x) => x.id === id);
    if (!v) return null;
    if (hidden) v.hidden = true; else delete v.hidden;
    await env.CONTENT.put('bz', JSON.stringify(list));
    return v;
}
export async function deleteBazaarVendor(env, id) {
    const list = await readBz(env);
    const v = list.find((x) => x.id === id);
    if (!v) return null;
    for (const p of await readProducts(env, id)) if (p.photo) await env.CONTENT.delete('ph:' + p.photo);
    const token = await getLink(env, id);
    if (token) await env.CONTENT.delete('vt:' + token);
    await env.CONTENT.delete('vs:' + id);
    await env.CONTENT.delete('sd:' + id);
    const info = await readVinfo(env);
    if (info[id]) { delete info[id]; await env.CONTENT.put('vinfo', JSON.stringify(info)); }
    await env.CONTENT.put('bz', JSON.stringify(list.filter((x) => x.id !== id)));
    return v;
}
export async function publicBazaar(env) {
    const [list, info] = await Promise.all([readBz(env), readVinfo(env)]);
    return list.filter((v) => !v.hidden).map((v) => ({ id: v.id, name: v.name, about: v.about, area: v.area, phone: (info[v.id] || {}).phone || '', hours: (info[v.id] || {}).hours || null, products: v.products || [], createdAt: v.createdAt }));
}

export { json, toLocal, latinDigits };
