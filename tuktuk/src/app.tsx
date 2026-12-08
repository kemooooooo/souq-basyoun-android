import React from 'react';

type DriverType = 'tuk' | 'car' | 'half' | 'jumbo' | 'tri' | 'van';

type Driver = {
    id: string;
    name: string;
    type: DriverType;
    area: string;
    from?: string;
    to?: string;
    tel: string;
    wa: string;
    phone: string;
};

const TYPES: { key: DriverType; label: string }[] = [
    { key: 'tuk', label: 'توك توك' },
    { key: 'car', label: 'عربية' },
    { key: 'half', label: 'نص نقل' },
    { key: 'jumbo', label: 'جامبو' },
    { key: 'tri', label: 'تروسيكل' },
    { key: 'van', label: 'سوزوكي فان' },
];

const typeLabel = (t?: string) => (TYPES.find((x) => x.key === t) || TYPES[0]).label;

const ICON: Record<DriverType, React.ReactNode> = {
    tuk: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15h16" /><circle cx="7.5" cy="17" r="2" /><circle cx="16.5" cy="17" r="2" /><path d="M5 15V9h8l3 3v3" /><path d="M13 9v3h3" /><path d="M9 6h3" /></svg>),
    car: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15h16" /><circle cx="7.5" cy="17" r="2" /><circle cx="16.5" cy="17" r="2" /><path d="M4 15v-3l2-4h9l3 4v3" /><path d="M9 8v4" /></svg>),
    half: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 16V8h9v8" /><path d="M12 11h4l3 3v2" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></svg>),
    jumbo: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="6" width="10" height="10" rx="1.5" /><path d="M13 11h4l3 3v2" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></svg>),
    tri: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="7" height="6" rx="1.2" /><path d="M10 10h5l3 3v3" /><circle cx="7" cy="17" r="2" /><circle cx="16.5" cy="17" r="2" /></svg>),
    van: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 16V9a2 2 0 0 1 2-2h8l4 4v5" /><path d="M17 11h2l2 3v2" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></svg>),
};

const ADMIN_WA = '201044517417';
const KEY_STORE = 'tuktuk-admin-key';

const hourWord = (hhmm?: string) => {
    const m = /^(\d{2}):(\d{2})$/.exec(String(hhmm || ''));
    if (!m) return '';
    const h = Number(m[1]);
    const h12 = h % 12 === 0 ? 12 : h % 12;
    const part = h < 5 ? 'بالليل' : h < 12 ? 'الصبح' : h < 16 ? 'الضهر' : h < 19 ? 'العصر' : 'بالليل';
    return `${h12}${m[2] === '00' ? '' : ':' + m[2]} ${part}`;
};
const hoursLine = (d: Driver) => (d.from && d.to ? `شغال من ${hourWord(d.from)} لـ ${hourWord(d.to)}` : 'شغال طول اليوم');

async function api(body: Record<string, unknown>) {
    const res = await fetch('/api/drivers', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data: data as Record<string, unknown> };
}

