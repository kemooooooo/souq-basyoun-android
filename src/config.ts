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
