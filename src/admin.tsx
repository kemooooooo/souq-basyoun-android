import React from 'react';
import { Link } from '@instinct/files';
import { ProductsEditor, ShareRow, adminApi, adminUpload, editLink, shelfLink, errText, type Product, type Vendor } from './vendor';
import { categories, type Shop } from './shops';
import { driverTypes, driverTypeLabel, hoursLabel, type DriverType } from './drivers';
import { loadTaps, type TapRow } from './stats';
import {
    adminSession, verifyAdmin, loadForEdit, saveContent, addShopApi, deleteShopApi, loadLog, emptyContent, mergedShops, toIntl, toLocal,
    type Content, type Post,
} from './content';

const slugify = (title: string) => {
    const latin = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return (latin || 'post') + '-' + Date.now().toString(36);
};
const p2 = (n: number) => String(n).padStart(2, '0');
const fmtStamp = (iso: string) => {
    const t = new Date(iso);
    return `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())} ${p2(t.getHours())}:${p2(t.getMinutes())}`;
};
const today = () => new Date().toISOString().slice(0, 10);

type Tab = 'posts' | 'drivers' | 'shops' | 'taps' | 'bazaar' | 'notice' | 'about' | 'log';

export function Admin() {
    const [pass, setPass] = React.useState(adminSession.get());
    const [typed, setTyped] = React.useState('');
    const [authed, setAuthed] = React.useState(false);
    const [error, setError] = React.useState('');
    const [busy, setBusy] = React.useState(false);

    const login = async (p: string) => {
        setBusy(true);
        setError('');
        const problem = await verifyAdmin(p.trim());
        setBusy(false);
        if (problem) {
            setError(problem);
            if (problem === 'الباسورد غلط') adminSession.clear();
            return;
        }
        adminSession.set(p.trim());
        setPass(p.trim());
        setAuthed(true);
    };

    React.useEffect(() => {
        if (pass) login(pass);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!authed) {
        return (
            <div className="sq-mod">
                <div className="sq-hero sq-hero-shop">
                    <Link to="/" className="sq-back">رجوع</Link>
                    <h2 className="sq-hero-title">دخول الإدارة</h2>
                    <p className="sq-hero-sub">للمسؤول بس</p>
                </div>
                <form className="sq-form" onSubmit={(e) => { e.preventDefault(); login(typed); }}>
                    <label>
                        الباسورد
                        <input value={typed} onChange={(e) => setTyped(e.target.value)} type="password" autoComplete="current-password" />
                    </label>
                    <button type="submit" className="sq-cta" disabled={busy || !typed}>{busy ? 'ثواني...' : 'دخول'}</button>
                </form>
                {error ? <p className="sq-note sq-note-strong">{error}</p> : null}
                <p className="sq-fine">بتكتبه مرة واحدة والجهاز يفتكره.</p>
            </div>
        );
    }
    return <Panel pass={pass} onLogout={() => { adminSession.clear(); setAuthed(false); setTyped(''); setPass(''); }} />;
}

function Panel({ pass, onLogout }: { pass: string; onLogout: () => void }) {
    const [tab, setTab] = React.useState<Tab>('posts');
    const [content, setContent] = React.useState<Content>(emptyContent);
    const [loading, setLoading] = React.useState(true);
    const [msg, setMsg] = React.useState('');
    const [logTick, setLogTick] = React.useState(0);

    const reload = () => loadForEdit(pass).then(setContent).catch((e) => setMsg('مقدرناش نحمّل المحتوى: ' + e.message));
    React.useEffect(() => { reload().finally(() => setLoading(false)); /* eslint-disable-next-line */ }, []);

    // Saves everything except the shop list, which the server updates on its own so submissions are never overwritten.
    const commit = async (next: Content, what: string) => {
        setMsg('بنحفظ...');
        try {
            await saveContent(pass, next, what);
            setContent(next);
            setLogTick((n) => n + 1);
            setMsg('اتحفظ ونزل لكل الناس ✓ (' + what + ')');
            return true;
        } catch (e) {
            setMsg('ماتحفظش: ' + (e as Error).message);
            return false;
        }
    };
    const shopOp = async (run: () => Promise<unknown>, what: string) => {
        setMsg('بنحفظ...');
        try {
            await run();
            await reload();
            setLogTick((n) => n + 1);
            setMsg('اتحفظ ونزل لكل الناس ✓ (' + what + ')');
            return true;
        } catch (e) {
            setMsg('ماتحفظش: ' + (e as Error).message);
            return false;
        }
    };

    return (
        <div className="sq-mod">
            <div className="sq-hero sq-hero-shop">
                <Link to="/" className="sq-back">رجوع</Link>
                <h2 className="sq-hero-title">لوحة الإدارة</h2>
                <p className="sq-hero-sub">كل اللي بيظهر في التطبيق من هنا</p>
            </div>
            <nav className="sq-tabs sq-admin-tabs" aria-label="الإدارة">
                {([['posts', 'المدونة'], ['drivers', 'السواقين'], ['shops', 'المحلات'], ['taps', 'الأرقام'], ['bazaar', 'البازار'], ['notice', 'الإعلان'], ['about', 'عني'], ['log', 'السجل']] as [Tab, string][]).map(([k, label]) => (
                    <button key={k} type="button" className="sq-tab" aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}>{label}</button>
                ))}
            </nav>
            {msg ? <p className="sq-note sq-note-strong">{msg}</p> : null}
            {loading ? <p className="sq-empty">بنحمّل...</p> : null}
            {!loading && tab === 'posts' ? <Posts content={content} commit={commit} /> : null}
            {!loading && tab === 'drivers' ? <Drivers content={content} commit={commit} /> : null}
            {!loading && tab === 'shops' ? <Shops content={content} commit={commit} pass={pass} shopOp={shopOp} /> : null}
            {tab === 'taps' ? <Taps pass={pass} /> : null}
            {!loading && tab === 'bazaar' ? <AdminBazaar pass={pass} onChange={() => setLogTick((n) => n + 1)} /> : null}
            {!loading && tab === 'notice' ? <Notice content={content} commit={commit} /> : null}
            {!loading && tab === 'about' ? <><AboutEdit content={content} commit={commit} /><ContactEdit content={content} commit={commit} /></> : null}
            {tab === 'log' ? <Log pass={pass} tick={logTick} /> : null}
            <button type="button" className="sq-reset" onClick={onLogout}>خروج</button>
        </div>
    );
}

