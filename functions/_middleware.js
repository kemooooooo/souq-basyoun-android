// CORS so the Android app (origin https://localhost) can call the API on the same project.
const cors = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'access-control-allow-headers': 'content-type,x-admin-passcode',
    'access-control-max-age': '86400',
};
export async function onRequest(context) {
    if (context.request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const res = await context.next();
    const out = new Response(res.body, res);
    Object.entries(cors).forEach(([k, v]) => out.headers.set(k, v));
    return out;
}
