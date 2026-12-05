import { json } from '../_shared/lib.js';
import { publicBazaar } from '../_shared/vendor.js';
export async function onRequestGet({ env }) {
    return json({ vendors: await publicBazaar(env) });
}
