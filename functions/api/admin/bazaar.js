import { json, addLog, cleanText, requireAdmin, toIntl } from '../../_shared/lib.js';
import { adminBazaar, setBazaarHidden, createBazaarVendor, deleteBazaarVendor, isBazaarId, saveShopData } from '../../_shared/vendor.js';

export async function onRequestGet({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    return json({ vendors: await adminBazaar(env) });
}

export async function onRequestPost({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    let b;
    try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    if (cleanText(b.name, 80).length < 2) return json({ error: 'name' }, 400);
    if (b.phone && !toIntl(b.phone)) return json({ error: 'phone' }, 400);
    const r = await createBazaarVendor(env, b, 'admin');
    if (r.error) return json({ error: r.error }, 503);
    if (b.phone) await saveShopData(env, r.vendor.id, r.vendor.name, { phone: b.phone }, 'admin');
    await addLog(env, 'admin', `إضافة بائع بازار: ${r.vendor.name}`);
    return json({ ok: true, id: r.vendor.id, token: r.token });
}

export async function onRequestPut({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    const id = new URL(request.url).searchParams.get('id') || '';
    if (!isBazaarId(id)) return json({ error: 'bad_id' }, 400);
    let b;
    try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    if ('hidden' in b) {
        const v = await setBazaarHidden(env, id, Boolean(b.hidden));
        if (!v) return json({ error: 'not_found' }, 404);
        await addLog(env, 'admin', `${b.hidden ? 'إخفاء' : 'إظهار'} رف: ${v.name}`);
        return json({ ok: true });
    }
    const patch = {};
    for (const k of ['name', 'about', 'phone']) if (k in b) patch[k] = b[k];
    const r = await saveShopData(env, id, b.name || id, patch, 'admin');
    if (r.error) return json({ error: r.error }, 400);
    return json({ ok: true });
}

export async function onRequestDelete({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    const id = new URL(request.url).searchParams.get('id') || '';
    if (!isBazaarId(id)) return json({ error: 'bad_id' }, 400);
    const v = await deleteBazaarVendor(env, id);
    if (!v) return json({ error: 'not_found' }, 404);
    await addLog(env, 'admin', `حذف بائع بازار: ${v.name}`);
    return json({ ok: true });
}
