import { json, readJson, addLog, cleanText, limited } from '../_shared/lib.js';

// Egypt has no DST: today is UTC+2.
const today = () => new Date(Date.now() + 2 * 3600 * 1000).toISOString().slice(0, 10);

export async function onRequestGet({ env }) {
    const day = today();
    const data = await readJson(env, 'prices', {});
    const rows = Array.isArray(data[day]) ? data[day] : [];
    return json({ day, rows });
}

export async function onRequestPost({ env, request }) {
    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    if (body.website) return json({ ok: true }); // honeypot
    if (await limited(env, request, 'price', 30, 3600)) return json({ error: 'too_many' }, 429);
    const shop = cleanText(body.shop, 60);
    const item = cleanText(body.item, 40);
    const price = Number(body.price);
    if (shop.length < 2) return json({ error: 'shop' }, 400);
    if (item.length < 2) return json({ error: 'item' }, 400);
    if (!Number.isFinite(price) || price <= 0 || price > 100000) return json({ error: 'price' }, 400);
    const day = today();
    const data = await readJson(env, 'prices', {});
    const rows = Array.isArray(data[day]) ? data[day] : [];
    const kept = rows.filter((row) => !(row.shop === shop && row.item === item));
    kept.unshift({ shop, item, price: Math.round(price * 100) / 100, at: new Date().toISOString() });
    data[day] = kept.slice(0, 300);
    await env.CONTENT.put('prices', JSON.stringify(data));
    await addLog(env, 'price', `${shop}: ${item} = ${price}`);
    return json({ ok: true, day, count: data[day].length });
}
