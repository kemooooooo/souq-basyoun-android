import React, { useMemo, useState } from 'react';
import { Closing, FileCard, Link, NavLink, TextLink, usePath, getReturnPath } from '@instinct/files';
import { categories, type Shop } from './shops';
import type { Driver, DriverType } from './drivers';
import { driverTypes, driverTypeLabel, hoursLabel } from './drivers';
import { ContentCtx, ContentToolsCtx, bakedContent, fetchLiveContent, submitShop, mergedShops, useContent, type Content, type Post } from './content';
import { GeoPrompt, GeoProvider, coordsOf, directionsUrl, distanceKm, fmtDistance, useGeo, type Pos } from './geo';
import { Admin } from './admin';
import { Bazaar, BazaarJoin, Shelf, ShopProducts, VendorPage } from './vendor';
import { prettyShopUrl, prettyStatsUrl, shareLink, trackTap } from './track';
import { fetchStats, type Stats } from './stats';

type InstallPrompt = { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

function useInstall() {
    const [prompt, setPrompt] = React.useState<InstallPrompt | null>(null);
    const [installed, setInstalled] = React.useState(false);
    const [iosHint, setIosHint] = React.useState(false);

    React.useEffect(() => {
        const standalone =
            (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
            (navigator as unknown as { standalone?: boolean }).standalone === true;
        if (standalone) setInstalled(true);

        const onPrompt = (event: Event) => {
            event.preventDefault();
            setPrompt(event as unknown as InstallPrompt);
        };
        const onInstalled = () => {
            setInstalled(true);
            setPrompt(null);
        };
        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);

        const ua = navigator.userAgent || '';
        const isIOS = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
        if (isIOS && !standalone) setIosHint(true);

        return () => {
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    const install = async () => {
        if (!prompt) return;
        await prompt.prompt();
        try {
            await prompt.userChoice;
        } catch (error) {
            /* the browser may refuse to report the choice */
        }
        setPrompt(null);
    };

    return { canInstall: Boolean(prompt), installed, iosHint, install };
}

function InstallBar({ compact = false }: { compact?: boolean }) {
    const { canInstall, installed, iosHint, install } = useInstall();
    if (installed) return null;
    if (canInstall) {
        return (
            <button type="button" className={compact ? 'sq-install sq-install-link' : 'sq-install'} onClick={install}>
                {compact ? 'ثبّت التطبيق' : 'ثبّت التطبيق على موبايلك'}
            </button>
        );
    }
    if (iosHint) {
        return <p className="sq-install-hint">على الآيفون: من زر المشاركة اختار «إضافة إلى الشاشة الرئيسية».</p>;
    }
    return null;
}

// Numbers are always Latin 0-9, formatted explicitly (never through the browser locale).
const ar = (value: string | number) => String(value);
const CHECKED = '5 ديسمبر 2026';

const catOf = (key: string) => categories.find((item) => item.key === key);
const is24 = (text: string) => text.includes('مدار 24');
const cleanHours = (text: string) => text.replace('نعمل على مدار 24 ساعة', '24 ساعة');
const toLatin = (text: string) =>
    text.replace(/[0-9]/g, (digit) => String('0123456789'.indexOf(digit))).replace(/([0-9])([صم])/g, '$1 $2');

function TimeText({ text }: { text: string }) {
    const parts = toLatin(text).split(' إلى ');
    return (
        <>
            {parts.map((part, index) => (
                <React.Fragment key={index}>
                    {index > 0 ? ' إلى ' : null}
                    <span dir="rtl" className="sq-time">{part}</span>
                </React.Fragment>
            ))}
        </>
    );
}


function useOffline() {
    const [off, setOff] = React.useState(typeof navigator !== 'undefined' && navigator.onLine === false);
    React.useEffect(() => {
        const on = () => setOff(false);
        const down = () => setOff(true);
        window.addEventListener('online', on);
        window.addEventListener('offline', down);
        return () => { window.removeEventListener('online', on); window.removeEventListener('offline', down); };
    }, []);
    return off;
}

const initial = (name: string) => {
    const stripped = name.replace(/^(سوبر ماركت|محلات|محل|مركز|شركة|مطعم|مشويات|صيدليات|صيدلية)\s+/, '').trim();
    const word = stripped.split(/\s+/).find((part) => part.length > 1 && !/^[اأإآ]/.test(part)) || stripped;
    return (word.replace(/^ال/, '') || word).charAt(0);
};

function hoursLine(shop: Shop) {
    if (!shop.hours) return null;
    const values = Object.values(shop.hours);
    if (values.length === 7 && values.every((value) => value === values[0])) {
        if (is24(values[0])) return 'مفتوح 24 ساعة يوميًا';
        return <span>يوميًا <TimeText text={cleanHours(values[0])} /></span>;
    }
    return null;
}

const waLink = (shop: Shop) =>
    `https://wa.me/${shop.wa}?text=${encodeURIComponent('السلام عليكم، جاي من دليل سوق بسيون. عايز أطلب: ')}`;

function Stars({ shop }: { shop: Shop }) {
    if (!shop.rating || !shop.reviews) return null;
    return (
        <span className="sq-rating">
            <span dir="ltr" className="sq-time">{shop.rating.toFixed(1)}</span> من 5 · <span dir="ltr" className="sq-time">{shop.reviews}</span> تقييم على جوجل
        </span>
    );
}

function ShopCard({ shop }: { shop: Shop }) {
    const cat = catOf(shop.cat);
    const km = useDistance()(shop);
    return (
        <article className="sq-card">
            <div className="sq-card-top">
                <span className="sq-avatar" aria-hidden="true">{initial(shop.name)}</span>
                <div className="sq-card-text">
                    <Link to={`/shop/${shop.id}`} className="sq-name">{shop.name}</Link>
                    <p className="sq-meta">{cat ? `${cat.short} · ` : ''}{shop.area}{km !== null ? <> · <span className="sq-dist">{fmtDistance(km)}</span></> : null}{(shop as Shop & { source?: string }).source === 'submission' ? <> · <span className="sq-new">أضافه صاحب المحل</span></> : null}</p>
                </div>
            </div>
            <div className="sq-actions">
                {shop.wa ? (
                    <a className="sq-btn sq-btn-wa" href={waLink(shop)} onClick={() => trackTap(shop.id)} target="_blank" rel="noopener noreferrer">
                        <WaIcon />
                        اطلب على واتساب
                    </a>
                ) : null}
                {shop.tel ? (
                    <a className="sq-btn sq-btn-call" href={`tel:+${shop.tel}`}>اتصل</a>
                ) : null}
                {!shop.wa && !shop.tel ? (
                    <Link className="sq-btn sq-btn-call" to={`/shop/${shop.id}`}>شوف التفاصيل</Link>
                ) : null}
            </div>
        </article>
    );
}



import { PricesPage, PriceForm, ShopPrices } from './prices';

const CAT_ICONS: Record<string, React.ReactNode> = {
    grocery: (<><path d="M4 5h2l2.2 9.5h9.3L20 8H7" /><circle cx="10" cy="19" r="1.3" /><circle cx="17" cy="19" r="1.3" /></>),
    produce: (<><path d="M19.2 4.8c-7.6 0-12.4 3.5-12.4 8.4 0 1.7.6 3.1 1.7 4.2 5.1 2.1 10.7-1.9 10.7-12.6Z" /><path d="M7.6 18.6C9.6 14.4 12.6 10.8 16.4 8.4" /></>),
    pharmacy: (<><path d="M7 10h10l-1.1 7.4a2 2 0 0 1-2 1.7h-3.8a2 2 0 0 1-2-1.7Z" /><path d="M6.2 10h11.6" /><path d="M14.7 9.4 17.1 4.7" /><circle cx="17.8" cy="3.9" r="1.2" /></>),
    mobile: (<><rect x="7" y="3" width="10" height="18" rx="2.5" /><path d="M11 18h2" /></>),
    hardware: (<><path d="M14.6 4.2a4.4 4.4 0 0 0 4.2 5.5l-8.6 8.6a2.2 2.2 0 1 1-3.1-3.1l8.6-8.6a4.4 4.4 0 0 0-1.1-2.4Z" /></>),
    clothes: (<><path d="M9 4 4.6 6.6 6.1 11l1.9-1v10h8V10l1.9 1 1.5-4.4L15 4l-3 2Z" /></>),
    restaurant: (<><path d="M8 3v6a2 2 0 0 0 4 0V3" /><path d="M10 11v10" /><path d="M16 3c1.6 2 1.6 5 1.6 7S17 13.5 16 13.5V21" /></>),
    electric: (<><path d="M13 3 6 13h5l-1 8 7-10h-5l1-8Z" /></>),
    garage: (<><path d="M5.5 16.5h13" /><path d="M6.8 16.5v-4.2L8.6 8h6.8l1.8 4.3v4.2" /><circle cx="8.8" cy="17" r="1.4" /><circle cx="15.2" cy="17" r="1.4" /></>),
};

function CatIcon({ cat }: { cat: string }) {
    return (
        <span className="sq-cat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {CAT_ICONS[cat] ?? <circle cx="12" cy="12" r="8" />}
            </svg>
        </span>
    );
}

function WaIcon() {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="sq-wa-icon">
            <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M8.6 8.4c.3-.6.9-.6 1.2-.6.3 0 .5.1.7.5l.5 1.2c.1.3 0 .5-.2.7l-.4.4c-.1.2-.2.3 0 .6.4.6 1.2 1.4 2 1.8.3.1.4.1.6-.1l.4-.5c.2-.2.4-.2.6-.1l1.2.6c.3.2.4.3.4.6 0 .4-.4 1.3-1 1.6-.5.3-1.2.4-2 .2-1-.3-2.2-1-3.2-2-1-1-1.7-2.1-2-3.1-.2-.8-.1-1.5.2-1.9Z" fill="currentColor" />
        </svg>
    );
}

function SearchPill({ value, onChange }: { value: string; onChange: (next: string) => void }) {
    return (
        <div className="sq-search">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="sq-search-icon">
                <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M16.5 16.5 21 21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder="دور على محل أو مطعم..."
                aria-label="دور على محل أو مطعم"
            />
            {value ? (
                <button type="button" className="sq-clear" onClick={() => onChange('')} aria-label="امسح البحث">×</button>
            ) : null}
        </div>
    );
}

function CategoryGrid({ cat, onPick, counts }: { cat: string; onPick: (next: string) => void; counts: Record<string, number> }) {
    return (
        <div className="sq-cats" role="group" aria-label="الأقسام">
            {categories.map((item) => (
                <button
                    key={item.key}
                    type="button"
                    className={cat === item.key ? 'sq-cat is-on' : 'sq-cat'}
                    data-cat={item.key}
                    onClick={() => onPick(cat === item.key ? 'all' : item.key)}
                >
                    <CatIcon cat={item.key} />
                    <span className="sq-cat-name">{item.short}</span>
                    <span className="sq-cat-count"><bdi>{ar(counts[item.key] ?? 0)}</bdi> محل</span>
                </button>
            ))}
        </div>
    );
}

const useShops = () => {
    const content = useContent();
    return useMemo(() => mergedShops(content), [content]);
};
const shopPos = (shop: Shop): Pos | null => {
    const own = shop as Shop & { lat?: number; lng?: number };
    if (typeof own.lat === 'number' && typeof own.lng === 'number') return { lat: own.lat, lng: own.lng };
    return coordsOf(shop.id);
};
function useDistance() {
    const { pos } = useGeo();
    return (shop: Shop): number | null => {
        const p = shopPos(shop);
        return pos && p ? distanceKm(pos, p) : null;
    };
}

function Notice() {
    const { announcement } = useContent();
    const [open, setOpen] = useState(false);
    if (!announcement.show || !announcement.text.trim()) return null;
    return (
        <aside className="sq-notice">
            <button type="button" className="sq-notice-head" onClick={() => setOpen(!open)} aria-expanded={open}>
                <span className="sq-soon-badge">{announcement.title || 'قريبًا'}</span>
                <span className="sq-notice-caret" aria-hidden="true">{open ? '▲' : '▼'}</span>
            </button>
            {open ? <p>{announcement.text}</p> : null}
        </aside>
    );
}

function Directory({ startCat }: { startCat?: string }) {
    const shops = useShops();
    const distOf = useDistance();
    const { state } = useGeo();
    const [nearest, setNearest] = useState(true);
    const [cat, setCat] = useState(startCat ?? 'all');
    const [query, setQuery] = useState('');

    const counts = useMemo(() => {
        const result: Record<string, number> = {};
        shops.forEach((shop) => { result[shop.cat] = (result[shop.cat] ?? 0) + 1; });
        return result;
    }, [shops]);

    const list = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return shops.filter((shop) => {
            if (cat !== 'all' && shop.cat !== cat) return false;
            if (!needle) return true;
            const category = catOf(shop.cat);
            const hay = [shop.name, shop.area, category?.label ?? '', category?.short ?? ''].join(' ').toLowerCase();
            return hay.includes(needle);
        });
    }, [cat, query, shops]);

    const sorted = useMemo(() => {
        if (state !== 'granted' || !nearest) return list;
        return [...list].sort((a, b) => (distOf(a) ?? Infinity) - (distOf(b) ?? Infinity));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [list, state, nearest]);

    return (
        <div className="sq-stack">
            <SearchPill value={query} onChange={setQuery} />

            <section className="sq-block">
                <div className="sq-block-head">
                    <h2>اختار القسم</h2>
                    <span>{ar(shops.length)} محل</span>
                </div>
                <CategoryGrid cat={cat} onPick={setCat} counts={counts} />
            </section>

            <Link to="/prices" className="sq-tuk sq-tuk-prices">
                <span className="sq-tuk-text">
                    <span className="sq-tuk-title">أسعار النهاردة</span>
                    <span className="sq-tuk-sub">أسعار بيبعتها أصحاب المحلات بنفسهم، وفيه خصم لمستخدمين سوق بسيون</span>
                </span>
                <span className="sq-tuk-arrow" aria-hidden="true">‹</span>
            </Link>

            <GeoPrompt />

            <section className="sq-block">
                <div className="sq-block-head">
                    <h2>{cat === 'all' ? 'كل المحلات' : catOf(cat)?.label}</h2>
                    <span>{ar(list.length)} محل</span>
                </div>

                {cat !== 'all' ? (
                    <button type="button" className="sq-reset" onClick={() => setCat('all')}>
                        اعرض كل الأقسام
                    </button>
                ) : null}

                {state === 'granted' ? (
                    <button type="button" className={nearest ? 'sq-cat is-on sq-sort' : 'sq-cat sq-sort'} onClick={() => setNearest(!nearest)}>
                        {nearest ? 'مرتّبة: الأقرب ليك أولًا' : 'رتّب بالأقرب'}
                    </button>
                ) : null}

                {list.length === 0 ? (
                    <p className="sq-empty">مفيش نتايج. جرّب اسم تاني أو اختار قسم مختلف.</p>
                ) : (
                    <div className="sq-list">
                        {sorted.map((shop) => <ShopCard key={shop.id} shop={shop} />)}
                    </div>
                )}
            </section>

            <Link to="/tuk-tuk" className="sq-tuk">
                <span className="sq-tuk-text">
                    <span className="sq-tuk-title">توك توك وعربيات توصيل</span>
                    <span className="sq-tuk-sub">سواقين بسيون — قسم لوحده</span>
                </span>
                <span className="sq-tuk-arrow" aria-hidden="true">‹</span>
            </Link>

            <Notice />
        </div>
    );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="sq-info-row">
            <span className="sq-info-label">{label}</span>
            <span className="sq-info-value">{value}</span>
        </div>
    );
}

function ShopPage({ id }: { id: string }) {
    const shops = useShops();
    const distOf = useDistance();
    const [shareMsg, setShareMsg] = React.useState('');
    const ctaRef = React.useRef<HTMLAnchorElement | null>(null);
    const [barOn, setBarOn] = React.useState(false);
    const shop = shops.find((item) => item.id === id);
    const shopId = shop ? shop.id : '';

    // The order bar at the bottom only comes up once the real button scrolls away.
    React.useEffect(() => {
        const el = ctaRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') return;
        const below = () => el.getBoundingClientRect().top > window.innerHeight - 80;
        if (below()) setBarOn(true);
        if (typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver((entries) => setBarOn(!entries[0].isIntersecting), { rootMargin: '0px 0px -96px 0px' });
        observer.observe(el);
        return () => observer.disconnect();
    }, [shopId]);

    if (!shop) {
        return (
            <div className="sq-empty">
                <p>المحل مش موجود في الدليل.</p>
                <Link className="sq-more" to="/shops">ارجع للدليل</Link>
            </div>
        );
    }
    const cat = catOf(shop.cat);
    const line = hoursLine(shop);
    const km = distOf(shop);
    const spot = shopPos(shop);
    const share = async () => {
        const result = await shareLink({ title: shop.name, text: `${shop.name} — ${cat?.label ?? ''} في بسيون`, url: prettyShopUrl(shop.id) });
        setShareMsg(result === 'copied' ? 'اتنسخ اللينك، ابعته لأي حد ✓' : result === 'failed' ? 'خد اللينك من فوق وابعته' : '');
    };
    return (
        <div>
            <div className="sq-hero sq-hero-shop">
                <Link to={getReturnPath()} className="sq-back">رجوع</Link>
                <span className="sq-avatar sq-avatar-big" aria-hidden="true">{initial(shop.name)}</span>
                <h2 className="sq-hero-title">{shop.name}</h2>
                <p className="sq-hero-sub">{cat ? `${cat.label} · ` : ''}{shop.area} · بسيون</p>
                <Stars shop={shop} />
            </div>

            {shop.wa ? (
                <a className="sq-cta" ref={ctaRef} href={waLink(shop)} onClick={() => trackTap(shop.id)} target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="sq-cta-icon">
                        <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                        <path d="M8.6 8.4c.3-.6.9-.6 1.2-.6.3 0 .5.1.7.5l.5 1.2c.1.3 0 .5-.2.7l-.4.4c-.1.2-.2.3 0 .6.4.6 1.2 1.4 2 1.8.3.1.4.1.6-.1l.4-.5c.2-.2.4-.2.6-.1l1.2.6c.3.2.4.3.4.6 0 .4-.4 1.3-1 1.6-.5.3-1.2.4-2 .2-1-.3-2.2-1-3.2-2-1-1-1.7-2.1-2-3.1-.2-.8-.1-1.5.2-1.9Z" fill="currentColor" />
                    </svg>
                    اطلب على واتساب
                </a>
            ) : null}
            {shop.tel && shop.wa ? (
                <a className="sq-cta sq-cta-ghost" href={`tel:+${shop.tel}`}>اتصل بالمحل</a>
            ) : null}
            {shop.tel && !shop.wa ? (
                <a className="sq-cta" href={`tel:+${shop.tel}`}>اطلب بالتليفون</a>
            ) : null}

            {shop.phone ? <p className="sq-phone"><bdi dir="ltr">{shop.phone}</bdi></p> : null}

            <ShopPrices shopName={shop.name} />

            <p className="sq-note">المحل هو اللي بيأكد الطلب والسعر والتوصيل على واتساب.</p>

            <div className="sq-panel">
                {km !== null ? <InfoRow label="المسافة منك" value={fmtDistance(km)} /> : null}
                <InfoRow label="التوصيل" value={shop.delivery ? 'مكتوب على الخريطة إنه بيوصّل' : 'مش موضح على الخريطة'} />
                <InfoRow
                    label="الطلب"
                    value={shop.wa ? 'واتساب أو تليفون' : shop.tel ? 'تليفون' : 'على المحل'}
                />
                <InfoRow label="المواعيد" value={line ?? (shop.hours ? 'مواعيد كل يوم تحت' : 'مش موضحة على الخريطة')} />
            </div>

            {spot ? (
                <a className="sq-cta sq-cta-ghost" href={directionsUrl(shop.id, spot)} target="_blank" rel="noopener noreferrer">الاتجاهات على الخريطة</a>
            ) : null}

            {shop.hours && !line ? (
                <div className="sq-panel sq-hours">
                    {Object.entries(shop.hours).map(([day, time]) => (
                        <div className="sq-info-row" key={day}>
                            <span className="sq-info-label">{day}</span>
                            <span className="sq-info-value"><TimeText text={cleanHours(time)} /></span>
                        </div>
                    ))}
                </div>
            ) : null}

            <ShopProducts id={shop.id} />

            <div className="sq-panel sq-steps">
                <h3>إزاي الطلب بيمشي</h3>
                <ol>
                    <li>تكتب طلبك على واتساب من الزرار الأخضر.</li>
                    <li>المحل يأكد الطلب والسعر والتوصيل.</li>
                    <li>الطلب يوصلك لحد الباب.</li>
                </ol>
            </div>

            <button type="button" className="sq-cta sq-cta-ghost" onClick={share}>شارك المحل مع أصحابك</button>
            {shareMsg ? <p className="sq-fine" style={{ textAlign: 'center' }}>{shareMsg}</p> : null}

            {shop.map ? (
                <p className="sq-map-link">
                    <TextLink href={shop.map}>افتح المكان على خرائط جوجل</TextLink>
                </p>
            ) : null}
            <p className="sq-fine">
                {shop.phone ? 'الرقم والمواعيد من صفحة المحل على خرائط جوجل. ' : 'المحل ملوش رقم على خرائط جوجل. '}
                اتشيكت {CHECKED}. السعر والتوصيل بيتفقوا مع المحل نفسه.
            </p>

            {shop.wa && barOn ? (
                <div className="sq-orderbar">
                    <a className="sq-cta" href={waLink(shop)} onClick={() => trackTap(shop.id)} target="_blank" rel="noopener noreferrer">
                        اطلب على واتساب
                    </a>
                    {shop.tel ? <a className="sq-cta sq-cta-ghost sq-orderbar-call" href={`tel:+${shop.tel}`}>اتصل</a> : null}
                </div>
            ) : null}
        </div>
    );
}

function TukTuk() {
    const { drivers } = useContent();
    const [kind, setKind] = React.useState<'all' | DriverType>('all');
    const shown = kind === 'all' ? drivers : drivers.filter((d: Driver) => (d.type || 'tuk') === kind);
    return (
        <div>
            <div className="sq-hero">
                <h2 className="sq-hero-title">توك توك وتوصيل</h2>
                <p className="sq-hero-sub">قسم لوحده، مش محلات</p>
            </div>

            {drivers.length > 0 ? (<>
                <div className="sq-chips" role="group" aria-label="نوع السواق">
                    {([{ key: 'all', label: 'الكل' }, ...driverTypes] as { key: 'all' | DriverType; label: string }[]).map((t) => (
                        <button key={t.key} type="button" className={'sq-chip' + (kind === t.key ? ' is-on' : '')} aria-pressed={kind === t.key} onClick={() => setKind(t.key)}>{t.label}</button>
                    ))}
                </div>
                {shown.length === 0 ? <p className="sq-fine" style={{ textAlign: 'center', margin: '16px 0' }}>مفيش سواقين من النوع ده لسه.</p> : null}
                <div className="sq-list">
                    {shown.map((d: Driver) => (
                        <article key={d.id} className="sq-card">
                            <div className="sq-card-body">
                                <span className="sq-avatar" aria-hidden="true">{d.name.charAt(0)}</span>
                                <div className="sq-card-text">
                                    <span className="sq-name">{d.name}</span>
                                    <p className="sq-meta"><span className="sq-badge">{driverTypeLabel(d.type)}</span> {d.area}</p>
                                    <p className="sq-meta">{hoursLabel(d.from, d.to)}</p>
                                </div>
                            </div>
                            <div className="sq-actions">
                                {d.wa ? <a className="sq-btn sq-btn-wa" href={`https://wa.me/${d.wa}`} target="_blank" rel="noopener noreferrer">واتساب</a> : null}
                                {d.tel ? <a className="sq-btn sq-btn-call" href={`tel:+${d.tel}`}>اتصل</a> : null}
                            </div>
                        </article>
                    ))}
                </div>
            </>) : (
            <div className="sq-soon">
                <span className="sq-soon-badge">قريب</span>
                <h3>السواقين جايين قريب</h3>
                <p>بنجمع أرقام التكاتك والعربيات ونص النقل والجامبو والتروسيكلات وسوزوكي فان في بسيون.</p>
                <p className="sq-soon-sub">أول ما الأرقام تتجمع، كل سواق هيبقى ليه اسمه والمنطقة وزرار اتصال.</p>
            </div>
            )}

            <Link to="/shops" className="sq-more">ارجع للمحلات</Link>
        </div>
    );
}

function AddShop() {
    const tools = React.useContext(ContentToolsCtx);
    const [name, setName] = useState('');
    const [cat, setCat] = useState('grocery');
    const [phone, setPhone] = useState('');
    const [area, setArea] = useState('');
    const [website, setWebsite] = useState(''); // hidden field, bots only
    const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
    const [error, setError] = useState('');

    const send = async () => {
        setError('');
        setState('sending');
        const { problem, shop } = await submitShop({ name, cat, area, phone, website });
        if (problem) {
            setError(problem);
            setState('idle');
            return;
        }
        // المحل بيظهر في الدليل على طول من غير ما نستنى تحديث الكاش
        if (shop) tools.addShop(shop);
        setState('done');
        void tools.refresh();
    };

    if (state === 'done') {
        return (
            <div>
                <div className="sq-hero">
                    <h2 className="sq-hero-title">تمام، المحل اتضاف</h2>
                    <p className="sq-hero-sub">{name} بقى ظاهر في الدليل</p>
                </div>
                <p className="sq-note sq-note-strong">افتح الدليل وهتلاقيه في قسمه. لو في غلطة في البيانات، ابعت لنا ونصلحها.</p>
                <Link to="/shops" className="sq-more">ارجع للدليل</Link>
            </div>
        );
    }

    return (
        <div>
            <div className="sq-hero">
                <h2 className="sq-hero-title">أضف محلك</h2>
                <p className="sq-hero-sub">الدليل مجاني لمحلات بسيون</p>
            </div>

            <p className="sq-note sq-note-strong">
                املا البيانات واضغط إضافة، والمحل بيظهر في الدليل على طول. اكتب رقم موبايلك الحقيقي، لأنه بيظهر للناس زرار اتصال وواتساب.
            </p>

            <form className="sq-form" onSubmit={(event) => { event.preventDefault(); if (state !== 'sending') send(); }}>
                <label>
                    اسم المحل
                    <input value={name} onChange={(event) => setName(event.target.value)} placeholder="مثال: سوبر ماركت الخير" />
                </label>
                <label>
                    النوع
                    <select value={cat} onChange={(event) => setCat(event.target.value)}>
                        {categories.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
                    </select>
                </label>
                <label>
                    التليفون (موبايل)
                    <input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" dir="ltr" placeholder="01xxxxxxxxx" />
                </label>
                <label>
                    المنطقة أو العلامة
                    <input value={area} onChange={(event) => setArea(event.target.value)} placeholder="مثال: شارع 23 يوليو، أمام البريد" />
                </label>
                <label className="sq-hp" aria-hidden="true">
                    الموقع
                    <input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
                </label>
                {error ? <p className="sq-bad">{error}</p> : null}
                <button type="submit" className="sq-cta" disabled={state === 'sending' || !name.trim() || !phone.trim()}>
                    {state === 'sending' ? 'ثواني...' : 'أضف المحل'}
                </button>
            </form>
        </div>
    );
}

function About() {
    const shops = useShops();
    const { about } = useContent();
    const withPhone = shops.filter((shop) => shop.phone).length;
    const withHours = shops.filter((shop) => shop.hours).length;
    const delivery = shops.filter((shop) => shop.delivery).length;
    return (
        <div>
            <div className="sq-hero">
                <h2 className="sq-hero-title">عن سوق بسيون</h2>
                <p className="sq-hero-sub">دليل محلات ومطاعم بسيون</p>
            </div>
            {about.show && about.text.trim() ? (
                <section className="sq-panel sq-maker">
                    <h3>{about.title || 'عن صانع التطبيق'}</h3>
                    {about.text.split(/\n+/).filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
                </section>
            ) : null}
            <div className="sq-panel">
                <InfoRow label="أماكن في الدليل" value={ar(shops.length)} />
                <InfoRow label="فيها رقم تليفون" value={ar(withPhone)} />
                <InfoRow label="فيها مواعيد" value={ar(withHours)} />
                <InfoRow label="مكتوب إنها بتوصّل" value={ar(delivery)} />
            </div>
            <div className="sq-panel sq-text">
                <p>كل الأماكن هنا محلات ومطاعم حقيقية داخل بسيون، جبتها من خرائط جوجل قسم قسم. مفيش محل ولا رقم ولا مواعيد متألفة.</p>
                <p>علامة «توصيل» بتظهر بس لما صفحة المحل على جوجل تقول إنه بيوصّل. مفيش أسعار توصيل أو حد أدنى للطلب هنا، لأنها مش منشورة؛ بتتفق مع المحل على واتساب.</p>
                <p>الطلب بيتم على واتساب المحل نفسه. الدليل مبياخدش فلوس ومفيش دفع أونلاين، ومفيش سلة ولا أوردر بيتسجل على الموقع.</p>
                <p>الأرقام والمواعيد اتقرت من صفحات المحلات على خرائط جوجل في {CHECKED}. لو لقيت رقم اتغير، قولنا.</p>
            </div>
        </div>
    );
}

function Tabs() {
    return (
        <nav className="sq-tabs" aria-label="أقسام الدليل">
            <NavLink to="/" end className="sq-tab"><span>المحلات</span></NavLink>
            <NavLink to="/tuk-tuk" className="sq-tab"><span>السواقين</span></NavLink>
            <NavLink to="/add" className="sq-tab"><span>أضف محلك</span></NavLink>
            <NavLink to="/bazaar" className="sq-tab"><span>البازار</span></NavLink>
        </nav>
    );
}

function SubNav() {
    return (
        <nav className="sq-subnav" aria-label="روابط تانية">
            <NavLink to="/blog" className="sq-sublink"><span>المدونة</span></NavLink>
            <NavLink to="/about" className="sq-sublink"><span>عن التطبيق</span></NavLink>
        </nav>
    );
}

const fmtDate = (iso: string) => {
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) return iso;
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

function Blog() {
    const { posts } = useContent();
    const list = posts.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
    return (
        <div className="sq-stack">
            <div className="sq-hero">
                <h2 className="sq-hero-title">مدونة سوق بسيون</h2>
                <p className="sq-hero-sub">أخبار السوق ونصايح وحكايات التجار</p>
            </div>
            {list.length === 0 ? <p className="sq-empty">لسه مفيش مقالات.</p> : null}
            <div className="sq-list">
                {list.map((p) => (
                    <article key={p.slug} className="sq-post-card">
                        <span className="sq-post-tag">{p.tag}</span>
                        <Link to={`/blog/${p.slug}`} className="sq-name">{p.title}</Link>
                        <p className="sq-meta">{p.excerpt}</p>
                        <p className="sq-fine">{fmtDate(p.date)}</p>
                    </article>
                ))}
            </div>
        </div>
    );
}

function PostBody({ body }: { body: string }) {
    return (
        <div className="sq-post-body">
            {body.split(/\n\s*\n/).map((block, i) => {
                const lines = block.split('\n').filter(Boolean);
                if (lines.length && lines.every((l) => l.startsWith('- '))) {
                    return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
                }
                if (block.startsWith('## ')) {
                    return (
                        <React.Fragment key={i}>
                            <h3>{block.slice(3).split('\n')[0]}</h3>
                            {block.split('\n').slice(1).join('\n').trim() ? <p>{block.split('\n').slice(1).join('\n').trim()}</p> : null}
                        </React.Fragment>
                    );
                }
                return <p key={i}>{block}</p>;
            })}
        </div>
    );
}

function PostPage({ slug }: { slug: string }) {
    const { posts } = useContent();
    const post: Post | undefined = posts.find((p) => p.slug === slug && !p.draft);
    if (!post) {
        return (
            <div className="sq-empty">
                <p>المقال مش موجود.</p>
                <Link className="sq-more" to="/blog">ارجع للمدونة</Link>
            </div>
        );
    }
    return (
        <div>
            <div className="sq-hero sq-hero-shop">
                <Link to="/blog" className="sq-back">المدونة</Link>
                <h2 className="sq-hero-title">{post.title}</h2>
                <p className="sq-hero-sub">{post.tag} · {fmtDate(post.date)}</p>
            </div>
            <div className="sq-panel sq-text"><PostBody body={post.body} /></div>
            <Link to="/shops" className="sq-more">ارجع للمحلات</Link>
        </div>
    );
}

function StatsPage({ id }: { id: string }) {
    const [data, setData] = React.useState<Stats | null>(null);
    const [failed, setFailed] = React.useState(false);
    const [shareMsg, setShareMsg] = React.useState('');
    const shops = useShops();

    React.useEffect(() => {
        let alive = true;
        fetchStats(id).then((next) => {
            if (!alive) return;
            if (next) setData(next);
            else setFailed(true);
        });
        return () => { alive = false; };
    }, [id]);

    const shop = shops.find((item) => item.id === id);
    const name = (data && data.name) || (shop ? shop.name : '');
    const share = async () => {
        const result = await shareLink({ title: `أرقام ${name} — سوق بسيون`, url: prettyStatsUrl(id) });
        setShareMsg(result === 'copied' ? 'اتنسخ اللينك ✓' : result === 'failed' ? 'خد اللينك من فوق' : '');
    };

    if (failed) {
        return (
            <div className="sq-empty">
                <p>مقدرناش نجيب الأرقام. جرّب تحديث الصفحة.</p>
                <Link className="sq-more" to="/shops">ارجع للدليل</Link>
            </div>
        );
    }

    const max = Math.max(1, ...(data ? data.days.map((point) => point.n) : [0]));

    return (
        <div className="sq-stack">
            <div className="sq-hero sq-hero-shop">
                <Link to={getReturnPath()} className="sq-back">رجوع</Link>
                <h2 className="sq-hero-title">أرقام {name}</h2>
                <p className="sq-hero-sub">كل دوسة على «اطلب على واتساب» من صفحة المحل بتتحسب هنا</p>
            </div>

            <div className="sq-big">
                <span className="sq-big-n">{data ? ar(data.total) : '...'}</span>
                <span className="sq-big-l">دوسة على زرار واتساب</span>
                {data && data.since ? <span className="sq-big-s">من أول {fmtDate(data.since)}</span> : null}
            </div>

            <div className="sq-three">
                <div className="sq-mini-card"><span className="sq-mini-n">{data ? ar(data.today) : '...'}</span><span className="sq-mini-l">النهارده</span></div>
                <div className="sq-mini-card"><span className="sq-mini-n">{data ? ar(data.week) : '...'}</span><span className="sq-mini-l">آخر 7 أيام</span></div>
                <div className="sq-mini-card"><span className="sq-mini-n">{data ? ar(data.month) : '...'}</span><span className="sq-mini-l">الشهر ده</span></div>
            </div>

            <section className="sq-block">
                <div className="sq-block-head">
                    <h2>آخر 14 يوم</h2>
                    <span>دوسة في اليوم</span>
                </div>
                <div className="sq-chart" role="img" aria-label="دوسات آخر 14 يوم">
                    {data
                        ? data.days.map((point) => (
                            <div className="sq-bar-wrap" key={point.d} title={`${point.d}: ${point.n}`}>
                                <span className="sq-bar-n">{point.n ? ar(point.n) : ''}</span>
                                <span className="sq-bar" style={{ height: `${Math.max(3, Math.round((point.n / max) * 100))}%` }} />
                            </div>
                        ))
                        : null}
                </div>
            </section>

            {data && data.total === 0 ? (
                <p className="sq-note sq-note-strong">لسه مفيش دوسات على صفحة المحل. أول ما حد يطلب من هنا، الرقم هيبان في الصفحة دي على طول.</p>
            ) : null}

            <div className="sq-panel sq-text">
                <p>الرقم بيمشي لوحده: كل مرة حد يفتح صفحة المحل ويضغط الزرار الأخضر «اطلب على واتساب»، بيتسجل هنا.</p>
                <p>الطلب نفسه بيتم على واتساب المحل. الدليل مش بياخد من الطلب حاجة، ومش بيعرف مين طلب ولا طلب إيه.</p>
            </div>

            <Link to={`/shop/${id}`} className="sq-cta sq-cta-ghost">شوف صفحة المحل</Link>
            <button type="button" className="sq-cta" onClick={share}>ابعت الصفحة دي لصاحب المحل</button>
            {shareMsg ? <p className="sq-fine" style={{ textAlign: 'center' }}>{shareMsg}</p> : null}
        </div>
    );
}

function Pages() {
    const path = usePath();
    const shops = useShops();
    if (path === '/' || path === '/shops') return <Directory />;
    if (path === '/prices') return <PricesPage />;
    if (path === '/prices/add') return <PriceForm shopNames={shops.map((s) => s.name)} />;
    if (path === '/bazaar') return <Bazaar />;
    if (path === '/restaurants') return <Directory startCat="restaurant" />;
    if (path === '/tuk-tuk') return <TukTuk />;
    if (path === '/add') return <AddShop />;
    if (path === '/about') return <About />;
    if (path === '/blog') return <Blog />;
    if (path === '/bazaar/join') return <BazaarJoin />;
    if (path.startsWith('/bazaar/')) return <Shelf id={decodeURIComponent(path.slice(8))} />;
    if (path.startsWith('/v/')) return <VendorPage token={path.slice(3)} />;
    if (path === '/admin') return <Admin />;
    if (path.startsWith('/stats/')) return <StatsPage id={decodeURIComponent(path.slice(7))} />;
    if (path.startsWith('/blog/')) return <PostPage slug={decodeURIComponent(path.slice(6))} />;
    if (path.startsWith('/shop/')) {
        const id = decodeURIComponent(path.slice(6));
        return shops.some((s) => s.id === id) ? <ShopPage id={id} /> : <ShopPage id="" />;
    }
    return <Directory />;
}

function ContactLink() {
    const { contact } = useContent();
    if (!contact.wa) return null;
    const href = `https://wa.me/${contact.wa}?text=${encodeURIComponent('السلام عليكم، جاي من تطبيق سوق بسيون. ')}`;
    return (
        <a className="sq-contact" href={href} target="_blank" rel="noopener noreferrer">
            تواصل مع إدارة سوق بسيون على واتساب
        </a>
    );
}

export function App() {
    const [content, setContent] = useState<Content>(bakedContent);
    const currentPath = usePath();
    const isVendor = currentPath.startsWith('/v/') || currentPath.startsWith('/stats/') || currentPath.startsWith('/shop/');
    const bare = isVendor || currentPath === '/admin';
    const isHome = currentPath === '/';
    React.useEffect(() => {
        document.documentElement.classList.toggle('sq-light', isHome);
    }, [isHome]);
    const tools = React.useMemo(() => ({
        refresh: async () => {
            const live = await fetchLiveContent();
            if (live) setContent(live);
        },
        addShop: (shop: Shop) => setContent((prev) => ({ ...prev, shopsAdded: [shop, ...prev.shopsAdded.filter((s) => s.id !== shop.id)] })),
    }), []);
    React.useEffect(() => {
        fetchLiveContent().then((live) => live && setContent(live));
    }, []);
    const offline = useOffline();
    return (
        <ContentToolsCtx.Provider value={tools}>
        <ContentCtx.Provider value={content}>
            <GeoProvider>
                <FileCard lang="ar" dir="rtl">
                    <div className={isHome ? 'sq-app sq-home' : 'sq-app'}>
                        {offline ? <p className="sq-offline" role="status">مفيش نت دلوقتي — اللي شايفه آخر نسخة محفوظة على الموبايل، مش أسعار جديدة</p> : null}
                        {bare ? null : (
                            <>
                                <header className="sq-hero sq-hero-home">
                                    <h1 className="sq-brand">سوق بسيون</h1>
                                    <p className="sq-hero-sub">محلات ومطاعم بسيون — اطلب وهنوصّلك</p>
                                </header>
                            </>
                        )}

                        <Pages />

                        {bare ? null : <Tabs />}
                        {bare ? null : <SubNav />}
                        {bare ? null : <ContactLink />}
                        <Closing>نسخة أولى من الدليل. البيانات من خرائط جوجل، اتشيكت {CHECKED}.</Closing>
                        {bare ? null : <InstallBar compact />}
                    </div>
                </FileCard>
            </GeoProvider>
        </ContentCtx.Provider>
        </ContentToolsCtx.Provider>
    );
}
