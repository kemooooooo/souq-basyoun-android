import { json, readJson, requireAdmin } from '../../_shared/lib.js';
export async function onRequestGet({ env, request }) {
    return (await requireAdmin(env, request)) || json({ log: await readJson(env, 'log', []) });
}