type CommitFn = (next: Content, what: string) => Promise<boolean>;

function Posts({ content, commit }: { content: Content; commit: CommitFn }) {
    const blank: Post = { slug: '', title: '', date: today(), tag: 'أخبار السوق', excerpt: '', body: '' };
    const [edit, setEdit] = React.useState<Post | null>(null);
    const save = async () => {
        if (!edit || !edit.title.trim() || !edit.body.trim()) return;
        const isNew = !edit.slug;
        const post = { ...edit, slug: edit.slug || slugify(edit.title), excerpt: edit.excerpt.trim() || edit.body.trim().slice(0, 110) };
        const posts = isNew ? [post, ...content.posts] : content.posts.map((p) => (p.slug === post.slug ? post : p));
        if (await commit({ ...content, posts }, `${isNew ? 'إضافة' : 'تعديل'} مقال: ${post.title}${post.draft ? ' (مسودة)' : ''}`)) setEdit(null);
    };
    const remove = async (p: Post) => {
        if (!window.confirm('تحذف المقال ده؟')) return;
        await commit({ ...content, posts: content.posts.filter((x) => x.slug !== p.slug) }, `حذف مقال: ${p.title}`);
    };
    if (edit) {
        return (
            <div className="sq-form">
                <label>العنوان<input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></label>
                <label>التصنيف<input value={edit.tag} onChange={(e) => setEdit({ ...edit, tag: e.target.value })} /></label>
                <label>التاريخ<input value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} dir="ltr" /></label>
                <label>ملخص قصير (اختياري)<input value={edit.excerpt} onChange={(e) => setEdit({ ...edit, excerpt: e.target.value })} /></label>
                <label>
                    النص (سطر فاضي بين كل فقرة، «## » قبل العنوان الفرعي، «- » قبل النقطة)
                    <textarea rows={12} value={edit.body} onChange={(e) => setEdit({ ...edit, body: e.target.value })} />
                </label>
                <label className="sq-check"><input type="checkbox" checked={Boolean(edit.draft)} onChange={(e) => setEdit({ ...edit, draft: e.target.checked })} /> مسودة (مش بتظهر للزوار)</label>
                <button type="button" className="sq-cta" onClick={save}>حفظ ونشر</button>
                <button type="button" className="sq-reset" onClick={() => setEdit(null)}>إلغاء</button>
            </div>
        );
    }
    return (
        <div className="sq-stack">
            <button type="button" className="sq-cta" onClick={() => setEdit(blank)}>مقال جديد</button>
            {content.posts.length === 0 ? <p className="sq-empty">مفيش مقالات.</p> : null}
            {content.posts.map((p) => (
                <div key={p.slug} className="sq-mod-row">
                    <div className="sq-mod-main">
                        <span className="sq-mod-name">{p.title}</span>
                        <p className="sq-mod-sub">{p.date}{p.draft ? ' · مسودة' : ''}</p>
                    </div>
                    <div className="sq-mod-side">
                        <button type="button" className="sq-mini" onClick={() => setEdit(p)}>تعديل</button>
                        <button type="button" className="sq-mini sq-mini-bad" onClick={() => remove(p)}>حذف</button>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Drivers({ content, commit }: { content: Content; commit: CommitFn }) {
    const [name, setName] = React.useState('');
    const [area, setArea] = React.useState('');
    const [phone, setPhone] = React.useState('');
    const [type, setType] = React.useState<DriverType>('tuk');
    const [from, setFrom] = React.useState('');
    const [to, setTo] = React.useState('');
    const [err, setErr] = React.useState('');
    const add = async () => {
        const intl = toIntl(phone);
        if (!name.trim()) return setErr('اكتب الاسم');
        if ((from && !to) || (!from && to)) return setErr('اكتب ميعاد البداية والنهاية، أو سيبهم فاضيين لطول اليوم');
        if (!intl) return setErr('الرقم لازم يبقى موبايل مصري صحيح (01xxxxxxxxx)');
        setErr('');
        const driver = { type, from, to, id: 'd-' + Date.now().toString(36), name: name.trim(), area: area.trim(), tel: intl, wa: intl };
        if (await commit({ ...content, drivers: [...content.drivers, driver] }, `إضافة سواق (${driverTypeLabel(type)}): ${driver.name}`)) { setName(''); setArea(''); setPhone(''); setType('tuk'); setFrom(''); setTo(''); }
    };
    return (
        <div className="sq-stack">
            <p className="sq-fine">ضيف الرقم بس لو متأكد منه. مفيش رقم بيتخمّن.</p>
            <div className="sq-form">
                <label>النوع<select value={type} onChange={(e) => setType(e.target.value as DriverType)}>{driverTypes.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}</select></label>
                <label>الاسم<input value={name} onChange={(e) => setName(e.target.value)} /></label>
                <label>المنطقة<input value={area} onChange={(e) => setArea(e.target.value)} /></label>
                <label>الموبايل<input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" inputMode="tel" placeholder="01xxxxxxxxx" /></label>
                <label>شغال من<input type="time" value={from} onChange={(e) => setFrom(e.target.value)} dir="ltr" /></label>
                <label>لحد<input type="time" value={to} onChange={(e) => setTo(e.target.value)} dir="ltr" /></label>
                <p className="sq-fine">سيبهم فاضيين لو شغال طول اليوم.</p>
                {err ? <p className="sq-bad">{err}</p> : null}
                <button type="button" className="sq-cta" onClick={add}>إضافة</button>
            </div>
            {content.drivers.map((d) => (
                <div key={d.id} className="sq-mod-row">
                    <div className="sq-mod-main"><span className="sq-mod-name">{d.name}</span><p className="sq-mod-sub">{driverTypeLabel(d.type)} · {d.area} · {hoursLabel(d.from, d.to)}</p></div>
                    <div className="sq-mod-side">
                        <span className="sq-mod-phone" dir="ltr">{d.tel ? toLocal(d.tel) : ''}</span>
                        <button type="button" className="sq-mini sq-mini-bad" onClick={() => window.confirm('تحذف؟') && commit({ ...content, drivers: content.drivers.filter((x) => x.id !== d.id) }, `حذف سواق: ${d.name}`)}>حذف</button>
                    </div>
                </div>
            ))}
        </div>
    );
}

type ShopOp = (run: () => Promise<unknown>, what: string) => Promise<boolean>;

function Shops({ content, commit, pass, shopOp }: { content: Content; commit: CommitFn; pass: string; shopOp: ShopOp }) {
    const all = mergedShops(content);
    const [name, setName] = React.useState('');
    const [cat, setCat] = React.useState('grocery');
    const [area, setArea] = React.useState('');
    const [phone, setPhone] = React.useState('');
    const [here, setHere] = React.useState<{ lat: number; lng: number } | null>(null);
    const [err, setErr] = React.useState('');
    const noPhone = all.filter((s) => !s.phone);
    const [open, setOpen] = React.useState<Shop | null>(null);
    if (open) return <ShopAdmin pass={pass} id={open.id} name={open.name} onBack={() => setOpen(null)} />;

    const useHere = () => navigator.geolocation?.getCurrentPosition((p) => setHere({ lat: p.coords.latitude, lng: p.coords.longitude }), () => setErr('مقدرناش نجيب موقعك'));
    const add = async () => {
        if (!name.trim()) return setErr('اكتب اسم المحل');
        const intl = phone.trim() ? toIntl(phone) : null;
        if (phone.trim() && !intl) return setErr('الرقم مش صحيح');
        setErr('');
        if (await shopOp(() => addShopApi(pass, { name: name.trim(), cat, area: area.trim(), phone: intl ? phone : '', ...(here ? { lat: here.lat, lng: here.lng } : {}) }), `إضافة محل: ${name.trim()}`)) { setName(''); setArea(''); setPhone(''); setHere(null); }
    };
    const setPhoneFor = async (s: Shop) => {
        const v = window.prompt('رقم الموبايل الصحيح للمحل (01xxxxxxxxx):');
        if (!v) return;
        const intl = toIntl(v);
        if (!intl) return setErr('الرقم مش صحيح');
        await commit({ ...content, shopPhones: { ...content.shopPhones, [s.id]: v } }, `تعديل رقم محل: ${s.name}`);
    };
    const hide = async (s: Shop) => {
        if (!window.confirm('تخفي المحل ده من الدليل؟')) return;
        if (content.shopsAdded.some((x) => x.id === s.id)) await shopOp(() => deleteShopApi(pass, s.id), `حذف محل: ${s.name}`);
        else await commit({ ...content, shopsHidden: [...content.shopsHidden, s.id] }, `إخفاء محل: ${s.name}`);
    };
    return (
        <div className="sq-stack">
            <div className="sq-panel">
                <div className="sq-info-row"><span className="sq-info-label">محلات ظاهرة</span><span className="sq-info-value">{all.length}</span></div>
                <div className="sq-info-row"><span className="sq-info-label">من غير رقم</span><span className="sq-info-value">{noPhone.length}</span></div>
            </div>
            <h3 className="sq-mod-title">محل جديد</h3>
            <div className="sq-form">
                <label>الاسم<input value={name} onChange={(e) => setName(e.target.value)} /></label>
                <label>النوع<select value={cat} onChange={(e) => setCat(e.target.value)}>{categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select></label>
                <label>المنطقة<input value={area} onChange={(e) => setArea(e.target.value)} /></label>
                <label>الموبايل (اختياري)<input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" inputMode="tel" /></label>
                <button type="button" className="sq-reset" onClick={useHere}>{here ? 'اتحدد موقعك ✓' : 'أنا واقف في المحل: خد موقعي'}</button>
                {err ? <p className="sq-bad">{err}</p> : null}
                <button type="button" className="sq-cta" onClick={add}>إضافة ونشر</button>
            </div>
            <h3 className="sq-mod-title">كل المحلات</h3>
            {all.map((s) => (
                <div key={s.id} className="sq-mod-row">
                    <div className="sq-mod-main"><span className="sq-mod-name">{s.name}</span><p className="sq-mod-sub">{s.area}</p></div>
                    <div className="sq-mod-side">
                        {s.phone ? <span className="sq-mod-phone" dir="ltr">{s.phone}</span> : <span className="sq-bad">ناقص رقم</span>}
                        <button type="button" className="sq-mini" onClick={() => setOpen(s)}>المنتجات والرابط</button>
                        <button type="button" className="sq-mini" onClick={() => setPhoneFor(s)}>{s.phone ? 'غيّر الرقم' : 'ضيف رقم'}</button>
                        <button type="button" className="sq-mini sq-mini-bad" onClick={() => hide(s)}>إخفاء</button>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Taps({ pass }: { pass: string }) {
    const [data, setData] = React.useState<{ rows: TapRow[]; total: number; shops: number } | null>(null);
    const [error, setError] = React.useState('');
    React.useEffect(() => {
        loadTaps(pass).then(setData).catch((e) => setError((e as Error).message));
    }, [pass]);

    if (error) return <p className="sq-empty">مقدرناش نجيب الأرقام: {error}</p>;
    if (!data) return <p className="sq-empty">بنحسب الأرقام...</p>;

    const withTaps = data.rows.filter((row) => row.total > 0);
    const monthTotal = data.rows.reduce((sum, row) => sum + row.month, 0);
    return (
        <div className="sq-stack">
            <div className="sq-panel">
                <div className="sq-info-row"><span className="sq-info-label">دوسات الشهر ده</span><span className="sq-info-value">{monthTotal}</span></div>
                <div className="sq-info-row"><span className="sq-info-label">كل الدوسات</span><span className="sq-info-value">{data.total}</span></div>
                <div className="sq-info-row"><span className="sq-info-label">محلات جالها دوسات</span><span className="sq-info-value">{withTaps.length} من {data.shops}</span></div>
            </div>
            <p className="sq-fine">الرقم ده عدد المرات اللي حد ضغط «اطلب على واتساب» من صفحة المحل. اضغط «صفحة الأرقام» وهتلاقي صفحة تبعتها لصاحب المحل يبان فيها رقمو لوحده.</p>
            {withTaps.length === 0 ? <p className="sq-empty">لسه مفيش ولا دوسة. أول ما الناس تبدأ تطلب من الدليل، هتظهر هنا.</p> : null}
            {withTaps.map((row) => (
                <div key={row.id} className="sq-mod-row">
                    <div className="sq-mod-main">
                        <span className="sq-mod-name">{row.name || row.id}</span>
                        <p className="sq-mod-sub">الشهر ده {row.month} · الكل {row.total}{row.last ? ` · آخر دوسة ${row.last}` : ''}</p>
                    </div>
                    <div className="sq-mod-side">
                        <a className="sq-mini" href={`/stats/${encodeURIComponent(row.id)}`} target="_blank" rel="noopener noreferrer">صفحة الأرقام</a>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Log({ pass, tick }: { pass: string; tick: number }) {
    const [rows, setRows] = React.useState<{ at: string; kind: string; text: string }[] | null>(null);
    React.useEffect(() => {
        loadLog(pass).then((r) => setRows(r.log)).catch(() => setRows([]));
    }, [pass, tick]);
    if (!rows) return <p className="sq-empty">بنحمّل السجل...</p>;
    return (
        <div className="sq-stack">
            <p className="sq-fine">كل حاجة اتضافت أو اتعدلت: إيه هي ومتى. المحلات اللي بتتضاف من نموذج «أضف محلك» بتنزل لوحدها وبتظهر هنا.</p>
            {rows.length === 0 ? <p className="sq-empty">مفيش حاجة لسه.</p> : null}
            {rows.map((r, i) => (
                <div key={i} className="sq-mod-row">
                    <div className="sq-mod-main">
                        <span className="sq-mod-name sq-log-name">{r.kind === 'submission' ? '🟢 ' : r.kind === 'vendor' ? '🛍 ' : ''}{r.text}</span>
                        <p className="sq-mod-sub">{fmtStamp(r.at)}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Notice({ content, commit }: { content: Content; commit: CommitFn }) {
    const [n, setN] = React.useState(content.announcement);
    return (
        <div className="sq-form">
            <p className="sq-fine">الإعلان اللي بيظهر في أول صفحة التطبيق (مثلًا «مميزات جاية قريب»).</p>
            <label>العنوان<input value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} /></label>
            <label>النص<textarea rows={4} value={n.text} onChange={(e) => setN({ ...n, text: e.target.value })} /></label>
            <label className="sq-check"><input type="checkbox" checked={n.show} onChange={(e) => setN({ ...n, show: e.target.checked })} /> إظهار الإعلان</label>
            <button type="button" className="sq-cta" onClick={() => commit({ ...content, announcement: n }, 'تعديل الإعلان: ' + n.title)}>حفظ ونشر</button>
        </div>
    );
}

function AboutEdit({ content, commit }: { content: Content; commit: CommitFn }) {
    const [n, setN] = React.useState(content.about);
    return (
        <div className="sq-form">
            <p className="sq-fine">النبذة اللي بتظهر في صفحة «عن التطبيق». سطر فاضي = فقرة جديدة.</p>
            <label>العنوان<input value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} /></label>
            <label>النص<textarea rows={6} value={n.text} onChange={(e) => setN({ ...n, text: e.target.value })} /></label>
            <label className="sq-check"><input type="checkbox" checked={n.show} onChange={(e) => setN({ ...n, show: e.target.checked })} /> إظهار النبذة</label>
            <button type="button" className="sq-cta" onClick={() => commit({ ...content, about: n }, 'تعديل نبذة صانع التطبيق')}>حفظ ونشر</button>
        </div>
    );
}

function ContactEdit({ content, commit }: { content: Content; commit: CommitFn }) {
    const [v, setV] = React.useState(content.contact.wa ? toLocal(content.contact.wa).replace(/ /g, '') : '');
    const [err, setErr] = React.useState('');
    const save = () => {
        const t = v.trim();
        const intl = t ? toIntl(t) : '';
        if (t && !intl) return setErr('الرقم لازم يبقى موبايل مصري صحيح (01xxxxxxxxx)');
        setErr('');
        commit({ ...content, contact: { wa: intl || '' } }, t ? 'تعديل رقم واتساب الإدارة' : 'مسح رقم واتساب الإدارة');
    };
    return (
        <div className="sq-form">
            <h3 className="sq-mod-title">واتساب الإدارة</h3>
            <p className="sq-fine">الرقم اللي الزوار بيكلموك عليه. سيبه فاضي لو مش عايز زرار التواصل يظهر.</p>
            <label>الموبايل<input value={v} onChange={(e) => setV(e.target.value)} dir="ltr" inputMode="tel" placeholder="01xxxxxxxxx" /></label>
            {err ? <p className="sq-bad">{err}</p> : null}
            <button type="button" className="sq-cta" onClick={save}>حفظ ونشر</button>
        </div>
    );
}

// One shop (or bazaar shelf): its products, and the link to send to the owner.
function ShopAdmin({ pass, id, name, bazaar, onBack }: { pass: string; id: string; name: string; bazaar?: boolean; onBack: () => void }) {
    const [products, setProducts] = React.useState<Product[] | null>(null);
    const [token, setToken] = React.useState<string | null>(null);
    const [msg, setMsg] = React.useState('');
    const q = encodeURIComponent(id);
    const loadAll = () => adminApi(pass, `/api/admin/products?id=${q}`).then((d: { products: Product[]; token: string | null }) => { setProducts(d.products); setToken(d.token); }).catch(() => setMsg('مقدرناش نحمّل'));
    React.useEffect(() => { loadAll(); /* eslint-disable-next-line */ }, [id]);
    const mint = async (rotate: boolean) => {
        if (rotate && !window.confirm('الرابط القديم هيقف يشتغل. تعمل رابط جديد؟')) return;
        try {
            const d = await adminApi(pass, `/api/admin/vendor-link?id=${q}&name=${encodeURIComponent(name)}`, rotate ? 'POST' : 'GET');
            setToken(d.token);
        } catch (e) { setMsg(errText((e as Error).message)); }
    };
    const save = async () => {
        if (!products) return;
        const clean = products.filter((p) => p.name.trim());
        setMsg('بنحفظ...');
        try {
            const d = await adminApi(pass, `/api/admin/products?id=${q}`, 'PUT', { name, products: clean });
            setProducts(d.products);
            setMsg('اتحفظ ونزل لكل الناس ✓');
        } catch (e) { setMsg('ماتحفظش: ' + errText((e as Error).message)); }
    };
    return (
        <div className="sq-stack">
            <button type="button" className="sq-reset" onClick={onBack}>← رجوع</button>
            <h3 className="sq-mod-title">{name}</h3>
            <div className="sq-panel">
                <h3 className="sq-mod-title">رابط صاحب المحل</h3>
                <p className="sq-fine">ابعته أنت لصاحب المحل. بيفتحه من موبايله من غير باسورد ويضيف منتجاته وصوره.</p>
                {token ? (
                    <>
                        <ShareRow link={editLink(token)} label="رابط التعديل" message={`أهلاً، ده رابط صفحة «${name}» في تطبيق سوق بسيون. من هنا تضيف منتجاتك وصورها وأسعارها (مجاني): ${editLink(token)}`} />
                        {bazaar ? <ShareRow link={shelfLink(id)} label="رابط الرف (للزوار)" message={`رفّ «${name}» في بازار بسيون: ${shelfLink(id)}`} /> : null}
                        <button type="button" className="sq-mini sq-mini-bad" onClick={() => mint(true)}>رابط جديد (يلغي القديم)</button>
                    </>
                ) : <button type="button" className="sq-cta" onClick={() => mint(false)}>اعمل الرابط</button>}
            </div>
            <h3 className="sq-mod-title">المنتجات</h3>
            {products === null ? <p className="sq-empty">بنحمّل...</p> : (
                <>
                    <ProductsEditor products={products} onChange={setProducts} upload={(b) => adminUpload(pass, `/api/admin/products?id=${q}`, b)} max={40} />
                    <button type="button" className="sq-cta" onClick={save}>حفظ ونشر</button>
                </>
            )}
            {msg ? <p className="sq-note sq-note-strong">{msg}</p> : null}
        </div>
    );
}

function AdminBazaar({ pass, onChange }: { pass: string; onChange: () => void }) {
    const [list, setList] = React.useState<(Vendor & { token: string | null })[] | null>(null);
    const [edit, setEdit] = React.useState<Vendor | null>(null);
    const [name, setName] = React.useState('');
    const [phone, setPhone] = React.useState('');
    const [msg, setMsg] = React.useState('');
    const reload = () => adminApi(pass, '/api/admin/bazaar').then((d: { vendors: (Vendor & { token: string | null })[] }) => setList(d.vendors)).catch(() => setList([]));
    React.useEffect(() => { reload(); /* eslint-disable-next-line */ }, []);
    const run = async (fn: () => Promise<unknown>) => { try { await fn(); await reload(); onChange(); setMsg(''); } catch (e) { setMsg(errText((e as Error).message)); } };
    if (edit) {
        return (
            <div className="sq-stack">
                <EditShelfInfo pass={pass} v={edit} onSaved={() => { reload(); onChange(); }} />
                <ShopAdmin pass={pass} id={edit.id} name={edit.name} bazaar onBack={() => { setEdit(null); reload(); }} />
            </div>
        );
    }
    return (
        <div className="sq-stack">
            <p className="sq-fine">رفوف بازار بسيون. البائع بيعمل رفّه بنفسه من التطبيق، وهتلاقيه هنا فورًا. تقدر كمان تعمل رف له أنت وتبعتله الرابط.</p>
            <div className="sq-form">
                <h3 className="sq-mod-title">رف جديد</h3>
                <label>الاسم<input value={name} onChange={(e) => setName(e.target.value)} /></label>
                <label>الموبايل (اختياري)<input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" inputMode="tel" /></label>
                <button type="button" className="sq-cta" onClick={() => {
                    if (name.trim().length < 2) return setMsg('اكتب الاسم');
                    if (phone.trim() && !toIntl(phone)) return setMsg('الرقم مش صحيح');
                    run(async () => { await adminApi(pass, '/api/admin/bazaar', 'POST', { name, phone }); setName(''); setPhone(''); });
                }}>إضافة الرف</button>
            </div>
            {msg ? <p className="sq-bad">{msg}</p> : null}
            {list === null ? <p className="sq-empty">بنحمّل...</p> : null}
            {list && list.length === 0 ? <p className="sq-empty">مفيش رفوف لسه.</p> : null}
            {list && list.map((v) => (
                <div key={v.id} className="sq-panel">
                    <div className="sq-mod-main">
                        <span className="sq-mod-name">{v.name}{v.hidden ? ' (مخفي)' : ''}</span>
                        <p className="sq-mod-sub">{[v.area, `${v.products.length} منتج`, v.phone ? toLocal(v.phone) : ''].filter(Boolean).join(' · ')}</p>
                    </div>
                    <div className="sq-mod-side">
                        <button type="button" className="sq-mini" onClick={() => setEdit(v)}>تعديل والمنتجات</button>
                        <button type="button" className="sq-mini" onClick={() => run(() => adminApi(pass, `/api/admin/bazaar?id=${v.id}`, 'PUT', { hidden: !v.hidden }))}>{v.hidden ? 'إظهار' : 'إخفاء'}</button>
                        <button type="button" className="sq-mini sq-mini-bad" onClick={() => window.confirm('تحذف الرف ده نهائي بمنتجاته؟') && run(() => adminApi(pass, `/api/admin/bazaar?id=${v.id}`, 'DELETE'))}>حذف</button>
                    </div>
                    <ShareRow link={shelfLink(v.id)} label="رابط الرف" message={`رفّ «${v.name}» في بازار بسيون: ${shelfLink(v.id)}`} />
                    {v.token ? <ShareRow link={editLink(v.token)} label="رابط تعديل البائع" message={`رابط تعديل رفّك في بازار بسيون (بتاعك لوحدك): ${editLink(v.token)}`} /> : null}
                </div>
            ))}
        </div>
    );
}

function EditShelfInfo({ pass, v, onSaved }: { pass: string; v: Vendor; onSaved: () => void }) {
    const [name, setName] = React.useState(v.name);
    const [about, setAbout] = React.useState(v.about);
    const [phone, setPhone] = React.useState(v.phone ? toLocal(v.phone).replace(/ /g, '') : '');
    const [msg, setMsg] = React.useState('');
    const save = async () => {
        if (phone.trim() && !toIntl(phone)) return setMsg('الرقم مش صحيح');
        try { await adminApi(pass, `/api/admin/bazaar?id=${v.id}`, 'PUT', { name, about, phone }); setMsg('اتحفظ ✓'); onSaved(); } catch (e) { setMsg(errText((e as Error).message)); }
    };
    return (
        <div className="sq-form">
            <h3 className="sq-mod-title">بيانات الرف</h3>
            <label>الاسم<input value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label>النبذة<textarea rows={3} value={about} onChange={(e) => setAbout(e.target.value)} /></label>
            <label>الموبايل<input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" inputMode="tel" /></label>
            {msg ? <p className="sq-note sq-note-strong">{msg}</p> : null}
            <button type="button" className="sq-cta" onClick={save}>حفظ البيانات</button>
        </div>
    );
}
