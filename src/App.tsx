import React, { useMemo, useState } from 'react';
import { Closing, FileCard, Link, NavLink, Route, Routes, TextLink } from '@instinct/files';
import { categories, shops, type Shop } from './shops';
import { drivers, type Driver } from './drivers';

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

function InstallBar() {
    const { canInstall, installed, iosHint, install } = useInstall();
    if (installed) return null;
    if (canInstall) {
        return (
            <button type="button" className="sq-install" onClick={install}>
                ثبّت التطبيق على موبايلك
            </button>
        );
    }
    if (iosHint) {
        return <p className="sq-install-hint">على الآيفون: من زر المشاركة اختار «إضافة إلى الشاشة الرئيسية».</p>;
    }
    return null;
}

const AR = '٠١٢٣٤٥٦٧٨٩';
const ar = (value: string | number) => String(value).replace(/[0-9]/g, (digit) => AR[Number(digit)]);
const CHECKED = '٥ ديسمبر ٢٠٢٦';

const catOf = (key: string) => categories.find((item) => item.key === key);
const is24 = (text: string) => text.includes('مدار 24');
const cleanHours = (text: string) => text.replace('نعمل على مدار 24 ساعة', '٢٤ ساعة');
const toLatin = (text: string) =>
    text.replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))).replace(/([0-9])([صم])/g, '$1 $2');

function TimeText({ text }: { text: string }) {
    const parts = toLatin(text).split(' إلى ');
    return (
        <>
            {parts.map((part, index) => (
                <React.Fragment key={index}>
                    {index > 0 ? ' إلى ' : null}
                    <span dir="ltr" className="sq-time">{part}</span>
                </React.Fragment>
            ))}
        </>
    );
}

const initial = (name: string) =>
    name.replace(/^(سوبر ماركت|محلات|محل|مركز|شركة|مطعم|مشويات|صيدليات|صيدلية)\s+/, '').trim().charAt(0);

function hoursLine(shop: Shop) {
    if (!shop.hours) return null;
    const values = Object.values(shop.hours);
    if (values.length === 7 && values.every((value) => value === values[0])) {
        if (is24(values[0])) return 'مفتوح ٢٤ ساعة يوميًا';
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
    return (
        <article className="sq-card">
            <div className="sq-card-body">
                <span className="sq-avatar" aria-hidden="true">{initial(shop.name)}</span>
                <div className="sq-card-text">
                    <Link to={`/shop/${shop.id}`} className="sq-name">{shop.name}</Link>
                    <p className="sq-meta">{cat?.short} · {shop.area}</p>
                </div>
            </div>
            <div className="sq-actions">
                {shop.wa ? (
                    <a className="sq-btn sq-btn-wa" href={waLink(shop)} target="_blank" rel="noopener noreferrer">واتساب</a>
                ) : null}
                {shop.tel ? (
                    <a className="sq-btn sq-btn-call" href={`tel:+${shop.tel}`}>اتصل</a>
                ) : null}
                {!shop.wa && !shop.tel ? (
                    <Link className="sq-btn sq-btn-call" to={`/shop/${shop.id}`}>التفاصيل</Link>
                ) : null}
            </div>
        </article>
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
                    onClick={() => onPick(cat === item.key ? 'all' : item.key)}
                >
                    <span className="sq-cat-name">{item.short}</span>
                    <span className="sq-cat-count"><bdi>{ar(counts[item.key] ?? 0)}</bdi> محل</span>
                </button>
            ))}
        </div>
    );
}

