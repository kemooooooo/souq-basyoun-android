import React, { useEffect, useRef, useState } from 'react';

export type PriceRow = { shop: string; item: string; price: number; at: string; discount?: number };
type Board = { rows: PriceRow[]; prev: PriceRow[] };

const num = (n: number) => new Intl.NumberFormat('en-US').format(n);
const clock = (iso: string) =>
    new Date(iso).toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const WEEKDAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const dayLine = () => {
    const d = new Date();
    return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

const DISCOUNTS = [0, 5, 10, 15];

// التاجر بيكتب اسم محله مرة واحدة، والموبايل بيفتكره — من غير حساب ولا تسجيل.
const SHOP_KEY = 'sq-merchant-shop';
const readShop = () => {
    try { return localStorage.getItem(SHOP_KEY) || ''; } catch (e) { return ''; }
};
const writeShop = (name: string) => {
    try { localStorage.setItem(SHOP_KEY, name); } catch (e) { /* التخزين مقفول؟ مش مشكلة */ }
};

// كل الصفحات بتاخد نفس الأسعار، فبنطلبها مرة واحدة.
let pricesCache: Promise<Board> | null = null;
const loadPrices = (force = false) => {
    if (!pricesCache || force) {
        pricesCache = fetch('/api/prices')
            .then((r) => r.json())
            .then((d) => ({
                rows: Array.isArray(d.rows) ? (d.rows as PriceRow[]) : [],
                prev: Array.isArray(d.prev && d.prev.rows) ? (d.prev.rows as PriceRow[]) : [],
            }))
            .catch(() => {
                pricesCache = null;
                return { rows: [], prev: [] } as Board;
            });
    }
    return pricesCache;
};

// اسم المحل اللي التاجر بيكتبه مش دايمًا زي اسمه في الدليل، فبنقارن بعد التنضيف.
const norm = (s: string) =>
    s
        .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/[ىئ]/g, 'ي')
        .replace(/ؤ/g, 'و')
        .replace(/ة/g, 'ه')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();
const core = (s: string) =>
    norm(s)
        .split(' ')
        .filter((w) => w.length > 1)
        .map((w) => (w.startsWith('ال') && w.length > 4 ? w.slice(2) : w))
        .join(' ');
export const sameShop = (a: string, b: string) => {
    const x = core(a);
    const y = core(b);
    if (!x || !y) return false;
    if (x === y) return true;
    const [shortName, longName] = x.length <= y.length ? [x, y] : [y, x];
    return shortName.length >= 6 && longName.includes(shortName);
};

export function Coupon({ row, onClose }: { row: PriceRow; onClose: () => void }) {
    return (
        <div className="sq-coupon-wrap" role="dialog" aria-modal="true" aria-label="كوبون سوق بسيون">
            <div className="sq-coupon">
                <p className="sq-coupon-brand">سوق بسيون</p>
                <p className="sq-coupon-shop">{row.shop}</p>
                <p className="sq-coupon-big">خصم {num(row.discount || 0)}٪</p>
                <p className="sq-coupon-line">{row.item} · <bdi>{num(row.price)}</bdi> جنيه</p>
                <p className="sq-coupon-date">{dayLine()}</p>
                <p className="sq-coupon-note">ورّي الشاشة دي للمحل قبل الحساب. الخصم من المحل نفسه، مش من سوق بسيون.</p>
                <button type="button" className="sq-coupon-close" onClick={onClose}>اقفل الكوبون</button>
            </div>
        </div>
    );
}

function YesterdayRows({ rows, shopPage }: { rows: PriceRow[]; shopPage?: boolean }) {
    return (
        <div className="sq-list">
            {rows.map((row, i) => (
                <div className="sq-card sq-price sq-yest-row" key={row.shop + row.item + i}>
                    <div className="sq-card-top">
                        <span className="sq-price-item">{row.item}</span>
                        <span className="sq-price-val"><bdi>{num(row.price)}</bdi> جنيه</span>
                    </div>
                    <p className="sq-meta">
                        {shopPage ? 'المحل بعته امبارح' : row.shop} · <span className="sq-yest-mini">امبارح</span>
                    </p>
                </div>
            ))}
        </div>
    );
}

