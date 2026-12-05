import { json } from '../_shared/lib.js';
import { isShopId, readProducts } from '../_shared/vendor.js';
// Public: one shop's products.
export async function onRequestGet({ env, request }) {
    const id = new URL(request.url).searchParams.get('id') || '';
    if (!isShopId(id)) return json({ products: [] });
    return json({ products: await readProducts(env, id) });
}
