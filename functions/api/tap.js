import { json, readJson } from '../_shared/lib.js';
import { cairoDay, shopIdOk } from '../_shared/shop.js';

// One counter per shop, kept in the same KV as the content: { n: total, d: { 'YYYY-MM-DD': count }, f: first day }.
// One read + one write per tap, so it stays inside the free KV allowance.
const hits = new Map();

function overLimit(ip, max = 120, windowMs = 3600000) {
    const now = Date.now();
    const rec = hits.get(ip);
    if (!rec || now > rec.reset) {
        hits.set(ip, { n: 1, reset: now + windowMs });
        return false;
    }
    rec.n += 1;
    if (hits.size > 5000) hits.clear();
    return rec.n > max;
}

export async function onRequestPost({ env, request }) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (overLimit(ip)) return json({ ok: true, skipped: true });

    let body = null;
    try {
        body = await request.json();
    } catch (e) {
        body = null;
    }
    const id = String((body && body.id) || '');
    if (!shopIdOk(id)) return json({ error: 'bad_id' }, 400);

    const key = 'taps:' + id;
    const doc = (await readJson(env, key, null)) || { n: 0, d: {}, f: null };
    const today = cairoDay();
    doc.n = (doc.n || 0) + 1;
    doc.d = doc.d && typeof doc.d === 'object' ? doc.d : {};
    doc.d[today] = (doc.d[today] || 0) + 1;
    if (!doc.f) doc.f = today;

    // keep about four months of daily numbers
    const cutoff = cairoDay(new Date(Date.now() - 120 * 86400000));
    Object.keys(doc.d).forEach((day) => {
        if (day < cutoff) delete doc.d[day];
    });

    try {
        await env.CONTENT.put(key, JSON.stringify(doc));
    } catch (e) {
        return json({ ok: false }, 200);
    }
    return json({ ok: true });
}
