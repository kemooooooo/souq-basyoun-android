import { json, requireAdmin, cleanText, addLog } from '../../_shared/lib.js';
import { isShopId, makeLink } from '../../_shared/vendor.js';

// Admin: get (or create) a shop's vendor token. POST with rotate=1 kills the old link and makes a new one.
async function handle({ env, request }, rotate) {
    const denied = await requireAdmin(env, request);
    if (denied) return denied;
    const u = new URL(request.url);
    const id = u.searchParams.get('id') || '';
    if (!isShopId(id)) return json({ error: 'bad_id' }, 400);
    const name = cleanText(u.searchParams.get('name') || '', 80);
    const token = await makeLink(env, id, name, rotate);
    if (rotate) await addLog(env, 'admin', `رابط جديد لصاحب المحل «${name}» (القديم اتلغى)`);
    return json({ ok: true, token });
}
export const onRequestGet = (ctx) => handle(ctx, false);
export const onRequestPost = (ctx) => handle(ctx, true);
