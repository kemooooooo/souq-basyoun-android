import React, { useEffect, useState } from 'react';

type Row = { shop: string; item: string; price: number; at: string };

const arNum = (n: number) => new Intl.NumberFormat('ar-EG').format(n);
const clock = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
};

export function PricesPage() {
    const [state, setState] = useState<'load' | 'ok' | 'fail'>('load');
    const [rows, setRows] = useState<Row[]>([]);

    useEffect(() => {
        let alive = true;
        fetch('/api/prices')
            .then((r) => r.json())
            .then((d) => { if (!alive) return; setRows(Array.isArray(d.rows) ? d.rows : []); setState('ok'); })
            .catch(() => { if (alive) setState('fail'); });
        return () => { alive = false; };
    }, []);

    return (
        <div className="sq-stack">
            <div className="sq-hero sq-hero-shop">
                <h2 className="sq-hero-title">أسعار النهاردة</h2>
                <p className="sq-hero-sub">الأسعار دي بعتها أصحاب المحلات بنفسهم النهاردة. السعر بيتغير، فاسأل المحل قبل ما تروح.</p>
            </div>

            <a className="sq-cta" href="#/prices/add">التاجر: ابعت سعرك في نص دقيقة</a>

            {state === 'load' ? <p className="sq-fine">بنحمّل أسعار النهاردة...</p> : null}

            {state === 'ok' && rows.length === 0 ? (
                <div className="sq-panel">
                    <p className="sq-empty">مفيش أسعار وصلت النهاردة لسه.</p>
                    <p className="sq-fine">أول ما تاجر يبعت سعره هيتكتب هنا باسم محله ووقت الإرسال.</p>
                </div>
            ) : null}

            {state === 'fail' ? <p className="sq-empty">مش قادرين نجيب الأسعار دلوقتي. جرّب تحديث الصفحة.</p> : null}

            {rows.length > 0 ? (
                <section className="sq-block">
                    <div className="sq-block-head">
                        <h2>الأسعار</h2>
                        <span>{arNum(rows.length)} سعر</span>
                    </div>
                    <div className="sq-list">
                        {rows.map((row, i) => (
                            <div className="sq-card sq-price" key={row.shop + row.item + i}>
                                <div className="sq-card-top">
                                    <span className="sq-price-item">{row.item}</span>
                                    <span className="sq-price-val"><bdi>{arNum(row.price)}</bdi> جنيه</span>
                                </div>
                                <p className="sq-meta">{row.shop} · <bdi dir="rtl" className="sq-time">{clock(row.at)}</bdi></p>
                            </div>
                        ))}
                    </div>
                </section>
            ) : null}
        </div>
    );
}

export function PriceForm() {
    const [shop, setShop] = useState('');
    const [item, setItem] = useState('');
    const [price, setPrice] = useState('');
    const [website, setWebsite] = useState('');
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);
    const [err, setErr] = useState('');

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
                body: JSON.stringify({ shop: shop.trim(), item: item.trim(), price: value, website }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'fail');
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
                    <p className="sq-hero-sub">هيظهر في «أسعار النهاردة» باسم {shop}.</p>
                </div>
                <a className="sq-cta" href="#/prices">شوف الأسعار</a>
            </div>
        );
    }

    return (
        <div className="sq-stack">
            <div className="sq-hero sq-hero-shop">
                <h2 className="sq-hero-title">ابعت سعرك</h2>
                <p className="sq-hero-sub">اسم المحل، الصنف، السعر. خلاص. مفيش تسجيل ولا حساب.</p>
            </div>
            <form className="sq-stack" onSubmit={send}>
                <label className="sq-field">
                    <span>اسم المحل</span>
                    <input value={shop} onChange={(e) => setShop(e.target.value)} placeholder="مثال: سوبر ماركت ابو جبارة" maxLength={60} />
                </label>
                <label className="sq-field">
                    <span>الصنف</span>
                    <input value={item} onChange={(e) => setItem(e.target.value)} placeholder="مثال: طماطم (كيلو)" maxLength={40} />
                </label>
                <label className="sq-field">
                    <span>السعر بالجنيه</span>
                    <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="مثال: 12" inputMode="decimal" />
                </label>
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
