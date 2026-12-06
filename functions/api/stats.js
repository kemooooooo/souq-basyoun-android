import { json, readJson } from '../_shared/lib.js';
import { cairoDay, findShop, shopIdOk } from '../_shared/shop.js';

// The numbers behind one shop's page. Public: it only counts taps, it holds no personal data.
export async function onRequestGet({ env, request }) {
    const id = new URL(request.url).searchParams.get('id') || '';
    if (!shopIdOk(id)) return json({ error: 'bad_id' }, 400);

    const doc = (await readJson(env, 'taps:' + id, null)) || { n: 0, d: {} };
    const days = doc.d && typeof doc.d === 'object' ? doc.d : {};
    const today = cairoDay();
    const monthPrefix = today.slice(0, 7);

    const series = [];
    for (let i = 13; i >= 0; i -= 1) {
        const day = cairoDay(new Date(Date.now() - i * 86400000));
        series.push({ d: day, n: days[day] || 0 });
    }
    const week = series.slice(-7).reduce((sum, point) => sum + point.n, 0);
    const month = Object.keys(days)
        .filter((day) => day.startsWith(monthPrefix))
        .reduce((sum, day) => sum + (days[day] || 0), 0);

    const shop = await findShop(env, id);
    return json({
        id,
        name: shop ? shop.name : '',
        cat: shop ? shop.cat : '',
        area: shop ? shop.area : '',
        total: doc.n || 0,
        today: days[today] || 0,
        week,
        month,
        since: doc.f || null,
        days: series,
    });
}
