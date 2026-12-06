import { json, readJson, readShops, requireAdmin } from '../../_shared/lib.js';
import { cairoDay, seedShops } from '../../_shared/shop.js';

// Every shop's numbers in one place, for the admin panel only.
export async function onRequestGet({ env, request }) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;

    const [listed, added] = await Promise.all([env.CONTENT.list({ prefix: 'taps:', limit: 1000 }), readShops(env)]);
    const names = new Map(seedShops.map((shop) => [shop.id, shop.name]));
    added.forEach((shop) => names.set(shop.id, shop.name));

    const keys = listed.keys.map((k) => k.name);
    const docs = await Promise.all(keys.map((key) => readJson(env, key, null)));
    const today = cairoDay();
    const monthPrefix = today.slice(0, 7);

    const rows = keys.map((key, i) => {
        const id = key.slice('taps:'.length);
        const doc = docs[i] || { n: 0, d: {} };
        const days = doc.d && typeof doc.d === 'object' ? doc.d : {};
        return {
            id,
            name: names.get(id) || '',
            total: doc.n || 0,
            month: Object.keys(days)
                .filter((day) => day.startsWith(monthPrefix))
                .reduce((sum, day) => sum + (days[day] || 0), 0),
            today: days[today] || 0,
            last: Object.keys(days).sort().pop() || null,
        };
    });

    rows.sort((a, b) => b.month - a.month || b.total - a.total);
    return json({ rows, total: rows.reduce((sum, row) => sum + row.total, 0), shops: seedShops.length + added.length });
}