export function PricesPage() {
    const [state, setState] = useState<'load' | 'ok' | 'fail'>('load');
    const [rows, setRows] = useState<PriceRow[]>([]);
    const [prev, setPrev] = useState<PriceRow[]>([]);
    const [coupon, setCoupon] = useState<PriceRow | null>(null);
    const listRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        let alive = true;
        loadPrices(true).then((board) => {
            if (!alive) return;
            setRows(board.rows);
            setPrev(board.prev);
            setState('ok');
        });
        return () => { alive = false; };
    }, []);

    const withDiscount = rows.filter((r) => (r.discount || 0) > 0).length;
    const toList = () => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    return (
        <div className="sq-stack">
            <div className="sq-hero sq-hero-shop">
                <h2 className="sq-hero-title">أسعار النهاردة</h2>
                <p className="sq-hero-sub">الأسعار دي بعتها أصحاب المحلات بنفسهم النهاردة. السعر بيتغير، فاسأل المحل قبل ما تروح.</p>
            </div>

            {withDiscount > 0 ? (
                <button type="button" className="sq-disc-hero" onClick={toList}>
                    <span className="sq-disc-hero-n">{num(withDiscount)}</span>
                    <span className="sq-disc-hero-t">
                        <b>{withDiscount === 1 ? 'محل بيدّي خصم' : 'محلات بتدّي خصم'} لمستخدمين سوق بسيون</b>
                        <span>دوس على «كوبون» جوه السعر، وورّي الشاشة للمحل</span>
                    </span>
                    <span className="sq-disc-hero-go" aria-hidden="true">‹</span>
                </button>
            ) : null}

            <a className="sq-cta" href="#/prices/add">التاجر: ابعت سعرك في نص دقيقة</a>

            {state === 'load' ? <p className="sq-fine">بنحمّل أسعار النهاردة...</p> : null}

            {state === 'ok' && rows.length === 0 && prev.length === 0 ? (
                <div className="sq-panel">
                    <p className="sq-empty">مفيش أسعار وصلت النهاردة لسه.</p>
                    <p className="sq-fine">أول ما تاجر يبعت سعره هيتكتب هنا باسم محله ووقت الإرسال.</p>
                </div>
            ) : null}

            {state === 'fail' ? <p className="sq-empty">مش قادرين نجيب الأسعار دلوقتي. جرّب تحديث الصفحة.</p> : null}

            {rows.length > 0 ? (
                <section className="sq-block" ref={listRef}>
                    <div className="sq-block-head">
                        <h2>الأسعار</h2>
                        <span>{num(rows.length)} سعر</span>
                    </div>
                    <div className="sq-list">
                        {rows.map((row, i) => (
                            <div className="sq-card sq-price" key={row.shop + row.item + i}>
                                <div className="sq-card-top">
                                    <span className="sq-price-item">{row.item}</span>
                                    <span className="sq-price-val"><bdi>{num(row.price)}</bdi> جنيه</span>
                                </div>
                                <p className="sq-meta">{row.shop} · <bdi dir="rtl" className="sq-time">{clock(row.at)}</bdi></p>
                                {row.discount ? (
                                    <button type="button" className="sq-disc" onClick={() => setCoupon(row)}>
                                        <span className="sq-disc-badge">خصم {num(row.discount)}٪</span>
                                        <span className="sq-disc-text">كوبون لمستخدمين سوق بسيون</span>
                                        <span className="sq-disc-go" aria-hidden="true">‹</span>
                                    </button>
                                ) : null}
                            </div>
                        ))}
                    </div>
                </section>
            ) : null}

            {state === 'ok' && rows.length === 0 && prev.length > 0 ? (
                <section className="sq-block sq-yest">
                    <div className="sq-yest-head">
                        <span className="sq-yest-tag">أسعار امبارح</span>
                        <h2>النهاردة لسه مفيش أسعار</h2>
                        <p>التاجر مبعتش سعره النهاردة لسه. دي أسعار امبارح — السعر بيتغير، فاسأل المحل قبل ما تروح.</p>
                    </div>
                    <YesterdayRows rows={prev} />
                </section>
            ) : null}

            {coupon ? <Coupon row={coupon} onClose={() => setCoupon(null)} /> : null}
        </div>
    );
}

