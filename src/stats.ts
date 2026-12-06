import { apiUrl } from './config';
import { api } from './content';

export type Stats = {
    id: string;
    name: string;
    cat: string;
    area: string;
    total: number;
    today: number;
    week: number;
    month: number;
    since: string | null;
    days: { d: string; n: number }[];
};

export async function fetchStats(id: string): Promise<Stats | null> {
    try {
        const res = await fetch(apiUrl('/api/stats?id=' + encodeURIComponent(id)), { cache: 'no-store' });
        if (!res.ok) return null;
        return (await res.json()) as Stats;
    } catch (e) {
        return null;
    }
}

export type TapRow = { id: string; name: string; total: number; month: number; today: number; last: string | null };

export const loadTaps = (pass: string): Promise<{ rows: TapRow[]; total: number; shops: number }> => api(pass, '/api/admin/taps');
