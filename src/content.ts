import React from 'react';
import baked from './content.json';
import { shops as baseShops, type Shop } from './shops';
import type { Driver } from './drivers';
import { apiUrl } from './config';

export type Post = {
    slug: string;
    title: string;
    date: string; // YYYY-MM-DD
    tag: string;
    excerpt: string;
    body: string; // paragraphs split by a blank line; "## " heading; "- " bullet
    draft?: boolean;
};

export type Announcement = { show: boolean; title: string; text: string };

export type About = { show: boolean; title: string; text: string };

export type Contact = { wa: string };

export type VendorHours = { mode: '24' } | { mode: 'range'; open: string; close: string };
export type VendorInfo = { phone?: string; hours?: VendorHours };

export type Content = {
    shopVendor: Record<string, VendorInfo>;
    contact: Contact;
    announcement: Announcement;
    about: About;
    posts: Post[];
    drivers: Driver[];
    shopsAdded: Shop[];
    shopsHidden: string[];
    shopPhones: Record<string, string>;
};

export const defaultAnnouncement: Announcement = { show: true, title: 'قريبًا', text: '' };

export const defaultAbout: About = { show: true, title: 'عن صانع التطبيق', text: '' };

export const emptyContent: Content = { shopVendor: {}, contact: { wa: '' }, announcement: defaultAnnouncement, about: defaultAbout, posts: [], drivers: [], shopsAdded: [], shopsHidden: [], shopPhones: {} };

// Latin 0-9 everywhere: any Arabic-Indic digit typed into or stored in content is converted on the way in.
export const latinDigits = (s: string) =>
    s.replace(/[\u0660-\u0669]/g, (x) => String(x.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (x) => String(x.charCodeAt(0) - 0x6f0)).replace(/\u066b/g, '.').replace(/\u066c/g, ',');
const deepLatin = <T,>(v: T): T => {
    if (typeof v === 'string') return latinDigits(v) as unknown as T;
    if (Array.isArray(v)) return v.map(deepLatin) as unknown as T;
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, deepLatin(x)])) as unknown as T;
    return v;
};

export const normalize = (raw0: Partial<Content> | null | undefined): Content => deepLatin(normalizeRaw(raw0));

const normalizeRaw = (raw: Partial<Content> | null | undefined): Content => ({
    shopVendor: raw?.shopVendor && typeof raw.shopVendor === 'object' ? raw.shopVendor : {},
    contact: { wa: typeof raw?.contact?.wa === 'string' ? (/^201[0125][0-9]{8}$/.test(raw.contact.wa) ? raw.contact.wa : '') : ((baked as unknown as Content).contact?.wa ?? '') },
    about: raw?.about && typeof raw.about === 'object' ? { ...defaultAbout, ...raw.about } : (baked as unknown as Content).about ?? defaultAbout,
    announcement: raw?.announcement && typeof raw.announcement === 'object' ? { ...defaultAnnouncement, ...raw.announcement } : defaultAnnouncement,
    posts: Array.isArray(raw?.posts) ? raw!.posts! : [],
    drivers: Array.isArray(raw?.drivers) ? raw!.drivers! : [],
    shopsAdded: Array.isArray(raw?.shopsAdded) ? raw!.shopsAdded! : [],
    shopsHidden: Array.isArray(raw?.shopsHidden) ? raw!.shopsHidden! : [],
    shopPhones: raw?.shopPhones && typeof raw.shopPhones === 'object' ? raw.shopPhones : {},
});

export const bakedContent: Content = normalize(baked as unknown as Content);

