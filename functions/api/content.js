import { json, readContent, readShops } from '../_shared/lib.js';

// Public: everything the app shows. Drafts are filtered out here, so they never leave the server.
export async function onRequestGet({ env }) {
    const [content, shops] = await Promise.all([readContent(env), readShops(env)]);
    return json({ ...content, posts: (content.posts || []).filter((p) => !p.draft), shopsAdded: shops });
}
