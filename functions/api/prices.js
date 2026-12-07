import { json, readJson, addLog, cleanText, limited } from '../_shared/lib.js';

// Egypt has no DST: today is UTC+2.
const today = () => new Date(Date.now() + 2 * 3600 * 1000 - 86400000).toISOString().slice(0, 10);

const shiftDay = (day, delta) => {
    const t = new Date(day + 'T00:00:00Z');
    t.setUTCDate(t.getUTCDate() + delta);
    return t.toISOString().slice(0, 10);
};

export async function onRequestGet({ env }) {
    const day = today();
    const data = await readJson(env, 'prices-v4', {});
    const rows = Array.isArray(data[day]) ? data[day] : [];
    const prevDay = shiftDay(day, -1);
    const prev = Array.isArray(data[prevDay]) ? data[prevDay] : [];
    return json({ day, rows, prev: { day: prevDay, rows: prev } });
}

export async function onRequestPost({ env, request }) {
    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    if (body.website) return json({ ok: true }); // honeypot
    if (await limited(env, request, 'price', 30, 3600)) return json({ error: 'too_many' }, 429);
    const shop = cleanText(body.shop, 60);
    const item = cleanText(body.item, 40);
    const price = Number(body.price);
    const discRaw = Number(body.discount);
    const discount = [0, 5, 10, 15].includes(discRaw) ? discRaw : 0;
    if (shop.length < 2) return json({ error: 'shop' }, 400);
    if (item.length < 2) return json({ error: 'item' }, 400);
    if (!Number.isFinite(price) || price <= 0 || price > 100000) return json({ error: 'price' }, 400);
    const day = today();
    const data = await readJson(env, 'prices-v4', {});
    const rows = Array.isArray(data[day]) ? data[day] : [];
    const kept = rows.filter((row) => !(row.shop === shop && row.item === item));
    kept.unshift({ shop, item, price: Math.round(price * 100) / 100, discount, at: new Date().toISOString() });
    data[day] = kept.slice(0, 300);
    await env.CONTENT.put('prices-v4', JSON.stringify(data));
    await addLog(env, 'price', `${shop}: ${item} = ${price}${discount ? ` (خصم ${discount}%)` : ''}`);
    return json({ ok: true, day, count: data[day].length });
}

async function isAdmin(env, request) {
    const given = request.headers.get('x-admin-passcode') || '';
    if (!given || !env.ADMIN_PASSCODE) return false;
    const enc = new TextEncoder();
    const a = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(given)));
    const b = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(env.ADMIN_PASSCODE)));
    let d = 0;
    for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
    return d === 0;
}

// صاحب التطبيق بس: يمسح سعر غلط. ?shop=اسم المحل&item=الصنف (من غير item يمسح كل أسعار المحل النهاردة)
export async function onRequestDelete({ env, request }) {
    if (!(await isAdmin(env, request))) return json({ error: 'unauthorized' }, 401);
    const url = new URL(request.url);
    const shop = cleanText(url.searchParams.get('shop') || '', 60);
    const item = cleanText(url.searchParams.get('item') || '', 40);
    const day = url.searchParams.get('day') || today();
    if (!shop) return json({ error: 'shop' }, 400);
    const data = await readJson(env, 'prices-v4', {});
    const rows = Array.isArray(data[day]) ? data[day] : [];
    const kept = rows.filter((row) => !(row.shop === shop && (!item || row.item === item)));
    data[day] = kept;
    await env.CONTENT.put('prices-v4', JSON.stringify(data));
    await addLog(env, 'price', `مسح سعر: ${shop}${item ? ' — ' + item : ''}`);
    return json({ ok: true, day, count: kept.length });
}