export function App() {
    const [drivers, setDrivers] = React.useState<Driver[]>([]);
    const [hasAdmin, setHasAdmin] = React.useState(false);
    const [loaded, setLoaded] = React.useState(false);
    const [kind, setKind] = React.useState<'all' | DriverType>('all');
    const [route, setRoute] = React.useState(() => (window.location.hash.startsWith('#/admin') ? 'admin' : 'home'));

    const load = React.useCallback(async () => {
        try {
            const res = await fetch('/api/drivers', { cache: 'no-store' });
            const data = await res.json();
            setDrivers(Array.isArray(data.drivers) ? data.drivers : []);
            setHasAdmin(!!data.hasAdmin);
        } catch (e) {
            setDrivers([]);
        }
        setLoaded(true);
    }, []);

    React.useEffect(() => { void load(); }, [load]);
    React.useEffect(() => {
        const onHash = () => setRoute(window.location.hash.startsWith('#/admin') ? 'admin' : 'home');
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);

    const shown = kind === 'all' ? drivers : drivers.filter((d) => (d.type || 'tuk') === kind);
    const countOf = (key: DriverType) => drivers.filter((d) => (d.type || 'tuk') === key).length;

    if (route === 'admin') return <Admin drivers={drivers} hasAdmin={hasAdmin} reload={load} />;

    return (
        <div className="wrap">
            <div className="panel">
                <div className="orb" aria-hidden="true" />
                <header className="head">
                    <h1 className="h1">توك توك <span className="accent">وتوصيل</span></h1>
                    <p className="sub">سواقين بسيون — كل نوع لوحده</p>
                </header>

                <div className="grid" role="group" aria-label="نوع السواق">
                    {TYPES.map((t) => {
                        const n = countOf(t.key);
                        return (
                            <button
                                key={t.key}
                                type="button"
                                className={'tile' + (kind === t.key ? ' is-on' : '')}
                                aria-pressed={kind === t.key}
                                onClick={() => setKind(kind === t.key ? 'all' : t.key)}
                            >
                                <span className="ico" aria-hidden="true">{ICON[t.key]}</span>
                                <span className="label">{t.label}</span>
                                <span className="count">{n > 0 ? `${n} سواق` : 'لسه'}</span>
                            </button>
                        );
                    })}
                </div>

                {loaded && drivers.length === 0 ? (
                    <div className="empty">
                        <b>لسه مفيش أرقام متأكدين منها</b>
                        <span>بنجمع أرقام التكاتك والعربيات ونص النقل والجامبو والتروسيكلات وسوزوكي فان. مفيش رقم بيتنشر غير لما يبقى متأكد.</span>
                    </div>
                ) : null}

                {shown.length === 0 && drivers.length > 0 ? <p className="none">مفيش سواقين من النوع ده لسه.</p> : null}

                {shown.length > 0 ? (
                    <div className="list">
                        {shown.map((d) => (
                            <article key={d.id} className="card">
                                <div className="card-top">
                                    <span className="av" aria-hidden="true">{d.name.charAt(0)}</span>
                                    <div>
                                        <span className="name">{d.name}</span>
                                        <p className="meta">{typeLabel(d.type)} · {d.area}</p>
                                        <p className="meta">{hoursLine(d)}</p>
                                    </div>
                                </div>
                                <div className="actions">
                                    <a className="btn" href={`https://wa.me/${d.wa}`} target="_blank" rel="noopener noreferrer">واتساب</a>
                                    <a className="btn btn-call" href={`tel:+${d.tel}`}>اتصل</a>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : null}

                <a className="cta" href={`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent('عايز أضيف رقم سواق في توك توك بسيون')}`} target="_blank" rel="noopener noreferrer">
                    <span aria-hidden="true">+</span> ضيف رقم سواق على واتساب
                </a>
            </div>

            <a className="owner" href="#/admin">دخول صاحب التطبيق</a>
        </div>
    );
}

function Admin({ drivers, hasAdmin, reload }: { drivers: Driver[]; hasAdmin: boolean; reload: () => Promise<void> }) {
    const [key, setKey] = React.useState(() => { try { return localStorage.getItem(KEY_STORE) || ''; } catch (e) { return ''; } });
    const [saved, setSaved] = React.useState(() => { try { return !!localStorage.getItem(KEY_STORE); } catch (e) { return false; } });
    const [msg, setMsg] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [name, setName] = React.useState('');
    const [type, setType] = React.useState<DriverType>('tuk');
    const [area, setArea] = React.useState('');
    const [from, setFrom] = React.useState('');
    const [to, setTo] = React.useState('');
    const [phone, setPhone] = React.useState('');

    const setup = async () => {
        if (key.length < 4) { setMsg('كلمة السر لازم 4 حروف أو أرقام على الأقل'); return; }
        setBusy(true);
        const { ok, data } = await api({ action: 'setup', key });
        setBusy(false);
        if (!ok) { setMsg(data.error === 'already' ? 'في كلمة سر متظبطة قبل كده' : 'مش عارف أحفظ، جرّب تاني'); return; }
        try { localStorage.setItem(KEY_STORE, key); } catch (e) { /* ignore */ }
        setSaved(true);
        setMsg('تمام، كلمة السر اتحفظت. اكتب أول سواق.');
        await reload();
    };

    const login = async () => {
        setBusy(true);
        const { ok, data } = await api({ action: 'check', key });
        setBusy(false);
        if (ok && data.ok) {
            try { localStorage.setItem(KEY_STORE, key); } catch (e) { /* ignore */ }
            setSaved(true);
            setMsg('');
        } else {
            setMsg('كلمة السر غلط');
        }
    };

    const add = async () => {
        setMsg('');
        setBusy(true);
        const { ok, data } = await api({ action: 'add', key, name, type, area, from, to, phone });
        setBusy(false);
        if (!ok) {
            setMsg(data.error === 'phone' ? 'رقم الموبايل مش صح (01xxxxxxxxx)' : data.error === 'name' ? 'اكتب اسم السواق' : 'حصلت مشكلة، جرّب تاني');
            return;
        }
        setName(''); setArea(''); setPhone(''); setFrom(''); setTo('');
        setMsg('تمام، السواق اتضاف.');
        await reload();
    };

    const remove = async (id: string) => {
        setBusy(true);
        await api({ action: 'delete', key, id });
        setBusy(false);
        await reload();
    };

    return (
        <div className="wrap">
            <div className="panel admin">
                <a className="back" href="#/">‹ رجوع</a>
                <h1 className="h2">إدارة السواقين</h1>

                {!hasAdmin ? (
                    <>
                        <p className="hint">أول مرة: اختار كلمة سر ليك لوحدك. مش هتتبعت لحد وهتتحفظ مشفرة.</p>
                        <input className="in" type="password" placeholder="كلمة السر" value={key} onChange={(e) => setKey(e.target.value)} />
                        <button className="save" type="button" disabled={busy} onClick={setup}>احفظ كلمة السر</button>
                    </>
                ) : !saved ? (
                    <>
                        <p className="hint">اكتب كلمة السر بتاعتك.</p>
                        <input className="in" type="password" placeholder="كلمة السر" value={key} onChange={(e) => setKey(e.target.value)} />
                        <button className="save" type="button" disabled={busy} onClick={login}>دخول</button>
                    </>
                ) : (
                    <>
                        <div className="form">
                            <label className="lbl">اسم السواق<input className="in" value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: محمد عبد الله" /></label>
                            <label className="lbl">النوع
                                <select className="in" value={type} onChange={(e) => setType(e.target.value as DriverType)}>
                                    {TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
                                </select>
                            </label>
                            <label className="lbl">المنطقة<input className="in" value={area} onChange={(e) => setArea(e.target.value)} placeholder="مثال: شارع 23 يوليو" /></label>
                            <div className="row">
                                <label className="lbl">من<input className="in" type="time" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
                                <label className="lbl">لـ<input className="in" type="time" value={to} onChange={(e) => setTo(e.target.value)} /></label>
                            </div>
                            <label className="lbl">الموبايل<input className="in" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" /></label>
                            <button className="save" type="button" disabled={busy} onClick={add}>ضيف السواق</button>
                        </div>

                        <div className="list">
                            {drivers.map((d) => (
                                <article key={d.id} className="card">
                                    <div className="card-top">
                                        <span className="av" aria-hidden="true">{d.name.charAt(0)}</span>
                                        <div>
                                            <span className="name">{d.name}</span>
                                            <p className="meta">{typeLabel(d.type)} · {d.area} · {d.phone}</p>
                                            <p className="meta">{hoursLine(d)}</p>
                                        </div>
                                    </div>
                                    <button className="del" type="button" disabled={busy} onClick={() => remove(d.id)}>امسح</button>
                                </article>
                            ))}
                        </div>
                    </>
                )}

                {msg ? <p className="msg">{msg}</p> : null}
            </div>
        </div>
    );
}
