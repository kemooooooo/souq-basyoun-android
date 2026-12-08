// أرقام سواقين بسيون. التخزين في نفس الـKV بتاع سوق بسيون بس بمفتاح لوحده، فالبيانات منفصلة تمامًا.
// الإدارة بتتأكد من كلمة السر عن طريق نقطة الدخول بتاعة سوق بسيون نفسها، فمفيش أي كلمة سر متخزنة هنا
// ومفيش أي مسار لتسجيل كلمة سر من الموقع.
const KEY = 'drivers-v1';
const AUTH_URL = 'https://souq-basyoun.pages.dev/api/admin/login';
const TYPES = ['tuk', 'car', 'half', 'jumbo', 'tri', 'van'];

const json = (data, status = 200) =>
    new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

async function read(env) {
    const raw = await env.CONTENT.get(KEY);
    if (!raw) return { list: [] };
    try {
        const d = JSON.parse(raw);
        return { list: Array.isArray(d.list) ? d.list : [] };
    } catch (e) {
        return { list: [] };
    }
}

// بتسأل سوق بسيون نفسه: صح = true، غلط = false، والنقطة مش شغالة = null
async function isAdmin(key) {
    if (!key || key.length < 4) return false;
    try {
        const res = await fetch(AUTH_URL, { method: 'POST', headers: { 'X-Admin-Passcode': key } });
        if (res.status === 200) return true;
        if (res.status === 401 || res.status === 429) return false;
        return null;
    } catch (e) {
        return null;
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
    return json({ drivers: data.list });
}

export async function onRequestPost({ env, request }) {
    let body;
    try { body = await request.json(); } catch (e) { return json({ error: 'bad_json' }, 400); }
    const action = String(body.action || '');
    const key = String(body.key || '');
    const data = await read(env);

    const authed = await isAdmin(key);
    if (authed === null) return json({ error: 'auth_unavailable' }, 503);
    if (action === 'check') return json({ ok: authed });
    if (!authed) return json({ error: 'unauthorized' }, 401);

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
