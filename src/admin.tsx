import React from 'react';
import { Link } from '@instinct/files';
import { categories, type Shop } from './shops';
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

type Tab = 'posts' | 'drivers' | 'shops' | 'notice' | 'about' | 'log';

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
            <div>
                <div className="sq-hero">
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
                {([['posts', 'المدونة'], ['drivers', 'التوك توك'], ['shops', 'المحلات'], ['notice', 'الإعلان'], ['about', 'عني'], ['log', 'السجل']] as [Tab, string][]).map(([k, label]) => (
                    <button key={k} type="button" className="sq-tab" aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}>{label}</button>
                ))}
            </nav>
            {msg ? <p className="sq-note sq-note-strong">{msg}</p> : null}
            {loading ? <p className="sq-empty">بنحمّل...</p> : null}
            {!loading && tab === 'posts' ? <Posts content={content} commit={commit} /> : null}
            {!loading && tab === 'drivers' ? <Drivers content={content} commit={commit} /> : null}
            {!loading && tab === 'shops' ? <Shops content={content} commit={commit} pass={pass} shopOp={shopOp} /> : null}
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
    const [err, setErr] = React.useState('');
    const add = async () => {
        const intl = toIntl(phone);
        if (!name.trim()) return setErr('اكتب الاسم');
        if (!intl) return setErr('الرقم لازم يبقى موبايل مصري صحيح (01xxxxxxxxx)');
        setErr('');
        const driver = { id: 'd-' + Date.now().toString(36), name: name.trim(), area: area.trim(), tel: intl, wa: intl };
        if (await commit({ ...content, drivers: [...content.drivers, driver] }, `إضافة سواق توك توك: ${driver.name}`)) { setName(''); setArea(''); setPhone(''); }
    };
    return (
        <div className="sq-stack">
            <p className="sq-fine">ضيف الرقم بس لو متأكد منه. مفيش رقم بيتخمّن.</p>
            <div className="sq-form">
                <label>الاسم<input value={name} onChange={(e) => setName(e.target.value)} /></label>
                <label>المنطقة<input value={area} onChange={(e) => setArea(e.target.value)} /></label>
                <label>الموبايل<input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" inputMode="tel" placeholder="01xxxxxxxxx" /></label>
                {err ? <p className="sq-bad">{err}</p> : null}
                <button type="button" className="sq-cta" onClick={add}>إضافة</button>
            </div>
            {content.drivers.map((d) => (
                <div key={d.id} className="sq-mod-row">
                    <div className="sq-mod-main"><span className="sq-mod-name">{d.name}</span><p className="sq-mod-sub">{d.area}</p></div>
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
                        <button type="button" className="sq-mini" onClick={() => setPhoneFor(s)}>{s.phone ? 'غيّر الرقم' : 'ضيف رقم'}</button>
                        <button type="button" className="sq-mini sq-mini-bad" onClick={() => hide(s)}>إخفاء</button>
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
                        <span className="sq-mod-name">{r.kind === 'submission' ? '🟢 ' : ''}{r.text}</span>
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
