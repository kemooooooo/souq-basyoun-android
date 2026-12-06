import { apiUrl } from './config';

// A tap on "اطلب على واتساب" is the only thing we count. It is sent before WhatsApp opens,
// and a double tap inside 15 seconds counts once.
const recent = new Map<string, number>();

export function trackTap(shopId: string) {
    const now = Date.now();
    if (now - (recent.get(shopId) || 0) < 15000) return;
    recent.set(shopId, now);
    const body = JSON.stringify({ id: shopId });
    try {
        if (typeof navigator.sendBeacon === 'function') {
            const sent = navigator.sendBeacon(apiUrl('/api/tap'), new Blob([body], { type: 'application/json' }));
            if (sent) return;
        }
    } catch (e) {
        /* fall through to fetch */
    }
    try {
        fetch(apiUrl('/api/tap'), { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => undefined);
    } catch (e) {
        /* the tap counter is best effort; it never blocks the order */
    }
}

// The clean address for a shop: a real page with its own preview, not the #/ one.
export const prettyShopUrl = (id: string) => `${window.location.origin}/shop/${encodeURIComponent(id)}`;

export const prettyStatsUrl = (id: string) => `${window.location.origin}/stats/${encodeURIComponent(id)}`;

export async function shareLink(data: { title: string; text?: string; url: string }): Promise<'shared' | 'copied' | 'failed'> {
    const nav = navigator as Navigator & { share?: (payload: { title?: string; text?: string; url?: string }) => Promise<void> };
    if (nav.share) {
        try {
            await nav.share(data);
            return 'shared';
        } catch (e) {
            if ((e as Error).name === 'AbortError') return 'failed';
        }
    }
    try {
        await navigator.clipboard.writeText(data.url);
        return 'copied';
    } catch (e) {
        return 'failed';
    }
}
