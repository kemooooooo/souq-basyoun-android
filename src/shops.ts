// بيانات دليل سوق بسيون. كل محل هنا موجود على خرائط جوجل داخل مركز بسيون.
// عشان تضيف محل جديد: زوّد عنصر في آخر القائمة بنفس الشكل، ومتحطش أي رقم أو مواعيد مش موثقة.

export type Category = { key: string; label: string; short: string };

export type Shop = {
    id: string;
    name: string;
    cat: string;
    area: string;
    phone: string | null;
    tel: string | null;
    wa: string | null;
    hours: Record<string, string> | null;
    delivery: boolean;
    rating: number | null;
    reviews: number;
    map: string;
};

export const categories: Category[] = [
    {
        "key": "grocery",
        "label": "بقالة ومواد غذائية",
        "short": "بقالة"
    },
    {
        "key": "produce",
        "label": "خضار وفاكهة",
        "short": "خضار"
    },
    {
        "key": "pharmacy",
        "label": "صيدلية",
        "short": "صيدلية"
    },
    {
        "key": "mobile",
        "label": "موبايلات وإكسسوارات",
        "short": "موبايلات"
    },
    {
        "key": "hardware",
        "label": "حدايد وأدوات",
        "short": "حدايد"
    },
    {
        "key": "clothes",
        "label": "ملابس وأحذية",
        "short": "ملابس"
    },
    {
        "key": "restaurant",
        "label": "مطاعم ومشويات",
        "short": "مطاعم"
    },
    {
        "key": "electric",
        "label": "كهرباء وسباكة",
        "short": "كهرباء"
    },
    {
        "key": "garage",
        "label": "ورش وميكانيكا",
        "short": "ورش"
    }
];

