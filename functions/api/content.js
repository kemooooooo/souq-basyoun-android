import { json, readContent, readShops } from '../_shared/lib.js';
import { readVinfo } from '../_shared/vendor.js';

// Public: everything the app shows. Drafts are filtered out here, so they never leave the server.
export async function onRequestGet({ env }) {
    const [content, shops, shopVendor] = await Promise.all([readContent(env), readShops(env), readVinfo(env)]);
    return json({ ...content, posts: (content.posts || []).filter((p) => !p.draft), shopsAdded: shops, shopVendor });
}
