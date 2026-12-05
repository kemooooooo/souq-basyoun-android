import { json, requireAdmin } from '../../_shared/lib.js';
export async function onRequestPost({ env, request }) {
    return (await requireAdmin(env, request)) || json({ ok: true });
}
