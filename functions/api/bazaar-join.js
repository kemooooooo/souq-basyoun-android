import { json, addLog, cleanText, limited, toIntl } from '../_shared/lib.js';
import { createBazaarVendor, saveShopData } from '../_shared/vendor.js';

// Public sign-up for bazaar vendors. Live at once, no approval. Returns the vendor's own edit token.
export async function onRequestPost({ env, request }) {
    let b;
    try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    if (b.website) return json({ ok: true }); // honeypot
    if (await limited(env, request, 'bzjoin', 5, 3600)) return json({ error: 'too_many' }, 429);
    if (cleanText(b.name, 80).length < 2) return json({ error: 'name' }, 400);
    if (b.phone && !toIntl(b.phone)) return json({ error: 'phone' }, 400);
    const r = await createBazaarVendor(env, b, 'join');
    if (r.error) return json({ error: r.error }, 503);
    if (b.phone) await saveShopData(env, r.vendor.id, r.vendor.name, { phone: b.phone }, 'vendor');
    await addLog(env, 'submission', `بائع جديد من بازار بسيون: ${r.vendor.name}`);
    return json({ ok: true, id: r.vendor.id, token: r.token });
}
