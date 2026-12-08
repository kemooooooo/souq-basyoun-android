// أرقام سواقين بسيون. التخزين في نفس الـKV بتاع سوق بسيون بس بمفتاح لوحده، فالبيانات منفصلة تمامًا.
const KEY = 'drivers-v1';
const TYPES = ['tuk', 'car', 'half', 'jumbo', 'tri', 'van'];

const json = (data, status = 200) =>
    new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

async function read(env) {
    const raw = await env.CONTENT.get(KEY);
    if (!raw) return { admin: '', list: [] };
    try {
        const d = JSON.parse(raw);
        return { admin: typeof d.admin === 'string' ? d.admin : '', list: Array.isArray(d.list) ? d.list : [] };
    } catch (e) {
        return { admin: '', list: [] };
    }
}

const latin = (s) => String(s ?? '').replace(/[\u0660-\u0669]/g, (x) => String(x.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (x) => String(x.charCodeAt(0) - 0x6f0));
const clean = (s, max) => latin(s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

function toIntl(input) {
    const d = latin(input).replace(/[^0-9]/g, '');
    if (/^01[0125][0-9]{8}$/.test(d)) return '20' + d.slice(1);
    if (/^201[0125][0-9]{8}$/.test(d)) return d;
    return null;
}
const toLocal = (intl) => ('0' + intl.slice(2)).replace(/^(\d{3})(\d+)$/, '$1 $2');
const clock = (v) => (/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(String(v || '')) ? String(v) : '');

export async function onRequestGet({ env }) {
    const data = await read(env);
    return json({ drivers: data.list, hasAdmin: !!data.admin });
}

export async function onRequestPost({ env, request }) {
    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    const action = String(body.action || '');
    const key = String(body.key || '');
    const data = await read(env);

    if (action === 'setup') {
        if (data.admin) return json({ error: 'already' }, 409);
        if (key.length < 4) return json({ error: 'short' }, 400);
        data.admin = await sha(key);
        await env.CONTENT.put(KEY, JSON.stringify(data));
        return json({ ok: true });
    }
    if (action === 'check') {
        if (!data.admin) return json({ ok: false, error: 'no_admin' });
        return json({ ok: (await sha(key)) === data.admin });
    }
    if (!data.admin) return json({ error: 'no_admin' }, 400);
    if ((await sha(key)) !== data.admin) return json({ error: 'unauthorized' }, 401);

    if (action === 'delete') {
        const id = String(body.id || '');
        data.list = data.list.filter((d) => d.id !== id);
        await env.CONTENT.put(KEY, JSON.stringify(data));
        return json({ ok: true, count: data.list.length });
    }

    if (action === 'add') {
        const name = clean(body.name, 40);
        const type = TYPES.includes(body.type) ? body.type : 'tuk';
        const area = clean(body.area, 60) || 'بسيون';
        const from = clock(body.from);
        const to = clock(body.to);
        const tel = toIntl(body.phone);
        if (name.length < 2) return json({ error: 'name' }, 400);
        if (!tel) return json({ error: 'phone' }, 400);
        const driver = {
            id: 'd-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
            name, type, area,
            from: from && to ? from : '',
            to: from && to ? to : '',
            tel, wa: tel, phone: toLocal(tel),
        };
        // نفس الرقم = نفس السواق: بنحدّث بياناته بدل ما يتكرر
        const existing = data.list.find((d) => d.tel === tel);
        if (existing) driver.id = existing.id;
        data.list = [driver, ...data.list.filter((d) => d.tel !== tel)];
        await env.CONTENT.put(KEY, JSON.stringify(data));
        return json({ ok: true, driver, count: data.list.length });
    }

    return json({ error: 'unknown_action' }, 400);
}