// أسعار المحل النهاردة جوه صفحته — ولو مبعتش النهاردة، بنوضّح إن دي أسعار امبارح.
export function ShopPrices({ shopName }: { shopName: string }) {
    const [today, setToday] = useState<PriceRow[] | null>(null);
    const [yesterday, setYesterday] = useState<PriceRow[]>([]);
    const [coupon, setCoupon] = useState<PriceRow | null>(null);

    useEffect(() => {
        let alive = true;
        loadPrices().then((board) => {
            if (!alive) return;
            setToday(board.rows.filter((row) => sameShop(row.shop, shopName)));
            setYesterday(board.prev.filter((row) => sameShop(row.shop, shopName)));
        });
        return () => { alive = false; };
    }, [shopName]);

    if (!today) return null;

    if (today.length === 0 && yesterday.length > 0) {
        return (
            <section className="sq-block sq-shop-prices sq-yest">
                <div className="sq-yest-head">
                    <span className="sq-yest-tag">أسعار امبارح</span>
                    <h2>المحل مبعتش سعره النهاردة لسه</h2>
                    <p>دي أسعار امبارح — اسأل المحل قبل ما تروح.</p>
                </div>
                <YesterdayRows rows={yesterday} shopPage />
            </section>
        );
    }

    if (today.length === 0) return null;
    const disc = today.find((r) => (r.discount || 0) > 0);

    return (
        <section className="sq-block sq-shop-prices">
            <div className="sq-block-head">
                <h2>أسعار النهاردة عند المحل</h2>
                <span>{num(today.length)} سعر</span>
            </div>
            <div className="sq-list">
                {today.map((row, i) => (
                    <div className="sq-card sq-price" key={row.item + i}>
                        <div className="sq-card-top">
                            <span className="sq-price-item">{row.item}</span>
                            <span className="sq-price-val"><bdi>{num(row.price)}</bdi> جنيه</span>
                        </div>
                        <p className="sq-meta">المحل بعته النهاردة · <bdi dir="rtl" className="sq-time">{clock(row.at)}</bdi></p>
                        {row.discount ? (
                            <button type="button" className="sq-disc" onClick={() => setCoupon(row)}>
                                <span className="sq-disc-badge">خصم {num(row.discount)}٪</span>
                                <span className="sq-disc-text">كوبون لمستخدمين سوق بسيون</span>
                                <span className="sq-disc-go" aria-hidden="true">‹</span>
                            </button>
                        ) : null}
                    </div>
                ))}
            </div>
            {disc ? (
                <p className="sq-fine">الخصم من المحل نفسه لمستخدمين سوق بسيون. ورّي الكوبون قبل الحساب.</p>
            ) : null}
            {coupon ? <Coupon row={coupon} onClose={() => setCoupon(null)} /> : null}
        </section>
    );
}