export const shops: Shop[] = [
    {
        "id": "ChIJe55Pe05N9hQRcBjW_iCMRcg",
        "name": "سوبر ماركت ابو جبارة للمواد الغذائية",
        "cat": "grocery",
        "area": "شبراطو، عند موقف الركاب",
        "phone": "010 93671181",
        "tel": "201093671181",
        "wa": "201093671181",
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "نعمل على مدار 24 ساعة",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": false,
        "rating": 4.7,
        "reviews": 32,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B3%D9%88%D8%A8%D8%B1+%D9%85%D8%A7%D8%B1%D9%83%D8%AA+%D8%A7%D8%A8%D9%88+%D8%AC%D8%A8%D8%A7%D8%B1%D8%A9+%D9%84%D9%84%D9%85%D9%88%D8%A7%D8%AF+%D8%A7%D9%84%D8%BA%D8%B0%D8%A7%D8%A6%D9%8A%D8%A9+%7C+ABU+GOBARA+MARKET&query_place_id=ChIJe55Pe05N9hQRcBjW_iCMRcg"
    },
    {
        "id": "ChIJ05rNpRhJ9hQR5_YntaV_hA0",
        "name": "ماركت الصعيدي",
        "cat": "grocery",
        "area": "صا الحجر",
        "phone": "010 97697910",
        "tel": "201097697910",
        "wa": "201097697910",
        "hours": {
            "السبت": "١٢:٠٠ص إلى ١٢:٥٣م، ٦:٠٥م إلى ١٢:٠٠ص",
            "الأحد": "٦:٠٥م إلى ١٢:٠٠ص",
            "الاثنين": "٦:٠٥م إلى ١٢:٠٠ص",
            "الثلاثاء": "٦:٠٥م إلى ١٢:٠٠ص",
            "الأربعاء": "٦:٠٥م إلى ١٢:٠٠ص",
            "الخميس": "٦:٠٥م إلى ١٢:٠٠ص",
            "الجمعة": "٦:٠٥م إلى ١٢:٠٠ص"
        },
        "delivery": false,
        "rating": 4.4,
        "reviews": 25,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%A7%D8%B1%D9%83%D8%AA+%D8%A7%D9%84%D8%B5%D8%B9%D9%8A%D8%AF%D9%8A&query_place_id=ChIJ05rNpRhJ9hQR5_YntaV_hA0"
    },
    {
        "id": "ChIJgwDMadZL9hQRH9yMkTPfdIw",
        "name": "ابوعلي ماركت",
        "cat": "grocery",
        "area": "مدينة بسيون",
        "phone": "010 00899985",
        "tel": "201000899985",
        "wa": "201000899985",
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "نعمل على مدار 24 ساعة",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": false,
        "rating": 3.5,
        "reviews": 24,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%A7%D8%A8%D9%88%D8%B9%D9%84%D9%8A+%D9%85%D8%A7%D8%B1%D9%83%D8%AA&query_place_id=ChIJgwDMadZL9hQRH9yMkTPfdIw"
    },
    {
        "id": "ChIJ994bvMRL9hQRN7TTt0eiQv0",
        "name": "سوبر ماركت الخير",
        "cat": "grocery",
        "area": "شارع ٢٣ يوليو",
        "phone": "010 22620780",
        "tel": "201022620780",
        "wa": "201022620780",
        "hours": null,
        "delivery": false,
        "rating": 5,
        "reviews": 16,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B3%D9%88%D8%A8%D8%B1+%D9%85%D8%A7%D8%B1%D9%83%D8%AA+%D8%A7%D9%84%D8%AE%D9%8A%D8%B1&query_place_id=ChIJ994bvMRL9hQRN7TTt0eiQv0"
    },
    {
        "id": "ChIJsdHAy1BL9hQR_u0hvA6_Ol4",
        "name": "سوبر ماركت ابو عتقية",
        "cat": "grocery",
        "area": "مدينة بسيون",
        "phone": "010 19687692",
        "tel": "201019687692",
        "wa": "201019687692",
        "hours": null,
        "delivery": false,
        "rating": 4.1,
        "reviews": 7,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B3%D9%88%D8%A8%D8%B1+%D9%85%D8%A7%D8%B1%D9%83%D8%AA+%D8%A7%D8%A8%D9%88+%D8%B9%D8%AA%D9%82%D9%8A%D8%A9&query_place_id=ChIJsdHAy1BL9hQR_u0hvA6_Ol4"
    },
    {
        "id": "ChIJAX5DuHRL9hQRY2bXnFwpO_s",
        "name": "سوبر ماركت شهرزاد",
        "cat": "grocery",
        "area": "مدينة بسيون",
        "phone": "010 13777029",
        "tel": "201013777029",
        "wa": "201013777029",
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "نعمل على مدار 24 ساعة",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": false,
        "rating": 5,
        "reviews": 4,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B3%D9%88%D8%A8%D8%B1+%D9%85%D8%A7%D8%B1%D9%83%D8%AA+%D8%B4%D9%87%D8%B1%D8%B2%D8%A7%D8%AF&query_place_id=ChIJAX5DuHRL9hQRY2bXnFwpO_s"
    },
    {
        "id": "ChIJSy2iYXtL9hQRK0hS1O0RN7E",
        "name": "سوق الجملة للخضر والفاكهة ببسيون",
        "cat": "produce",
        "area": "سوق الجملة، مدينة بسيون",
        "phone": "010 65201667",
        "tel": "201065201667",
        "wa": "201065201667",
        "hours": null,
        "delivery": false,
        "rating": 3.8,
        "reviews": 90,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B3%D9%88%D9%82+%D8%A7%D9%84%D8%AC%D9%85%D9%84%D8%A9+%D9%84%D9%84%D8%AE%D8%B6%D8%B1+%D9%88%D8%A7%D9%84%D9%81%D8%A7%D9%83%D9%87%D8%A9+%D8%A8%D8%A8%D8%B3%D9%8A%D9%88%D9%86&query_place_id=ChIJSy2iYXtL9hQRK0hS1O0RN7E"
    },
    {
        "id": "ChIJu5Y8M5BL9hQRQHW7_d9EQds",
        "name": "وكالة الحرمين للفاكهة والخضروات",
        "cat": "produce",
        "area": "شارع سوق الجملة",
        "phone": "011 51088696",
        "tel": "201151088696",
        "wa": "201151088696",
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "نعمل على مدار 24 ساعة",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": false,
        "rating": 5,
        "reviews": 1,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%88%D9%83%D8%A7%D9%84%D9%87+%D8%A7%D9%84%D8%AD%D8%B1%D9%85%D9%8A%D9%86+%D9%84%D9%84%D9%81%D8%A7%D9%83%D9%87%D9%87+%D9%88%D8%A7%D9%84%D8%AE%D8%B6%D8%B1%D9%88%D8%A7%D8%AA&query_place_id=ChIJu5Y8M5BL9hQRQHW7_d9EQds"
    },
    {
        "id": "ChIJrZ42KW5J9hQR4K3zVO4NMQc",
        "name": "سوق بسيون النموذجي",
        "cat": "produce",
        "area": "شارع ٢٣ يوليو، بجوار مدرسة ناصر",
        "phone": "010 00081641",
        "tel": "201000081641",
        "wa": "201000081641",
        "hours": {
            "السبت": "٩:٠٠ص إلى ١١:٣٠م",
            "الأحد": "٩:٠٠ص إلى ١١:٣٠م",
            "الاثنين": "٩:٠٠ص إلى ١١:٣٠م",
            "الثلاثاء": "٩:٠٠ص إلى ٥:٠٠م",
            "الأربعاء": "٩:٠٠ص إلى ١١:٣٠م",
            "الخميس": "٩:٠٠ص إلى ١١:٣٠م",
            "الجمعة": "٩:٠٠ص إلى ١١:٣٠م"
        },
        "delivery": false,
        "rating": 5,
        "reviews": 1,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B3%D9%88%D9%82+%D8%A8%D8%B3%D9%8A%D9%88%D9%86+%D8%A7%D9%84%D9%86%D9%85%D9%88%D8%B0%D8%AC%D9%8A&query_place_id=ChIJrZ42KW5J9hQR4K3zVO4NMQc"
    },
    {
        "id": "ChIJ1UxpRgBL9hQR8VjbUti5tBk",
        "name": "وكالة الزهراء للخضروات والفاكهة",
        "cat": "produce",
        "area": "مدينة بسيون",
        "phone": null,
        "tel": null,
        "wa": null,
        "hours": null,
        "delivery": false,
        "rating": null,
        "reviews": 0,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%88%D9%83%D8%A7%D9%84%D9%87+%D8%A7%D9%84%D8%B2%D9%87%D8%B1%D8%A7%D8%A1+%D9%84%D9%84%D8%AE%D8%B6%D8%B1%D9%88%D8%A7%D8%AA+%D9%88%D8%A7%D9%84%D9%81%D8%A7%D9%83%D9%87%D9%87&query_place_id=ChIJ1UxpRgBL9hQR8VjbUti5tBk"
    },
    {
        "id": "ChIJ--zk489L9hQRV9S-aPQGoMw",
        "name": "صيدلية مبارك",
        "cat": "pharmacy",
        "area": "شارع ٢٣ يوليو",
        "phone": "040 2730364",
        "tel": "20402730364",
        "wa": null,
        "hours": {
            "السبت": "٧:٠٠ص إلى ١:٠٠ص",
            "الأحد": "٧:٠٠ص إلى ١:٠٠ص",
            "الاثنين": "٧:٠٠ص إلى ١:٠٠ص",
            "الثلاثاء": "٧:٠٠ص إلى ١:٠٠ص",
            "الأربعاء": "٧:٠٠ص إلى ١:٠٠ص",
            "الخميس": "٧:٠٠ص إلى ١:٠٠ص",
            "الجمعة": "٧:٠٠ص إلى ١:٠٠ص"
        },
        "delivery": true,
        "rating": 4.9,
        "reviews": 60,
        "map": "https://www.google.com/maps/search/?api=1&query=Mubark+Pharmacy+%D8%B5%D9%8A%D8%AF%D9%84%D9%8A%D9%87+%D9%85%D8%A8%D8%A7%D8%B1%D9%83&query_place_id=ChIJ--zk489L9hQRV9S-aPQGoMw"
    },
    {
        "id": "ChIJL-4PJNRL9hQRdJdWFkc8kXk",
        "name": "صيدليات سقيطة",
        "cat": "pharmacy",
        "area": "مدينة بسيون",
        "phone": "010 22554975",
        "tel": "201022554975",
        "wa": "201022554975",
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "نعمل على مدار 24 ساعة",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": true,
        "rating": 4.9,
        "reviews": 8,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B5%D9%8A%D8%AF%D9%84%D9%8A%D8%A7%D8%AA+%D8%B3%D9%82%D9%8A%D8%B7%D8%A9&query_place_id=ChIJL-4PJNRL9hQRdJdWFkc8kXk"
    },
    {
        "id": "ChIJ-VTvX9FL9hQR5vat3TYA1GY",
        "name": "صيدلية د. محمد شاهين",
        "cat": "pharmacy",
        "area": "شارع ٢٣ يوليو، بجوار إدارة الكهرباء",
        "phone": "040 2734237",
        "tel": "20402734237",
        "wa": null,
        "hours": null,
        "delivery": true,
        "rating": 4.4,
        "reviews": 5,
        "map": "https://www.google.com/maps/search/?api=1&query=Dr.+Mohamed+Shahin+Pharmacy&query_place_id=ChIJ-VTvX9FL9hQR5vat3TYA1GY"
    },
    {
        "id": "ChIJTX1rotFL9hQRiwL-WOapgDM",
        "name": "صيدلية بدر الكبرى",
        "cat": "pharmacy",
        "area": "مدينة بسيون",
        "phone": null,
        "tel": null,
        "wa": null,
        "hours": null,
        "delivery": false,
        "rating": 2.5,
        "reviews": 4,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B5%D9%8A%D8%AF%D9%84%D9%8A%D8%A9+%D8%A8%D8%AF%D8%B1+%D8%A7%D9%84%D9%83%D8%A8%D8%B1%D9%89&query_place_id=ChIJTX1rotFL9hQRiwL-WOapgDM"
    },
    {
        "id": "ChIJFcnRt5dL9hQRj6ReDfWVepM",
        "name": "صيدلية الشريف",
        "cat": "pharmacy",
        "area": "شارع ٢٣ يوليو، أمام مجلس المدينة",
        "phone": "040 2737070",
        "tel": "20402737070",
        "wa": null,
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "نعمل على مدار 24 ساعة",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": false,
        "rating": 3,
        "reviews": 1,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B5%D9%8A%D8%AF%D9%84%D9%8A%D8%A9+%D8%A7%D9%84%D8%B4%D8%B1%D9%8A%D9%81&query_place_id=ChIJFcnRt5dL9hQRj6ReDfWVepM"
    },
    {
        "id": "ChIJbcj6zjdL9hQRAPJ_O1aZb3A",
        "name": "صيدلية د. أحمد الصاوي",
        "cat": "pharmacy",
        "area": "شارع العمدة",
        "phone": "010 50512001",
        "tel": "201050512001",
        "wa": "201050512001",
        "hours": {
            "السبت": "٨:٠٠ص إلى ١:٠٠ص",
            "الأحد": "٨:٠٠ص إلى ١:٣٠ص",
            "الاثنين": "٨:٠٠ص إلى ١:٣٠ص",
            "الثلاثاء": "٨:٠٠ص إلى ١:٣٠ص",
            "الأربعاء": "٨:٠٠ص إلى ١:٣٠ص",
            "الخميس": "٨:٣٠ص إلى ١:٣٠ص",
            "الجمعة": "٨:٠٠ص إلى ١:٣٠ص"
        },
        "delivery": true,
        "rating": 5,
        "reviews": 1,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B5%D9%8A%D8%AF%D9%84%D9%8A%D8%A9+%D8%AF+%D8%A7%D8%AD%D9%85%D8%AF+%D8%A7%D9%84%D8%B5%D8%A7%D9%88%D9%8A&query_place_id=ChIJbcj6zjdL9hQRAPJ_O1aZb3A"
    },
    {
        "id": "ChIJ_-bbbzJK9hQRObvduK0bmTY",
        "name": "OnLine 4 Mobile",
        "cat": "mobile",
        "area": "طريق كفر جعفر",
        "phone": "010 92978131",
        "tel": "201092978131",
        "wa": "201092978131",
        "hours": {
            "السبت": "١٠:٠٠ص إلى ١٢:٠٠ص",
            "الأحد": "١٠:٠٠ص إلى ١٢:٠٠ص",
            "الاثنين": "١٠:٠٠ص إلى ١٢:٠٠ص",
            "الثلاثاء": "١٠:٠٠ص إلى ١١:٣٠م",
            "الأربعاء": "١٠:٠٠ص إلى ١١:٣٠م",
            "الخميس": "١٠:٠٠ص إلى ١٢:٠٠ص",
            "الجمعة": "١٢:٣٠ إلى ١١:٠٠م"
        },
        "delivery": false,
        "rating": 4.4,
        "reviews": 38,
        "map": "https://www.google.com/maps/search/?api=1&query=OnLine+4+Mobile&query_place_id=ChIJ_-bbbzJK9hQRObvduK0bmTY"
    },
    {
        "id": "ChIJP5s4mH1L9hQRTPhLUZtA4-E",
        "name": "محل ايفون لخدمات المحمول",
        "cat": "mobile",
        "area": "شارع ٢٣ يوليو",
        "phone": "010 61996599",
        "tel": "201061996599",
        "wa": "201061996599",
        "hours": {
            "السبت": "١٢:٠٠ إلى ١١:٤٥م",
            "الأحد": "١٢:٠٠ إلى ١١:٤٥م",
            "الاثنين": "١٢:٠٠ إلى ١١:٤٥م",
            "الثلاثاء": "١٢:٠٠ إلى ١١:٤٥م",
            "الأربعاء": "١٢:٠٠ إلى ١١:٤٥م",
            "الخميس": "١٢:٠٠ إلى ١١:٤٥م",
            "الجمعة": "مغلق"
        },
        "delivery": false,
        "rating": 4.2,
        "reviews": 10,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%AD%D9%84+%D8%A7%D9%8A%D9%81%D9%88%D9%86+%D9%84%D8%AE%D8%AF%D9%85%D8%A7%D8%AA+%D8%A7%D9%84%D9%85%D8%AD%D9%85%D9%88%D9%84&query_place_id=ChIJP5s4mH1L9hQRTPhLUZtA4-E"
    },
    {
        "id": "ChIJvUH7WP5L9hQRYpowbxe5bSU",
        "name": "Elmota5ss",
        "cat": "mobile",
        "area": "شارع الموقف",
        "phone": "010 25003291",
        "tel": "201025003291",
        "wa": "201025003291",
        "hours": {
            "السبت": "٩:٠٠ص إلى ١١:٠٠م",
            "الأحد": "٩:٠٠ص إلى ١١:٠٠م",
            "الاثنين": "٩:٠٠ص إلى ١١:٠٠م",
            "الثلاثاء": "٩:٠٠ص إلى ١١:٠٠م",
            "الأربعاء": "٩:٠٠ص إلى ١١:٠٠م",
            "الخميس": "٩:٠٠ص إلى ١٢:٠٠ص",
            "الجمعة": "مغلق"
        },
        "delivery": false,
        "rating": 5,
        "reviews": 9,
        "map": "https://www.google.com/maps/search/?api=1&query=Elmota5ss&query_place_id=ChIJvUH7WP5L9hQRYpowbxe5bSU"
    },
    {
        "id": "ChIJ2ZhFqYRL9hQRsfhAoANPI4c",
        "name": "سنتر ابو علي لاكسسوار المحمول",
        "cat": "mobile",
        "area": "شارع ٢٣ يوليو",
        "phone": "010 05565569",
        "tel": "201005565569",
        "wa": "201005565569",
        "hours": null,
        "delivery": false,
        "rating": 3.7,
        "reviews": 6,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B3%D9%86%D8%AA%D8%B1+%D8%A7%D8%A8%D9%88+%D8%B9%D9%84%D9%8A+%D9%84%D8%A7%D9%83%D8%B3%D8%B3%D9%88%D8%A7%D8%B1+%D8%A7%D9%84%D9%85%D8%AD%D9%85%D9%88%D9%84&query_place_id=ChIJ2ZhFqYRL9hQRsfhAoANPI4c"
    },
    {
        "id": "ChIJjaSTRetJ9hQROUIRi6YEoVA",
        "name": "مركز البنّا للالكترونيات",
        "cat": "mobile",
        "area": "صا الحجر، عند المحطة",
        "phone": "010 03738143",
        "tel": "201003738143",
        "wa": null,
        "hours": {
            "السبت": "٩:٠٠ص إلى ٩:٠٠م",
            "الأحد": "٩:٠٠ص إلى ٩:٠٠م",
            "الاثنين": "٩:٠٠ص إلى ٩:٠٠م",
            "الثلاثاء": "٩:٠٠ص إلى ٩:٠٠م",
            "الأربعاء": "٩:٠٠ص إلى ٩:٠٠م",
            "الخميس": "٩:٠٠ص إلى ٩:٠٠م",
            "الجمعة": "٢:٠٠ إلى ٩:٠٠م"
        },
        "delivery": false,
        "rating": 4.2,
        "reviews": 5,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B1%D9%83%D8%B2+%D8%A7%D9%84%D8%A8%D9%86%D9%91%D8%A7+%D9%84%D9%84%D8%A7%D9%84%D9%83%D8%AA%D8%B1%D9%88%D9%86%D9%8A%D8%A7%D8%AA&query_place_id=ChIJjaSTRetJ9hQROUIRi6YEoVA"
    },
    {
        "id": "ChIJ-02VKABL9hQR0pMNOzJlKLg",
        "name": "NOAH MOBILE STORE",
        "cat": "mobile",
        "area": "شارع ٢٣ يوليو، بجوار البنك",
        "phone": "010 92281593",
        "tel": "201092281593",
        "wa": "201092281593",
        "hours": {
            "السبت": "٨:٠٠ص إلى ١:٠٠ص",
            "الأحد": "٨:٠٠ص إلى ١:٠٠ص",
            "الاثنين": "٨:٠٠ص إلى ١:٠٠ص",
            "الثلاثاء": "٨:٠٠ص إلى ١:٠٠ص",
            "الأربعاء": "٨:٠٠ص إلى ١:٠٠ص",
            "الخميس": "٨:٠٠ص إلى ١:٠٠ص",
            "الجمعة": "٨:٠٠ص إلى ١:٠٠ص"
        },
        "delivery": false,
        "rating": 3,
        "reviews": 2,
        "map": "https://www.google.com/maps/search/?api=1&query=NOAH+MOBILE+STORE&query_place_id=ChIJ-02VKABL9hQR0pMNOzJlKLg"
    },
    {
        "id": "ChIJ18ffzS9N9hQRE4Tf7XhoOps",
        "name": "شركة الإختيار لتوزيع الحدايد والبويات",
        "cat": "hardware",
        "area": "طريق بسيون–طنطا، نجريج",
        "phone": "010 64020059",
        "tel": "201064020059",
        "wa": "201064020059",
        "hours": null,
        "delivery": false,
        "rating": 3.8,
        "reviews": 6,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B4%D8%B1%D9%83%D8%A9+%D8%A7%D9%84%D8%A5%D8%AE%D8%AA%D9%8A%D8%A7%D8%B1+%D9%84%D8%AA%D9%88%D8%B2%D9%8A%D8%B9+%D8%A7%D9%84%D8%AD%D8%AF%D8%A7%D9%8A%D8%AF+%D9%88%D8%A7%D9%84%D8%A8%D9%88%D9%8A%D8%A7%D8%AA&query_place_id=ChIJ18ffzS9N9hQRE4Tf7XhoOps"
    },
    {
        "id": "ChIJfaGAeVE39hQRYUUEwNEtJTA",
        "name": "درويش للحدايد والبويات",
        "cat": "hardware",
        "area": "محلة اللبن، أمام المسجد الكبير",
        "phone": "010 11618053",
        "tel": "201011618053",
        "wa": "201011618053",
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "نعمل على مدار 24 ساعة",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": false,
        "rating": 5,
        "reviews": 1,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%AF%D8%B1%D9%88%D9%8A%D8%B4+%D9%84%D9%84%D8%AD%D8%AF%D8%A7%D9%8A%D8%AF+%D9%88%D8%A7%D9%84%D8%A8%D9%88%D9%8A%D8%A7%D8%AA&query_place_id=ChIJfaGAeVE39hQRYUUEwNEtJTA"
    },
    {
        "id": "ChIJifwlqSdL9hQRD2vjIthP76g",
        "name": "فرحات للحدايد والبويات",
        "cat": "hardware",
        "area": "مدينة بسيون",
        "phone": "010 22118535",
        "tel": "201022118535",
        "wa": "201022118535",
        "hours": null,
        "delivery": false,
        "rating": 1,
        "reviews": 1,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%81%D8%B1%D8%AD%D8%A7%D8%AA+%D9%84%D9%84%D8%AD%D8%AF%D8%A7%D9%8A%D8%AF+%D9%88%D8%A7%D9%84%D8%A8%D9%88%D9%8A%D8%A7%D8%AA&query_place_id=ChIJifwlqSdL9hQRD2vjIthP76g"
    },
    {
        "id": "ChIJ-2q3UgBJ9hQRrp2iQUqW40g",
        "name": "خليفة سرحان للحدايد والبويات",
        "cat": "hardware",
        "area": "الفورستق",
        "phone": null,
        "tel": null,
        "wa": null,
        "hours": null,
        "delivery": false,
        "rating": null,
        "reviews": 0,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%AE%D9%84%D9%8A%D9%81%D9%87+%D8%B3%D8%B1%D8%AD%D8%A7%D9%86+%D9%84%D9%84%D8%AD%D8%AF%D8%A7%D9%8A%D8%AF+%D9%88%D8%A7%D9%84%D8%A8%D9%88%D9%8A%D8%A7%D8%AA&query_place_id=ChIJ-2q3UgBJ9hQRrp2iQUqW40g"
    },
    {
        "id": "ChIJt6QhOABL9hQRdPLTf2zXF4M",
        "name": "ابيات للادوات المنزلية",
        "cat": "hardware",
        "area": "شارع ٢٣ يوليو",
        "phone": null,
        "tel": null,
        "wa": null,
        "hours": null,
        "delivery": false,
        "rating": null,
        "reviews": 0,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%A7%D8%A8%D9%8A%D8%A7%D8%AA+%D9%84%D9%84%D8%A7%D8%AF%D9%88%D8%A7%D8%AA+%D8%A7%D9%84%D9%85%D9%86%D8%B2%D9%84%D9%8A%D8%A9&query_place_id=ChIJt6QhOABL9hQRdPLTf2zXF4M"
    },
    {
        "id": "ChIJR_vW69FL9hQRvHk1-ud5K10",
        "name": "أبوسمره",
        "cat": "clothes",
        "area": "شارع الجمهورية",
        "phone": null,
        "tel": null,
        "wa": null,
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "نعمل على مدار 24 ساعة",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "مغلق"
        },
        "delivery": false,
        "rating": 3.8,
        "reviews": 20,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%A3%D8%A8%D9%88%D8%B3%D9%85%D8%B1%D9%87&query_place_id=ChIJR_vW69FL9hQRvHk1-ud5K10"
    },
    {
        "id": "ChIJuRuRH9JL9hQRpOzvwtm6Cd4",
        "name": "Black Horse",
        "cat": "clothes",
        "area": "مدينة بسيون",
        "phone": "010 96356464",
        "tel": "201096356464",
        "wa": "201096356464",
        "hours": {
            "السبت": "١٢:٠٠ إلى ١١:٣٠م",
            "الأحد": "نعمل على مدار 24 ساعة",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": false,
        "rating": 4.3,
        "reviews": 15,
        "map": "https://www.google.com/maps/search/?api=1&query=Black+Horse&query_place_id=ChIJuRuRH9JL9hQRpOzvwtm6Cd4"
    },
    {
        "id": "ChIJDUreL3hL9hQR5TkJysSG3zA",
        "name": "TOWN TEAM",
        "cat": "clothes",
        "area": "شارع ٢٣ يوليو، مول الهنداوي",
        "phone": "012 24878303",
        "tel": "201224878303",
        "wa": "201224878303",
        "hours": {
            "السبت": "٩:٠٠ص إلى ١١:٠٠م",
            "الأحد": "٩:٠٠ص إلى ١١:٠٠م",
            "الاثنين": "٩:٠٠ص إلى ١١:٠٠م",
            "الثلاثاء": "٩:٠٠ص إلى ١١:٠٠م",
            "الأربعاء": "٩:٠٠ص إلى ١١:٠٠م",
            "الخميس": "٩:٠٠ص إلى ١٢:٠٠م",
            "الجمعة": "٩:٠٠ص إلى ١٢:٠٠م"
        },
        "delivery": false,
        "rating": 2.6,
        "reviews": 7,
        "map": "https://www.google.com/maps/search/?api=1&query=TOWN+TEAM&query_place_id=ChIJDUreL3hL9hQR5TkJysSG3zA"
    },
    {
        "id": "ChIJH6wiSCRL9hQRtG0onyC_Smo",
        "name": "محل لؤطة الأصلي",
        "cat": "clothes",
        "area": "شارع خضر، عند كوبري البربخ",
        "phone": "010 99602395",
        "tel": "201099602395",
        "wa": "201099602395",
        "hours": {
            "السبت": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الأحد": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الاثنين": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الثلاثاء": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الأربعاء": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الخميس": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الجمعة": "٤:٠٠ إلى ١٠:٠٠م"
        },
        "delivery": false,
        "rating": 4.5,
        "reviews": 6,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%AD%D9%84+%D9%84%D8%A4%D8%B7%D8%A9+%D8%A7%D9%84%D8%A7%D8%B5%D9%84%D9%89+%D8%A8%D8%A8%D8%B3%D9%8A%D9%88%D9%86&query_place_id=ChIJH6wiSCRL9hQRtG0onyC_Smo"
    },
    {
        "id": "ChIJke_pXQBL9hQR_JiEPNETFbw",
        "name": "هشام شتيوي لتجارة الأحذية",
        "cat": "clothes",
        "area": "شارع الجمهورية، بجوار البريد",
        "phone": null,
        "tel": null,
        "wa": null,
        "hours": null,
        "delivery": false,
        "rating": 5,
        "reviews": 2,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%87%D8%B4%D8%A7%D9%85+%D8%B4%D8%AA%D9%8A%D9%88%D9%8A+%D9%84%D8%AA%D8%AC%D8%A7%D8%B1%D8%A9+%D8%A7%D9%84%D8%A7%D8%AD%D8%B0%D9%8A%D8%A9&query_place_id=ChIJke_pXQBL9hQR_JiEPNETFbw"
    },
    {
        "id": "ChIJo2RXWcNL9hQR3tH-2Ad9-8c",
        "name": "محل تريند لملابس الشباب",
        "cat": "clothes",
        "area": "مدينة بسيون",
        "phone": "010 32502904",
        "tel": "201032502904",
        "wa": "201032502904",
        "hours": {
            "السبت": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الأحد": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الاثنين": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الثلاثاء": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الأربعاء": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الخميس": "١٠:٠٠ص إلى ١٠:٠٠م",
            "الجمعة": "١٠:٠٠ص إلى ١٠:٠٠م"
        },
        "delivery": false,
        "rating": 3,
        "reviews": 2,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%AD%D9%84+%D8%AA%D8%B1%D9%8A%D9%86%D8%AF+%D9%84%D9%85%D9%84%D8%A7%D8%A8%D8%B3+%D8%A7%D9%84%D8%B4%D8%A8%D8%A7%D8%A8&query_place_id=ChIJo2RXWcNL9hQR3tH-2Ad9-8c"
    },
    {
        "id": "ChIJmdkZef1L9hQRFxvpAX0lFAQ",
        "name": "أحذية سمير الهواري",
        "cat": "clothes",
        "area": "شارع الجمهورية",
        "phone": "010 09958680",
        "tel": "201009958680",
        "wa": "201009958680",
        "hours": {
            "السبت": "٨:٠٠ص إلى ١١:٠٠م",
            "الأحد": "٩:٠٠ص إلى ١٢:٣٠م",
            "الاثنين": "٨:٠٠ص إلى ١١:٠٠م",
            "الثلاثاء": "٨:٠٠ص إلى ١١:٠٠م",
            "الأربعاء": "٨:٠٠ص إلى ١١:٠٠م",
            "الخميس": "٨:٠٠ص إلى ١١:٠٠م",
            "الجمعة": "١٠:٠٠ص إلى ١١:٠٠م"
        },
        "delivery": false,
        "rating": 5,
        "reviews": 1,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%A3%D8%AD%D8%B0%D9%8A%D8%A9+%D8%B3%D9%85%D9%8A%D8%B1+%D8%A7%D9%84%D9%87%D9%88%D8%A7%D8%B1%D9%8A&query_place_id=ChIJmdkZef1L9hQRFxvpAX0lFAQ"
    },
    {
        "id": "ChIJOXoZ4tNL9hQRHTVOVgqq49g",
        "name": "مطعم كوكي",
        "cat": "restaurant",
        "area": "مدينة بسيون",
        "phone": "010 03977972",
        "tel": "201003977972",
        "wa": "201003977972",
        "hours": {
            "السبت": "٩:٠٠ص إلى ٤:٠٠ص",
            "الأحد": "٩:٠٠ص إلى ٤:٠٠ص",
            "الاثنين": "٩:٠٠ص إلى ٤:٠٠ص",
            "الثلاثاء": "٩:٠٠ص إلى ٤:٠٠ص",
            "الأربعاء": "٩:٠٠ص إلى ٤:٠٠ص",
            "الخميس": "٩:٠٠ص إلى ٤:٠٠ص",
            "الجمعة": "٩:٠٠ص إلى ٤:٠٠ص"
        },
        "delivery": false,
        "rating": 3.7,
        "reviews": 418,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B7%D8%B9%D9%85+%D9%83%D9%88%D9%83%D9%8A&query_place_id=ChIJOXoZ4tNL9hQRHTVOVgqq49g"
    },
    {
        "id": "ChIJ_Vmt1DxJ9hQRiNQzma7H7PQ",
        "name": "مطعم المصطفى",
        "cat": "restaurant",
        "area": "صا الحجر",
        "phone": "011 45952055",
        "tel": "201145952055",
        "wa": "201145952055",
        "hours": {
            "السبت": "١١:٠٠ص إلى ٢:٠٠م",
            "الأحد": "١١:٠٠ص إلى ٢:٠٠ص",
            "الاثنين": "٩:٠٠ص إلى ١:٠٠ص",
            "الثلاثاء": "١١:٠٠ص إلى ٢:٠٠ص",
            "الأربعاء": "١١:٠٠ص إلى ٢:٠٠ص",
            "الخميس": "١١:٠٠ص إلى ٢:٠٠ص",
            "الجمعة": "١١:٠٠ص إلى ٢:٠٠ص"
        },
        "delivery": false,
        "rating": 4.4,
        "reviews": 51,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B7%D8%B9%D9%85+%D8%A7%D9%84%D9%85%D8%B5%D8%B7%D9%81%D9%89&query_place_id=ChIJ_Vmt1DxJ9hQRiNQzma7H7PQ"
    },
    {
        "id": "ChIJUTITZABL9hQRZPNTgTCamcc",
        "name": "كبابجي ابو محمد",
        "cat": "restaurant",
        "area": "شارع ٢٣ يوليو، وسط البلد",
        "phone": "012 01111005",
        "tel": "201201111005",
        "wa": "201201111005",
        "hours": {
            "السبت": "١١:٠٠ص إلى ٣:٣٠ص",
            "الأحد": "١١:٣٠ص إلى ٣:٠٠ص",
            "الاثنين": "١١:٣٠ص إلى ٣:٠٠ص",
            "الثلاثاء": "١١:٣٠ص إلى ٣:٠٠ص",
            "الأربعاء": "١١:٣٠ص إلى ٣:٠٠ص",
            "الخميس": "١١:٣٠ص إلى ٣:٠٠ص",
            "الجمعة": "١١:٠٠ص إلى ٣:٣٠ص"
        },
        "delivery": false,
        "rating": 4.8,
        "reviews": 27,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%83%D8%A8%D8%A7%D8%A8%D8%AC%D9%8A+%D8%A7%D8%A8%D9%88+%D9%85%D8%AD%D9%85%D8%AF&query_place_id=ChIJUTITZABL9hQRZPNTgTCamcc"
    },
    {
        "id": "ChIJ-xhBSppL9hQRiFw7wFz0sL8",
        "name": "مشويات الزهار",
        "cat": "restaurant",
        "area": "شارع ٢٣ يوليو",
        "phone": "040 2733543",
        "tel": "20402733543",
        "wa": null,
        "hours": {
            "السبت": "٩:٣٠ص إلى ٣:٠٠ص",
            "الأحد": "١٠:٠٠ص إلى ٣:٠٠ص",
            "الاثنين": "١٠:٠٠ص إلى ٣:٠٠ص",
            "الثلاثاء": "١٠:٠٠ص إلى ٣:٠٠ص",
            "الأربعاء": "١٠:٠٠ص إلى ٤:٠٠ص",
            "الخميس": "١٠:٠٠ص إلى ٣:٠٠ص",
            "الجمعة": "١٠:٠٠ص إلى ٣:٠٠ص"
        },
        "delivery": false,
        "rating": 4.4,
        "reviews": 12,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B4%D9%88%D9%8A%D8%A7%D8%AA+%D8%A7%D9%84%D8%B2%D9%87%D8%A7%D8%B1&query_place_id=ChIJ-xhBSppL9hQRiFw7wFz0sL8"
    },
    {
        "id": "ChIJn83W15RJ9hQRP9_qzOhpa_4",
        "name": "مشويات حمادة عبدالحكيم",
        "cat": "restaurant",
        "area": "بجوار مستشفى بسيون المركزي",
        "phone": null,
        "tel": null,
        "wa": null,
        "hours": null,
        "delivery": false,
        "rating": 4.3,
        "reviews": 6,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B4%D9%88%D9%8A%D8%A7%D8%AA+%D8%AD%D9%85%D8%A7%D8%AF%D8%A9+%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D8%AD%D9%83%D9%8A%D9%85&query_place_id=ChIJn83W15RJ9hQRP9_qzOhpa_4"
    },
    {
        "id": "ChIJX0UDOMJL9hQRa2U0B4G2R3I",
        "name": "مشويات فحمة ولحمة",
        "cat": "restaurant",
        "area": "شارع ٢٣ يوليو",
        "phone": "010 14839539",
        "tel": "201014839539",
        "wa": "201014839539",
        "hours": {
            "السبت": "١٠:٠٠ص إلى ٣:٣٠ص",
            "الأحد": "١٠:٠٠ص إلى ٣:٠٠ص",
            "الاثنين": "١٠:٠٠ص إلى ٣:٠٠ص",
            "الثلاثاء": "١٠:٠٠ص إلى ٣:٠٠ص",
            "الأربعاء": "١٠:٠٠ص إلى ٣:٠٠ص",
            "الخميس": "١٠:٠٠ص إلى ٣:٠٠ص",
            "الجمعة": "١٠:٠٠ص إلى ٣:٠٠ص"
        },
        "delivery": false,
        "rating": 4.5,
        "reviews": 2,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B4%D9%88%D9%8A%D8%A7%D8%AA+%D9%81%D8%AD%D9%85%D8%A9+%D9%88%D9%84%D8%AD%D9%85%D8%A9&query_place_id=ChIJX0UDOMJL9hQRa2U0B4G2R3I"
    },
    {
        "id": "ChIJi-U5QVxL9hQRfWy4rwmKaRE",
        "name": "شركة محمود سعد التجارية",
        "cat": "electric",
        "area": "مدينة بسيون",
        "phone": "010 07150808",
        "tel": "201007150808",
        "wa": "201007150808",
        "hours": null,
        "delivery": false,
        "rating": 4.7,
        "reviews": 7,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%B4%D8%B1%D9%83%D8%A9+%D9%85%D8%AD%D9%85%D9%88%D8%AF+%D8%B3%D8%B9%D8%AF+%D8%A7%D9%84%D8%AA%D8%AC%D8%A7%D8%B1%D9%8A%D8%A9&query_place_id=ChIJi-U5QVxL9hQRfWy4rwmKaRE"
    },
    {
        "id": "ChIJ--zk489L9hQRpBChdW94EBI",
        "name": "Atef Qaboud",
        "cat": "electric",
        "area": "شارع الجمهورية، أمام البريد",
        "phone": "040 2741414",
        "tel": "20402741414",
        "wa": null,
        "hours": {
            "السبت": "١٠:٣٠ص إلى ١١:٠٠م",
            "الأحد": "١٠:٣٠ص إلى ١١:٠٠م",
            "الاثنين": "١٠:٣٠ص إلى ١١:٠٠م",
            "الثلاثاء": "١٠:٣٠ص إلى ١١:٠٠م",
            "الأربعاء": "١٠:٣٠ص إلى ١١:٠٠م",
            "الخميس": "١٠:٣٠ص إلى ١١:٠٠م",
            "الجمعة": "مغلق"
        },
        "delivery": false,
        "rating": 4,
        "reviews": 2,
        "map": "https://www.google.com/maps/search/?api=1&query=Atef+Qaboud&query_place_id=ChIJ--zk489L9hQRpBChdW94EBI"
    },
    {
        "id": "ChIJ848gXIhJ9hQR0bVTi2vuPu8",
        "name": "بدر لتجارة وتوزيع الأدوات الكهربائية",
        "cat": "electric",
        "area": "صا الحجر",
        "phone": "011 45861236",
        "tel": "201145861236",
        "wa": "201145861236",
        "hours": {
            "السبت": "٩:٠٠ص إلى ٧:٠٠م",
            "الأحد": "٩:٠٠ص إلى ٧:٠٠م",
            "الاثنين": "٩:٠٠ص إلى ٧:٠٠م",
            "الثلاثاء": "٩:٠٠ص إلى ٧:٠٠م",
            "الأربعاء": "٩:٠٠ص إلى ٧:٠٠م",
            "الخميس": "٩:٠٠ص إلى ٧:٠٠م",
            "الجمعة": "٩:٠٠ص إلى ٥:٠٠م"
        },
        "delivery": false,
        "rating": 5,
        "reviews": 1,
        "map": "https://www.google.com/maps/search/?api=1&query=%D8%A8%D8%AF%D8%B1+%D9%84%D8%AA%D8%AC%D8%A7%D8%B1%D9%87+%D9%88%D8%AA%D9%88%D8%B2%D9%8A%D8%B9+%D8%A7%D9%84%D8%A3%D8%AF%D9%88%D8%A7%D8%AA+%D8%A7%D9%84%D9%83%D9%87%D8%B1%D8%A8%D8%A7%D8%A6%D9%8A%D8%A9&query_place_id=ChIJ848gXIhJ9hQR0bVTi2vuPu8"
    },
    {
        "id": "ChIJKaVseQBL9hQRaM1BPpQBQ0s",
        "name": "قبوض للأجهزة الكهربائية والأدوات المنزلية",
        "cat": "electric",
        "area": "شارع الجمهورية، أمام البريد",
        "phone": "010 28151244",
        "tel": "201028151244",
        "wa": "201028151244",
        "hours": {
            "السبت": "١٠:٣٠ص إلى ١١:٠٠م",
            "الأحد": "١٠:٣٠ص إلى ١١:٠٠م",
            "الاثنين": "١٠:٣٠ص إلى ١١:٠٠م",
            "الثلاثاء": "١٠:٣٠ص إلى ١١:٠٠م",
            "الأربعاء": "١٠:٣٠ص إلى ١١:٠٠م",
            "الخميس": "١٠:٣٠ص إلى ١١:٠٠م",
            "الجمعة": "مغلق"
        },
        "delivery": false,
        "rating": null,
        "reviews": 0,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%82%D8%A8%D9%88%D8%B6+%D9%84%D9%84%D8%A3%D8%AC%D9%87%D8%B2%D8%A9+%D8%A7%D9%84%D9%83%D9%87%D8%B1%D8%A8%D8%A7%D8%A6%D9%8A%D8%A9+%D9%88%D8%A7%D9%84%D8%A7%D8%AF%D9%88%D8%A7%D8%AA+%D8%A7%D9%84%D9%85%D9%86%D8%B2%D9%84%D9%8A%D8%A9&query_place_id=ChIJKaVseQBL9hQRaM1BPpQBQ0s"
    },
    {
        "id": "ChIJTw3ZNgBL9hQRSrfnFPJLsac",
        "name": "مركز البسام الجديد",
        "cat": "garage",
        "area": "مدينة بسيون",
        "phone": "010 16618853",
        "tel": "201016618853",
        "wa": "201016618853",
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "مغلق",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": false,
        "rating": 4.5,
        "reviews": 23,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B1%D9%83%D8%B2+%D8%A7%D9%84%D8%A8%D8%B3%D8%A7%D9%85+%D8%A7%D9%84%D8%AC%D8%AF%D9%8A%D8%AF&query_place_id=ChIJTw3ZNgBL9hQRSrfnFPJLsac"
    },
    {
        "id": "ChIJEexIqk9L9hQRtPRKwCBQ6jY",
        "name": "مركز العالمي للصيانة وقطع الغيار",
        "cat": "garage",
        "area": "بجوار معرض الأصدقاء",
        "phone": "010 99531293",
        "tel": "201099531293",
        "wa": "201099531293",
        "hours": {
            "السبت": "٨:٠٠ص إلى ١٠:٠٠م",
            "الأحد": "مغلق",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "٨:٠٠ص إلى ١١:٣٠م",
            "الأربعاء": "٨:٠٠ص إلى ١١:٣٠م",
            "الخميس": "٨:٠٠ص إلى ١٠:٠٠م",
            "الجمعة": "٨:٠٠ص إلى ١٠:٣٠م"
        },
        "delivery": false,
        "rating": 5,
        "reviews": 11,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B1%D9%83%D8%B2+%D8%A7%D9%84%D8%B9%D8%A7%D9%84%D9%85%D9%8A+%D9%84%D9%84%D8%B5%D9%8A%D8%A7%D9%86%D9%87+%D8%AC%D9%85%D9%8A%D8%B9+%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%B1%D8%A7%D8%AA+%D9%88%D9%82%D8%B7%D8%B9+%D8%A7%D9%84%D8%BA%D9%8A%D8%A7%D8%B1&query_place_id=ChIJEexIqk9L9hQRtPRKwCBQ6jY"
    },
    {
        "id": "ChIJIfs9OwBL9hQR61dBQ5qJQ1w",
        "name": "مركز شوشة للصيانة وقطع غيار السيارات",
        "cat": "garage",
        "area": "مدينة بسيون",
        "phone": null,
        "tel": null,
        "wa": null,
        "hours": null,
        "delivery": false,
        "rating": 4.4,
        "reviews": 10,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B1%D9%83%D8%B2+%D8%B4%D9%88%D8%B4%D9%87+%D9%84%D9%84%D8%B5%D9%8A%D8%A7%D9%86%D9%87+%D9%88%D9%82%D8%B7%D8%B9+%D8%BA%D9%8A%D8%A7%D8%B1+%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%B1%D8%A7%D8%AA&query_place_id=ChIJIfs9OwBL9hQR61dBQ5qJQ1w"
    },
    {
        "id": "ChIJW-1fuyxL9hQRUfRc2MmWc-U",
        "name": "مركز صيانة سوزوكي إيهاب سنبل",
        "cat": "garage",
        "area": "مشال",
        "phone": "010 68939451",
        "tel": "201068939451",
        "wa": "201068939451",
        "hours": {
            "السبت": "٧:٢٣ إلى ١٠:٢٣م",
            "الأحد": "٧:٢٣ إلى ١٠:٢٣م",
            "الاثنين": "٧:٢٣ إلى ١٠:٢٣م",
            "الثلاثاء": "٧:٢٣ إلى ١٠:٢٣م",
            "الأربعاء": "٧:٢٣ إلى ١٠:٢٣م",
            "الخميس": "٧:٢٣ إلى ١٠:٢٣م",
            "الجمعة": "مغلق"
        },
        "delivery": false,
        "rating": 4.9,
        "reviews": 8,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B1%D9%83%D8%B2+%D8%B5%D9%8A%D8%A7%D9%86%D9%87+%D8%B3%D9%88%D8%B2%D9%88%D9%83%D9%89+%D8%A7%D9%8A%D9%87%D8%A7%D8%A8+%D8%B3%D9%86%D8%A8%D9%84&query_place_id=ChIJW-1fuyxL9hQRUfRc2MmWc-U"
    },
    {
        "id": "ChIJBQ389-5L9hQRS5Xzth05rpQ",
        "name": "مركز خدمة مستر كنترول",
        "cat": "garage",
        "area": "مدينة بسيون",
        "phone": "010 23222332",
        "tel": "201023222332",
        "wa": "201023222332",
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "نعمل على مدار 24 ساعة",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": false,
        "rating": 4.7,
        "reviews": 6,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B1%D9%83%D8%B2+%D8%AE%D8%AF%D9%85%D8%A9+%D9%85%D8%B3%D8%AA%D8%B1+%D9%83%D9%86%D8%AA%D8%B1%D9%88%D9%84+%D9%85%D8%B1%D9%83%D8%B2+%D8%AE%D8%AF%D9%85%D8%A9+%D9%85%D8%AA%D9%83%D8%A7%D9%85%D9%84&query_place_id=ChIJBQ389-5L9hQRS5Xzth05rpQ"
    },
    {
        "id": "ChIJJejurNlL9hQRuk9-yXu5LqE",
        "name": "مركز أولاد ابو إسماعيل لصيانة السيارات",
        "cat": "garage",
        "area": "مدينة بسيون",
        "phone": "010 04487554",
        "tel": "201004487554",
        "wa": "201004487554",
        "hours": {
            "السبت": "نعمل على مدار 24 ساعة",
            "الأحد": "مغلق",
            "الاثنين": "نعمل على مدار 24 ساعة",
            "الثلاثاء": "نعمل على مدار 24 ساعة",
            "الأربعاء": "نعمل على مدار 24 ساعة",
            "الخميس": "نعمل على مدار 24 ساعة",
            "الجمعة": "نعمل على مدار 24 ساعة"
        },
        "delivery": false,
        "rating": 5,
        "reviews": 5,
        "map": "https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B1%D9%83%D8%B2+%D8%A3%D9%88%D9%84%D8%A7%D8%AF+%D8%A7%D8%A8%D9%88+%D8%A5%D8%B3%D9%85%D8%A7%D8%B9%D9%8A%D9%84+%D9%84%D8%B5%D9%8A%D8%A7%D9%86%D8%A9+%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%B1%D8%A7%D8%AA+%D9%88%D9%82%D8%B7%D8%B9+%D8%BA%D9%8A%D8%A7%D8%B1%D9%87%D8%A7&query_place_id=ChIJJejurNlL9hQRuk9-yXu5LqE"
    }
];
