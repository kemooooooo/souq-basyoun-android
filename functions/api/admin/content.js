import { json, latinDigits, addLog, cleanText, readContent, readShops, requireAdmin, toIntl } from '../../_shared/lib.js';

// Admin saves posts, drivers, announcement, phone fixes, hidden shops. The submitted shops list is separate.
export async function onRequestPut({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    let b;
    try { b = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    const old = await readContent(env);
    const posts = (Array.isArray(b.posts) ? b.posts : old.posts).slice(0, 300).map((p) => ({
        slug: cleanText(p.slug, 80), title: cleanText(p.title, 140), date: cleanText(p.date, 10), tag: cleanText(p.tag, 40),
        excerpt: cleanText(p.excerpt, 300), body: latinDigits(String(p.body || '').slice(0, 20000)), ...(p.draft ? { draft: true } : {}),
    }));
    const drivers = (Array.isArray(b.drivers) ? b.drivers : old.drivers).slice(0, 300).map((d) => ({
        id: cleanText(d.id, 40), from: /^([01]\d|2[0-3]):[0-5]\d$/.test(d.from || '') && /^([01]\d|2[0-3]):[0-5]\d$/.test(d.to || '') ? d.from : '', to: /^([01]\d|2[0-3]):[0-5]\d$/.test(d.from || '') && /^([01]\d|2[0-3]):[0-5]\d$/.test(d.to || '') ? d.to : '', type: ['tuk', 'car', 'half', 'jumbo', 'tri', 'van'].includes(d.type) ? d.type : 'tuk', name: cleanText(d.name, 80), area: cleanText(d.area, 100),
        tel: /^201[0125]\d{8}$/.test(d.tel || '') ? d.tel : null, wa: /^201[0125]\d{8}$/.test(d.wa || '') ? d.wa : null,
    }));
    const next = {
        announcement: b.announcement
            ? { show: Boolean(b.announcement.show), title: cleanText(b.announcement.title, 80), text: cleanText(b.announcement.text, 600) }
            : old.announcement,
        contact: { wa: b.contact && b.contact.wa ? (toIntl(b.contact.wa) || (old.contact && old.contact.wa) || '') : (b.contact ? '' : (old.contact && old.contact.wa) || '') },
        about: b.about
            ? { show: Boolean(b.about.show), title: cleanText(b.about.title, 80), text: latinDigits(String(b.about.text || '')).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').slice(0, 1200) }
            : old.about,
        posts, drivers,
        shopsHidden: (Array.isArray(b.shopsHidden) ? b.shopsHidden : old.shopsHidden).map((x) => cleanText(x, 60)).slice(0, 1000),
        shopPhones: b.shopPhones && typeof b.shopPhones === 'object' ? Object.fromEntries(Object.entries(b.shopPhones).slice(0, 1000).map(([k, v]) => [cleanText(k, 60), cleanText(v, 20)])) : old.shopPhones,
    };
    await env.CONTENT.put('content', JSON.stringify(next));
    await addLog(env, 'admin', cleanText(b.what || 'تعديل', 160));
    return json({ ok: true });
}

// Admin view: includes drafts.
export async function onRequestGet({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    const [content, shops] = await Promise.all([readContent(env), readShops(env)]);
    return json({ ...content, shopsAdded: shops });
}
