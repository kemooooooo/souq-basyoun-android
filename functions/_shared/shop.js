// Shop lookup shared by the shop pages, the stats page and the tap counters.
import index from '../../src/shop-index.json';
import { readContent, readShops } from './lib.js';

export const categories = index.categories;
export const seedShops = index.shops;

export const catLabel = (key) => (index.categories.find((c) => c.key === key) || {}).label || 'محل';

export const catShort = (key) => (index.categories.find((c) => c.key === key) || {}).short || catLabel(key);

export const seedHas = (id) => index.shops.some((s) => s.id === id);

export async function findShop(env, id) {
    if (!id) return null;
    const [content, added] = await Promise.all([readContent(env), readShops(env)]);
    if ((content.shopsHidden || []).includes(id)) return null;
    return index.shops.find((s) => s.id === id) || added.find((s) => s.id === id) || null;
}

// "مفتوح 24 ساعة يوميًا" / "يوميًا 9:00ص إلى 11:00م" when every day is the same, otherwise nothing.
export function hoursSummary(shop) {
    const hours = shop && shop.hours;
    if (!hours) return '';
    const values = Object.values(hours);
    if (!values.length || !values.every((v) => v === values[0])) return '';
    const one = String(values[0]);
    if (one.includes('مدار 24')) return 'مفتوح 24 ساعة يوميًا';
    return 'يوميًا ' + one;
}

// Cairo calendar day, so "today" flips at local midnight, not UTC.
export const cairoDay = (date = new Date()) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);

export const shopIdOk = (id) => /^[A-Za-z0-9_-]{3,90}$/.test(String(id || ''));
