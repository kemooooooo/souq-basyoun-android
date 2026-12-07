// عنوان الـAPI (Cloudflare Pages Functions). الموقع بيستخدم نفس الدومين، وتطبيق الأندرويد بيستخدم العنوان ده.
export const API_BASE = 'https://souq-basyoun.pages.dev';

export function apiUrl(path: string): string {
    try {
        const { protocol, hostname } = window.location;
        const sameOrigin = (protocol === 'https:' || protocol === 'http:') && hostname !== 'localhost' && hostname !== '127.0.0.1';
        return (sameOrigin ? '' : API_BASE) + path;
    } catch (e) {
        return API_BASE + path;
    }
}

// التطبيق (APK) لازم يشتغل على الموقع الحقيقي. لو حد بنى نسخة متجمدة جوه التطبيق،
// الصفحة بتحوّل نفسها على الموقع الحقيقي على طول بدل ما تشتغل على نسخة قديمة.
export function isBundledOrigin(): boolean {
    try {
        const { protocol, hostname } = window.location;
        if (protocol === 'file:' || protocol === 'capacitor:') return true;
        return protocol === 'https:' && (hostname === 'localhost' || hostname === '127.0.0.1');
    } catch (e) {
        return false;
    }
}

export function guardLiveOrigin(): boolean {
    if (!isBundledOrigin()) return false;
    const rest = (window.location.pathname.replace(/index\.html$/, '') || '/') + window.location.search + window.location.hash;
    const target = API_BASE + rest;
    if (window.location.href !== target) window.location.replace(target);
    return true;
}