function Directory({ startCat }: { startCat?: string }) {
    const [cat, setCat] = useState(startCat ?? 'all');
    const [query, setQuery] = useState('');

    const counts = useMemo(() => {
        const result: Record<string, number> = {};
        shops.forEach((shop) => { result[shop.cat] = (result[shop.cat] ?? 0) + 1; });
        return result;
    }, []);

    const list = useMemo(() => {
        const needle = query.trim().toLowerCase();
        return shops.filter((shop) => {
            if (cat !== 'all' && shop.cat !== cat) return false;
            if (!needle) return true;
            const category = catOf(shop.cat);
            const hay = [shop.name, shop.area, category?.label ?? '', category?.short ?? ''].join(' ').toLowerCase();
            return hay.includes(needle);
        });
    }, [cat, query]);

    return (
        <div className="sq-stack">
            <SearchPill value={query} onChange={setQuery} />

            <section className="sq-block">
                <div className="sq-block-head">
                    <h2>الأقسام</h2>
                    <span>{ar(categories.length)} أقسام · {ar(shops.length)} محل</span>
                </div>
                <CategoryGrid cat={cat} onPick={setCat} counts={counts} />
            </section>

            <Link to="/tuk-tuk" className="sq-tuk">
                <span className="sq-tuk-text">
                    <span className="sq-tuk-title">توك توك وتوصيل</span>
                    <span className="sq-tuk-sub">سواقين توصيل — قسم لوحده، مش محلات</span>
                </span>
                <span className="sq-tuk-arrow" aria-hidden="true">‹</span>
            </Link>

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

                {list.length === 0 ? (
                    <p className="sq-empty">مفيش نتايج. جرّب اسم تاني أو اختار قسم مختلف.</p>
                ) : (
                    <div className="sq-list">
                        {list.map((shop) => <ShopCard key={shop.id} shop={shop} />)}
                    </div>
                )}
            </section>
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
    const shop = shops.find((item) => item.id === id);
    if (!shop) {
        return (
            <div className="sq-empty">
                <p>المحل مش موجود في الدليل.</p>
                <Link className="sq-more" to="/">ارجع للدليل</Link>
            </div>
        );
    }
    const cat = catOf(shop.cat);
    const line = hoursLine(shop);
    return (
        <div>
            <div className="sq-hero sq-hero-shop">
                <Link to="/" className="sq-back">رجوع</Link>
                <span className="sq-avatar sq-avatar-big" aria-hidden="true">{initial(shop.name)}</span>
                <h2 className="sq-hero-title">{shop.name}</h2>
                <p className="sq-hero-sub">{cat?.label} · {shop.area} · بسيون</p>
                <Stars shop={shop} />
            </div>

            <div className="sq-panel">
                <InfoRow label="التوصيل" value={shop.delivery ? 'مكتوب على الخريطة إنه بيوصّل' : 'مش موضح على الخريطة'} />
                <InfoRow
                    label="الطلب"
                    value={shop.wa ? 'واتساب أو تليفون' : shop.tel ? 'تليفون' : 'على المحل'}
                />
                <InfoRow label="المواعيد" value={line ?? (shop.hours ? 'مواعيد كل يوم تحت' : 'مش موضحة على الخريطة')} />
            </div>

            <p className="sq-note">المحل هو اللي بيأكد الطلب والسعر والتوصيل على واتساب قبل ما يتبعت أي حاجة.</p>

            {shop.wa ? (
                <a className="sq-cta" href={waLink(shop)} target="_blank" rel="noopener noreferrer">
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

            <div className="sq-panel sq-steps">
                <h3>إزاي الطلب بيمشي</h3>
                <ol>
                    <li>تكتب طلبك على واتساب من الزرار الأخضر.</li>
                    <li>المحل يأكد الطلب والسعر والتوصيل.</li>
                    <li>الطلب يوصلك لحد الباب.</li>
                </ol>
            </div>

            <p className="sq-map-link">
                <TextLink href={shop.map}>افتح المكان على خرائط جوجل</TextLink>
            </p>
            <p className="sq-fine">
                {shop.phone ? 'الرقم والمواعيد من صفحة المحل على خرائط جوجل. ' : 'المحل ملوش رقم على خرائط جوجل. '}
                اتشيكت {CHECKED}. السعر والتوصيل بيتفقوا مع المحل نفسه.
            </p>
        </div>
    );
}

function TukTuk() {
    return (
        <div>
            <div className="sq-hero">
                <h2 className="sq-hero-title">توك توك وتوصيل</h2>
                <p className="sq-hero-sub">قسم لوحده، مش محلات</p>
            </div>

            <div className="sq-soon">
                <span className="sq-soon-badge">قريب</span>
                <h3>خدمة التوك توك جاية قريب</h3>
                <p>بنجمع أرقام اللي بيوصّلوا في بسيون.</p>
                <p className="sq-soon-sub">أول ما الأرقام تتجمع، كل سواق هيبقى ليه اسمه والمنطقة وزرار اتصال.</p>
            </div>

            <Link to="/" className="sq-more">ارجع للمحلات</Link>
        </div>
    );
}

function AddShop() {
    const [name, setName] = useState('');
    const [cat, setCat] = useState('grocery');
    const [phone, setPhone] = useState('');
    const [area, setArea] = useState('');
    const [sent, setSent] = useState(false);

    return (
        <div>
            <div className="sq-hero">
                <h2 className="sq-hero-title">أضف محلك</h2>
                <p className="sq-hero-sub">الدليل مجاني لمحلات بسيون</p>
            </div>

            <p className="sq-note sq-note-strong">
                دي معاينة بس: الفورم مش موصول بأي حاجة. مفيش بيانات بتتسجل، ومفيش حاجة بتتبعت، ومفيش حد هيتواصل معاك.
                الإضافة بتتعمل يدوي في الدليل.
            </p>

            <form className="sq-form" onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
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
                    التليفون
                    <input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" dir="ltr" placeholder="01xxxxxxxxx" />
                </label>
                <label>
                    المنطقة أو العلامة
                    <input value={area} onChange={(event) => setArea(event.target.value)} placeholder="مثال: شارع ٢٣ يوليو، أمام البريد" />
                </label>
                <button type="button" className="sq-cta" onClick={() => setSent(true)}>اعرض المعاينة</button>
            </form>

            {sent ? (
                <div className="sq-panel sq-preview">
                    <h3>معاينة</h3>
                    <InfoRow label="المحل" value={name || 'من غير اسم'} />
                    <InfoRow label="النوع" value={catOf(cat)?.label ?? ''} />
                    <InfoRow label="التليفون" value={phone || 'من غير رقم'} />
                    <InfoRow label="المنطقة" value={area || 'من غير منطقة'} />
                    <p className="sq-fine">دي معاينة على الشاشة بس. مفيش حاجة اتبعتت ولا اتسجلت.</p>
                </div>
            ) : null}
        </div>
    );
}

function Mod() {
    const withPhone = shops.filter((shop) => shop.phone);
    const noPhone = shops.filter((shop) => !shop.phone);
    const noArea = shops.filter((shop) => !shop.area || !shop.area.trim());
    const withHours = shops.filter((shop) => shop.hours);

    const grouped = categories.map((cat) => ({
        cat,
        list: shops.filter((shop) => shop.cat === cat.key),
    }));

    return (
        <div className="sq-mod">
            <div className="sq-hero sq-hero-shop">
                <Link to="/" className="sq-back">رجوع</Link>
                <h2 className="sq-hero-title">لوحة الموديراتور</h2>
                <p className="sq-hero-sub">كل محلات الدليل قسم قسم — والناقص واضح</p>
            </div>

            <p className="sq-note sq-note-strong">
                الصفحة دي بتقرا نفس بيانات الدليل اللي المتصفح بيعرضها. مفيش عدّاد زوار ولا تتبع هنا:
                الاستضافة مش بتوفّر أرقام زيارات، والصفحة مش بتسجّل مين فتحها ولا إمتى.
            </p>

            <div className="sq-panel">
                <InfoRow label="محلات في الدليل" value={ar(shops.length)} />
                <InfoRow label="أقسام" value={ar(categories.length)} />
                <InfoRow label="فيها رقم تليفون" value={ar(withPhone.length)} />
                <InfoRow label="ناقصها رقم" value={<span className="sq-mod-flag">{ar(noPhone.length)}</span>} />
                <InfoRow label="فيها مكان مكتوب" value={ar(shops.length - noArea.length)} />
                <InfoRow label="فيها مواعيد" value={ar(withHours.length)} />
            </div>

            <section className="sq-mod-fix">
                <h3 className="sq-mod-title">محتاج تصليح — من غير رقم تليفون ({ar(noPhone.length)})</h3>
                {noPhone.length === 0 ? (
                    <p className="sq-empty">مفيش حاجة ناقصة.</p>
                ) : (
                    <div className="sq-list">
                        {noPhone.map((shop) => (
                            <article key={shop.id} className="sq-mod-fixcard">
                                <Link to={`/shop/${shop.id}`} className="sq-mod-name">{shop.name}</Link>
                                <p className="sq-mod-sub">{catOf(shop.cat)?.short} · {shop.area}</p>
                                <span className="sq-bad">ناقص رقم</span>
                            </article>
                        ))}
                    </div>
                )}
                <p className="sq-fine">الرقم بيتجاب من صفحة المحل على خرائط جوجل. لو عارفه، ابعته وهيتضاف للدليل.</p>
            </section>

            {noArea.length === 0 ? (
                <p className="sq-fine">كل المحلات ليها مكان مكتوب — مفيش عنوان ناقص.</p>
            ) : (
                <section className="sq-mod-fix">
                    <h3 className="sq-mod-title">محتاج تصليح — من غير مكان ({ar(noArea.length)})</h3>
                    <div className="sq-list">
                        {noArea.map((shop) => (
                            <article key={shop.id} className="sq-mod-fixcard">
                                <Link to={`/shop/${shop.id}`} className="sq-mod-name">{shop.name}</Link>
                                <p className="sq-mod-sub">{catOf(shop.cat)?.short}</p>
                                <span className="sq-bad">ناقص مكان</span>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {grouped.map(({ cat, list }) => (
                <section key={cat.key} className="sq-mod-group">
                    <div className="sq-mod-head">
                        <h3>{cat.label}</h3>
                        <span className="sq-mod-count">{ar(list.length)}</span>
                    </div>
                    {list.map((shop) => (
                        <div key={shop.id} className="sq-mod-row">
                            <div className="sq-mod-main">
                                <Link to={`/shop/${shop.id}`} className="sq-mod-name">{shop.name}</Link>
                                <p className="sq-mod-sub">
                                    {shop.area}
                                    {shop.hours ? '' : ' · من غير مواعيد'}
                                </p>
                            </div>
                            <div className="sq-mod-side">
                                {shop.phone ? (
                                    shop.tel ? (
                                        <a className="sq-mod-phone" href={`tel:+${shop.tel}`} dir="ltr">{shop.phone}</a>
                                    ) : (
                                        <span className="sq-mod-phone" dir="ltr">{shop.phone}</span>
                                    )
                                ) : (
                                    <span className="sq-bad">ناقص رقم</span>
                                )}
                            </div>
                        </div>
                    ))}
                </section>
            ))}
        </div>
    );
}

function About() {
    const withPhone = shops.filter((shop) => shop.phone).length;
    const withHours = shops.filter((shop) => shop.hours).length;
    const delivery = shops.filter((shop) => shop.delivery).length;
    return (
        <div>
            <div className="sq-hero">
                <h2 className="sq-hero-title">عن سوق بسيون</h2>
                <p className="sq-hero-sub">دليل محلات ومطاعم بسيون</p>
            </div>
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
            <NavLink to="/add" className="sq-tab"><span>أضف محلك</span></NavLink>
            <NavLink to="/mod" className="sq-tab"><span>الموديراتور</span></NavLink>
            <NavLink to="/about" className="sq-tab"><span>عن الدليل</span></NavLink>
        </nav>
    );
}

export function App() {
    return (
        <FileCard lang="ar" dir="rtl">
            <div className="sq-app">
                <header className="sq-hero sq-hero-home">
                    <h1 className="sq-brand">سوق بسيون</h1>
                    <p className="sq-hero-sub">محلات ومطاعم بسيون — اطلب وهنوصّلك</p>
                </header>

                <InstallBar />

                <Routes>
                    <Route path="/" element={<Directory />} />
                    <Route path="/restaurants" element={<Directory startCat="restaurant" />} />
                    <Route path="/tuk-tuk" element={<TukTuk />} />
                    <Route path="/add" element={<AddShop />} />
                    <Route path="/mod" element={<Mod />} />
                    <Route path="/about" element={<About />} />
                    {shops.map((shop) => (
                        <Route key={shop.id} path={`/shop/${shop.id}`} element={<ShopPage id={shop.id} />} />
                    ))}
                </Routes>

                <Tabs />
                <Closing>نسخة أولى من الدليل. البيانات من خرائط جوجل، اتشيكت {CHECKED}.</Closing>
            </div>
        </FileCard>
    );
}
