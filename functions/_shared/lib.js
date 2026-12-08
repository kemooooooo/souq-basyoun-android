// Shared helpers for the Pages Functions. Bindings: env.CONTENT (KV), env.ADMIN_PASSCODE (secret).
import seed from '../../src/content.json';

export const json = (data, status = 200) =>
    new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export const CATS = ['grocery', 'produce', 'pharmacy', 'mobile', 'hardware', 'clothes', 'restaurant', 'electric', 'garage'];

export async function readJson(env, key, fallback) {
    const raw = await env.CONTENT.get(key);
    if (!raw) return fallback;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
}

// Fields added later (about) fall back to the seed when an older saved copy lacks them.
export const readContent = async (env) => {
    const saved = await readJson(env, 'content', null);
    if (!saved) return { contact: seed.contact, announcement: seed.announcement, about: seed.about, posts: seed.posts, drivers: seed.drivers, shopsHidden: [], shopPhones: {} };
    return { ...saved, about: saved.about || seed.about, contact: saved.contact || seed.contact };
};
export const readShops = (env) => readJson(env, 'shops', []);

export async function addLog(env, kind, text) {
    const log = await readJson(env, 'log', []);
    log.unshift({ at: new Date().toISOString(), kind, text: String(text).slice(0, 200) });
    await env.CONTENT.put('log', JSON.stringify(log.slice(0, 300)));
}

const enc = new TextEncoder();
async function digest(s) {
    return new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));
}
async function safeEqual(a, b) {
    const [x, y] = await Promise.all([digest(a), digest(b)]);
    let d = 0;
    for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
    return d === 0;
}

const ip = (req) => req.headers.get('CF-Connecting-IP') || 'unknown';

// Allow at most `max` hits per `windowSec` per ip+bucket (best effort; KV is eventually consistent).
export async function limited(env, req, bucket, max, windowSec) {
    const key = `rl:${bucket}:${ip(req)}`;
    const n = parseInt((await env.CONTENT.get(key)) || '0', 10);
    if (n >= max) return true;
    await env.CONTENT.put(key, String(n + 1), { expirationTtl: Math.max(60, windowSec) });
    return false;
}

// أسماء المسارات بالعربي عشان سطر السجل يبقى مقروء من غير لاتيني طويل.
const ADMIN_WHERE = {
    '/api/admin/login': 'تسجيل الدخول',
    '/api/admin/content': 'تعديل المحتوى',
    '/api/admin/shops': 'المحلات',
    '/api/admin/products': 'المنتجات',
    '/api/admin/taps': 'الأرقام',
    '/api/admin/bazaar': 'البازار',
    '/api/admin/vendor-link': 'لينك التاجر',
    '/api/admin/log': 'السجل',
    '/api/prices': 'الأسعار',
};

// Returns a Response when the caller is not the admin, otherwise null.
export async function requireAdmin(env, req) {
    if (!env.ADMIN_PASSCODE) return json({ error: 'not_configured' }, 503);
    if (await limited(env, req, 'admin', 150, 900)) return json({ error: 'too_many' }, 429);
    const given = req.headers.get('X-Admin-Passcode') || '';
    if (!given || !(await safeEqual(given, env.ADMIN_PASSCODE))) {
        // بنسجل المحاولة الفاشلة: الوقت والـIP والمسار. كلمة السر نفسها مبتتسجلش أبدًا.
        const where = ADMIN_WHERE[new URL(req.url).pathname] || 'مسار إدارة';
        await addLog(env, 'admin-denied', `محاولة دخول فاشلة — ${ip(req)} — ${where}`);
        return json({ error: 'unauthorized' }, 401);
    }
    return null;
}

export const latinDigits = (s) =>
    String(s).replace(/[\u0660-\u0669]/g, (x) => String(x.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (x) => String(x.charCodeAt(0) - 0x6f0)).replace(/\u066b/g, '.').replace(/\u066c/g, ',');

export function cleanText(v, max) {
    return latinDigits(String(v ?? '')).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function toIntl(input) {
    const d = String(input || '').replace(/[\u0660-\u0669]/g, (x) => String(x.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (x) => String(x.charCodeAt(0) - 0x6f0)).replace(/[^0-9]/g, '');
    if (/^01[0125][0-9]{8}$/.test(d)) return '20' + d.slice(1);
    if (/^201[0125][0-9]{8}$/.test(d)) return d;
    return null;
}
export const toLocal = (intl) => ('0' + intl.slice(2)).replace(/^(\d{3})(\d+)$/, '$1 $2');

export function makeShop({ name, cat, area, phone, lat, lng }, source) {
    const intl = phone ? toIntl(phone) : null;
    const shop = {
        id: 's-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        name: cleanText(name, 80), cat, area: cleanText(area, 100),
        phone: intl ? toLocal(intl) : null, tel: intl, wa: intl,
        hours: null, delivery: false, rating: null, reviews: 0, map: '',
        source, createdAt: new Date().toISOString(),
    };
    if (typeof lat === 'number' && typeof lng === 'number' && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) { shop.lat = lat; shop.lng = lng; }
    return shop;
}