// Egyptian mobile -> international digits. Returns null when it does not look like a real number.
export function toIntl(input: string): string | null {
    const digits = input.replace(/[\u0660-\u0669]/g, (x) => String(x.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, (x) => String(x.charCodeAt(0) - 0x6f0)).replace(/[^0-9]/g, '');
    if (/^01[0125][0-9]{8}$/.test(digits)) return '20' + digits.slice(1);
    if (/^201[0125][0-9]{8}$/.test(digits)) return digits;
    return null;
}
export function toLocal(intl: string): string {
    const d = intl.startsWith('20') ? '0' + intl.slice(2) : intl;
    return d.replace(/^(\d{3})(\d+)$/, '$1 $2');
}

const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
// "09:00" -> "9:00 ص", "23:00" -> "11:00 م" (Latin digits, written out by hand)
export function fmtClock(hhmm: string): string {
    const [h, m] = hhmm.split(':').map((x) => parseInt(x, 10));
    const suffix = h >= 12 ? 'م' : 'ص';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}
export function hoursText(h: VendorHours): string | null {
    if (h.mode === '24') return 'نعمل على مدار 24 ساعة';
    if (h.mode === 'range' && /^\d\d:\d\d$/.test(h.open) && /^\d\d:\d\d$/.test(h.close)) return `${fmtClock(h.open)} إلى ${fmtClock(h.close)}`;
    return null;
}

// محل واحد بيتكرر لما صاحبه يبعت النموذج أكتر من مرة (مثلاً لأنه مالقاش اسمه في الدليل).
// بنعتمد على الاسم + الرقم: نفس المحل بنفس الرقم = محل واحد.
const shopKey = (shop: Shop) => `${String(shop.name || '').replace(/\s+/g, ' ').trim()}|${shop.tel || shop.phone || ''}`;

export function mergedShops(content: Content): Shop[] {
    const hidden = new Set(content.shopsHidden);
    const seenId = new Set<string>();
    const seenShop = new Set<string>();
    return [...baseShops, ...content.shopsAdded]
        .filter((shop) => {
            if (hidden.has(shop.id) || seenId.has(shop.id)) return false;
            seenId.add(shop.id);
            const key = shopKey(shop);
            if (seenShop.has(key)) return false;
            seenShop.add(key);
            return true;
        })
        .map((shop) => {
            let out = shop;
            // اللي التاجر نفسه بعته هو الأساس: أي رقم حد تاني حطه للمحل ده مبيغلبش رقمه
            const merchantOwn = (shop as Shop & { source?: string }).source === 'submission';
            const override = merchantOwn ? '' : content.shopPhones[shop.id];
            const intl = override ? toIntl(override) : null;
            if (intl) out = { ...out, phone: toLocal(intl), tel: intl, wa: intl };
            // what the shop owner entered on their own vendor link wins over the older data
            const v = content.shopVendor[shop.id];
            if (v && v.phone && /^201[0125][0-9]{8}$/.test(v.phone)) out = { ...out, phone: toLocal(v.phone), tel: v.phone, wa: v.phone };
            if (v && v.hours) {
                const text = hoursText(v.hours);
                if (text) out = { ...out, hours: Object.fromEntries(DAYS.map((d) => [d, text])) };
            }
            return out;
        });
}

export async function fetchLiveContent(): Promise<Content | null> {
    try {
        const res = await fetch(apiUrl('/api/content'), { cache: 'no-cache' });
        if (!res.ok) return null;
        return normalize(await res.json());
    } catch (e) {
        return null;
    }
}

export type SubmitResult = { problem: string | null; shop?: Shop };

// بيرجّع المحل اللي اتسجل على السيرفر نفسه، عشان يظهر في الدليل فورًا من غير ما نستنى الكاش.
export async function submitShop(data: { name: string; cat: string; area: string; phone: string; website?: string }): Promise<SubmitResult> {
    try {
        const res = await fetch(apiUrl('/api/submit-shop'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
        if (res.ok) {
            const ok = (await res.json().catch(() => ({}))) as { shop?: Shop };
            return { problem: null, shop: ok.shop };
        }
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        if (err.error === 'phone') return { problem: 'الرقم لازم يبقى موبايل مصري صحيح (01xxxxxxxxx)' };
        if (err.error === 'name') return { problem: 'اكتب اسم المحل' };
        if (err.error === 'too_many') return { problem: 'حاولت كتير، جرّب بعد شوية' };
        return { problem: 'حصلت مشكلة، جرّب تاني' };
    } catch (e) {
        return { problem: 'مفيش اتصال بالنت' };
    }
}

// أدوات المحتوى: تحديث فوري بعد أي إضافة، عشان اللي بيضيف حاجة يلاقيها على طول.
export type ContentTools = { refresh: () => Promise<void>; addShop: (shop: Shop) => void };
export const ContentToolsCtx = React.createContext<ContentTools>({ refresh: async () => {}, addShop: () => {} });

export const ContentCtx = React.createContext<Content>(bakedContent);
export const useContent = () => React.useContext(ContentCtx);

// ---- admin: the passcode is checked by the server on every call. It is only stored in this browser.
const PASS_KEY = 'sq_admin_pass';
export const adminSession = {
    get: () => { try { return localStorage.getItem(PASS_KEY) || ''; } catch (e) { return ''; } },
    set: (p: string) => { try { localStorage.setItem(PASS_KEY, p); } catch (e) { /* ignore */ } },
    clear: () => { try { localStorage.removeItem(PASS_KEY); } catch (e) { /* ignore */ } },
};

export async function api(pass: string, path: string, method = 'GET', body?: unknown) {
    const res = await fetch(apiUrl(path), {
        method,
        headers: { 'content-type': 'application/json', 'X-Admin-Passcode': pass },
        ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || String(res.status));
    }
    return res.json();
}

export async function verifyAdmin(pass: string): Promise<string | null> {
    try {
        await api(pass, '/api/admin/login', 'POST');
        return null;
    } catch (e) {
        const m = (e as Error).message;
        if (m === 'unauthorized') return 'الباسورد غلط';
        if (m === 'too_many') return 'محاولات كتير، استنى شوية';
        if (m === 'not_configured') return 'الباسورد لسه متظبطش على السيرفر';
        return 'مفيش اتصال بالسيرفر';
    }
}

export const loadForEdit = async (pass: string): Promise<Content> => normalize(await api(pass, '/api/admin/content'));

export const saveContent = (pass: string, content: Content, what: string) =>
    api(pass, '/api/admin/content', 'PUT', { ...content, shopsAdded: undefined, what });
export const addShopApi = (pass: string, shop: unknown) => api(pass, '/api/admin/shops', 'POST', shop);
export const deleteShopApi = (pass: string, id: string) => api(pass, `/api/admin/shops?id=${encodeURIComponent(id)}`, 'DELETE');
export const loadLog = (pass: string): Promise<{ log: { at: string; kind: string; text: string }[] }> => api(pass, '/api/admin/log');