export function PriceForm({ shopNames = [] }: { shopNames?: string[] }) {
    const stored = readShop();
    const [shop, setShop] = useState(stored);
    const [savedShop, setSavedShop] = useState(stored);
    const [editShop, setEditShop] = useState(!stored);
    const [item, setItem] = useState('');
    const [price, setPrice] = useState('');
    const [discount, setDiscount] = useState(0);
    const [website, setWebsite] = useState('');
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);
    const [err, setErr] = useState('');

    const reset = () => {
        setItem('');
        setPrice('');
        setDiscount(0);
        setErr('');
        setDone(false);
    };

    const send = async (event: React.FormEvent) => {
        event.preventDefault();
        if (busy) return;
        setErr('');
        const value = Number(price.replace(',', '.'));
        if (shop.trim().length < 2) { setErr('اكتب اسم المحل'); return; }
        if (item.trim().length < 2) { setErr('اكتب اسم الصنف'); return; }
        if (!Number.isFinite(value) || value <= 0) { setErr('اكتب السعر بالأرقام'); return; }
        setBusy(true);
        try {
            const res = await fetch('/api/prices', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ shop: shop.trim(), item: item.trim(), price: value, discount, website }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'fail');
            const name = shop.trim();
            writeShop(name);
            setSavedShop(name);
            setEditShop(false);
            pricesCache = null;
            setDone(true);
        } catch (e) {
            setErr('مش عارفين نبعت دلوقتي. جرّب تاني بعد شوية.');
        } finally {
            setBusy(false);
        }
    };

    if (done) {
        return (
            <div className="sq-stack">
                <div className="sq-hero sq-hero-shop">
                    <h2 className="sq-hero-title">تمام، سعرك وصل</h2>
                    <p className="sq-hero-sub">
                        هيظهر في «أسعار النهاردة» باسم {savedShop}
                        {discount ? `، ومعه كوبون خصم ${num(discount)}٪ لمستخدمين سوق بسيون.` : '.'}
                    </p>
                </div>
                {discount ? (
                    <p className="sq-fine">كل يوم تبعت سعرك من هنا، الكوبون بتاعك يفضل ظاهر معاه — والناس بتشوفه قبل ما تروح المحل.</p>
                ) : (
                    <p className="sq-fine">لو حبيت تجيب زباين أكتر، اختار خصم صغير المرة الجاية — بيظهر كوبون باسم محلك.</p>
                )}
                <button type="button" className="sq-cta" onClick={reset}>ابعت سعر تاني</button>
                <a className="sq-cta sq-cta-ghost" href="#/prices">شوف الأسعار</a>
            </div>
        );
    }

    return (
        <div className="sq-stack">
            <div className="sq-hero sq-hero-shop">
                <h2 className="sq-hero-title">ابعت سعرك</h2>
                <p className="sq-hero-sub">
                    {savedShop && !editShop
                        ? 'اسم محلك محفوظ على موبايلك — اكتب الصنف والسعر وابعت.'
                        : 'اسم المحل، الصنف، السعر. خلاص. مفيش تسجيل ولا حساب.'}
                </p>
            </div>
            <form className="sq-stack" onSubmit={send}>
                {savedShop && !editShop ? (
                    <div className="sq-saved-shop">
                        <span>بتبعت باسم <b>{savedShop}</b></span>
                        <button type="button" onClick={() => { setEditShop(true); setShop(savedShop); }}>غيّر الاسم</button>
                    </div>
                ) : (
                    <>
                        <label className="sq-field">
                            <span>اسم المحل</span>
                            <input
                                value={shop}
                                onChange={(e) => setShop(e.target.value)}
                                placeholder="مثال: سوبر ماركت ابو جبارة"
                                maxLength={60}
                                list="sq-shop-names"
                            />
                        </label>
                        <datalist id="sq-shop-names">
                            {shopNames.map((name) => <option key={name} value={name} />)}
                        </datalist>
                        <p className="sq-chip-hint">لو محلك في الدليل، اختار اسمه من اللي بيظهر — كده السعر يبان جوه صفحة محلك كمان. الموقع هيفتكر الاسم على موبايلك.</p>
                    </>
                )}

                <label className="sq-field">
                    <span>الصنف</span>
                    <input value={item} onChange={(e) => setItem(e.target.value)} placeholder="مثال: طماطم (كيلو)" maxLength={40} />
                </label>
                <label className="sq-field">
                    <span>السعر بالجنيه</span>
                    <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="مثال: 12" inputMode="decimal" />
                </label>

                <div className="sq-field sq-field-chips">
                    <span>كوبون خصم لمستخدمين سوق بسيون (اختياري)</span>
                    <div className="sq-chips">
                        {DISCOUNTS.map((d) => (
                            <button
                                type="button"
                                key={d}
                                className={'sq-chip' + (discount === d ? ' sq-chip-on' : '')}
                                onClick={() => setDiscount(d)}
                                aria-pressed={discount === d}
                            >
                                {d === 0 ? 'مفيش' : `${num(d)}٪`}
                            </button>
                        ))}
                    </div>
                    <p className="sq-chip-hint">
                        {discount
                            ? `هيظهر كوبون باسم محلك: خصم ${num(discount)}٪ لأي حد جاي من سوق بسيون. الخصم منك انت، مش من التطبيق.`
                            : 'لو حبيت، ادّي خصم صغير لمستخدمين سوق بسيون — بيخلي الناس تختارك انت.'}
                    </p>
                </div>

                <input
                    className="sq-hp"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                />
                {err ? <p className="sq-empty">{err}</p> : null}
                <button type="submit" className="sq-cta" disabled={busy}>{busy ? 'بنبعت...' : 'ابعت السعر'}</button>
            </form>
            <p className="sq-fine">السعر اللي بتبعته هو اللي هيظهر، ومكتوب معاه وقت الإرسال واسم محلك. تقدر تبعت سعر تاني في أي وقت، وبيمسح اللي قبله لنفس الصنف.</p>
        </div>
    );
}
