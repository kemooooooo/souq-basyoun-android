// أرقام التكاتك والتوصيل في بسيون.
// القاعدة: مفيش رقم بيتحط هنا غير لما يبقى متأكد من مصدر منشور.
// لحد دلوقتي مفيش أرقام منشورة ومتأكدة لقائدي تكاتك أو توصيل داخل بسيون، فالقائمة فاضية عن قصد.
// عشان تضيف سواق: زوّد عنصر بنفس الشكل ده.

export type DriverType = 'tuk' | 'car' | 'half' | 'jumbo' | 'tri' | 'van';
export const driverTypes: { key: DriverType; label: string }[] = [
    { key: 'tuk', label: 'توك توك' },
    { key: 'car', label: 'عربية' },
    { key: 'half', label: 'نص نقل' },
    { key: 'jumbo', label: 'جامبو' },
    { key: 'tri', label: 'تروسيكل' },
    { key: 'van', label: 'سوزوكي فان' },
];
export const driverTypeLabel = (t?: string) => (driverTypes.find((x) => x.key === t) || driverTypes[0]).label;

const hourWord = (hhmm: string) => {
    const m = /^(\d{2}):(\d{2})$/.exec(hhmm);
    if (!m) return '';
    const h = Number(m[1]);
    const h12 = h % 12 === 0 ? 12 : h % 12;
    const part = h < 5 ? 'بالليل' : h < 12 ? 'الصبح' : h < 16 ? 'الضهر' : h < 19 ? 'العصر' : 'بالليل';
    return `${h12}${m[2] === '00' ? '' : ':' + m[2]} ${part}`;
};
export const hoursLabel = (from?: string, to?: string) => (from && to ? `شغال من ${hourWord(from)} لـ ${hourWord(to)}` : 'شغال طول اليوم');

export type Driver = {
    from?: string;
    to?: string;
    type?: DriverType;
    id: string;
    name: string;
    area: string;
    tel: string | null;
    wa: string | null;
};

export const drivers: Driver[] = [];
