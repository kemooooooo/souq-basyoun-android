import React from 'react';
import coords from './coords.json';

export type Pos = { lat: number; lng: number };
export type GeoState = 'idle' | 'asking' | 'granted' | 'denied' | 'unsupported';

const KEY = 'sq_geo_choice';
const AR = '٠١٢٣٤٥٦٧٨٩';
const arDigits = (v: string) => v.replace(/[0-9]/g, (d) => AR[Number(d)]);

export const coordsOf = (id: string): Pos | null => (coords as Record<string, Pos>)[id] ?? null;

export function distanceKm(a: Pos, b: Pos) {
    const R = 6371;
    const rad = (x: number) => (x * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
}

export function fmtDistance(km: number) {
    if (km < 1) return arDigits(String(Math.max(50, Math.round((km * 1000) / 50) * 50))) + ' م';
    const v = km < 10 ? km.toFixed(1) : String(Math.round(km));
    return arDigits(v).replace('.', '٫') + ' كم';
}

export const directionsUrl = (id: string, p: Pos) =>
    `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&destination_place_id=${encodeURIComponent(id)}`;

type GeoValue = { state: GeoState; pos: Pos | null; ask: () => void; dismiss: () => void };
const GeoCtx = React.createContext<GeoValue>({ state: 'idle', pos: null, ask: () => {}, dismiss: () => {} });
export const useGeo = () => React.useContext(GeoCtx);

export function GeoProvider({ children }: { children: React.ReactNode }) {
    const supported = typeof navigator !== 'undefined' && 'geolocation' in navigator;
    const [state, setState] = React.useState<GeoState>(supported ? 'idle' : 'unsupported');
    const [pos, setPos] = React.useState<Pos | null>(null);

    const ask = React.useCallback(() => {
        if (!supported) return;
        setState('asking');
        navigator.geolocation.getCurrentPosition(
            (p) => {
                setPos({ lat: p.coords.latitude, lng: p.coords.longitude });
                setState('granted');
                try { localStorage.setItem(KEY, 'yes'); } catch (e) { /* ignore */ }
            },
            () => {
                setState('denied');
                try { localStorage.setItem(KEY, 'no'); } catch (e) { /* ignore */ }
            },
            { enableHighAccuracy: false, timeout: 15000, maximumAge: 120000 },
        );
    }, [supported]);

    const dismiss = React.useCallback(() => {
        setState('denied');
        try { localStorage.setItem(KEY, 'no'); } catch (e) { /* ignore */ }
    }, []);

    // Only re-ask silently when the visitor already said yes before.
    React.useEffect(() => {
        let saved = '';
        try { saved = localStorage.getItem(KEY) || ''; } catch (e) { /* ignore */ }
        if (saved === 'yes') ask();
        else if (saved === 'no') setState('denied');
    }, [ask]);

    return <GeoCtx.Provider value={{ state, pos, ask, dismiss }}>{children}</GeoCtx.Provider>;
}

export function GeoPrompt() {
    const { state, ask, dismiss } = useGeo();
    if (state === 'granted' || state === 'unsupported') return null;
    if (state === 'denied') return null;
    return (
        <div className="sq-geo">
            <p className="sq-geo-text">
                {state === 'asking'
                    ? 'ثواني... بنحدد مكانك.'
                    : 'تحب نعرّفك كل محل بعيد عنك قد إيه ونرتبلك الأقرب الأول؟ هنستخدم موقع موبايلك بس عشان نحسب المسافة، ومش بنحفظه ولا بنبعته لحد.'}
            </p>
            {state === 'idle' ? (
                <div className="sq-geo-actions">
                    <button type="button" className="sq-geo-yes" onClick={ask}>اسمح بالموقع</button>
                    <button type="button" className="sq-geo-no" onClick={dismiss}>مش دلوقتي</button>
                </div>
            ) : null}
        </div>
    );
}
