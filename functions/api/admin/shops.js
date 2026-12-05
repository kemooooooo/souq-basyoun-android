import { json, CATS, addLog, cleanText, makeShop, readShops, requireAdmin, toIntl } from '../../_shared/lib.js';

export async function onRequestPost({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    let b;
    try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    if (cleanText(b.name, 80).length < 2 || !CATS.includes(b.cat)) return json({ error: 'invalid' }, 400);
    if (b.phone && !toIntl(b.phone)) return json({ error: 'phone' }, 400);
    const shops = await readShops(env);
    const shop = makeShop(b, 'admin');
    shops.push(shop);
    await env.CONTENT.put('shops', JSON.stringify(shops));
    await addLog(env, 'admin', `إضافة محل: ${shop.name}`);
    return json({ ok: true, id: shop.id });
}

export async function onRequestDelete({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    const id = new URL(request.url).searchParams.get('id') || '';
    const shops = await readShops(env);
    const gone = shops.find((s) => s.id === id);
    if (!gone) return json({ error: 'not_found' }, 404);
    await env.CONTENT.put('shops', JSON.stringify(shops.filter((s) => s.id !== id)));
    await addLog(env, 'admin', `حذف محل: ${gone.name}`);
    return json({ ok: true });
}
