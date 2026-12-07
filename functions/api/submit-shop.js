import { json, CATS, addLog, cleanText, limited, makeShop, readShops, toIntl } from '../_shared/lib.js';

// Public form: the shop goes live right away. No approval step.
export async function onRequestPost({ env, request }) {
    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    if (body.website) return json({ ok: true }); // honeypot: bots fill it, people never see it
    if (await limited(env, request, 'submit', 5, 3600)) return json({ error: 'too_many' }, 429);
    const name = cleanText(body.name, 80);
    if (name.length < 2) return json({ error: 'name' }, 400);
    if (!CATS.includes(body.cat)) return json({ error: 'cat' }, 400);
    if (!toIntl(body.phone)) return json({ error: 'phone' }, 400);
    const shops = await readShops(env);
    if (shops.length >= 500) return json({ error: 'full' }, 503);
    const shop = makeShop({ name, cat: body.cat, area: body.area, phone: body.phone }, 'submission');
    shops.push(shop);
    await env.CONTENT.put('shops', JSON.stringify(shops));
    await addLog(env, 'submission', `محل جديد من نموذج الإضافة: ${shop.name}`);
    return json({ ok: true, id: shop.id, shop });
}
