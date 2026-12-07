// Cold loads of the app's own pages (/shops, /bazaar, /blog, ...) serve the shell with that
// page's title, preview and starting route, so a shared link or a refresh lands where it should.
import { serveShell, ORIGIN } from './_shared/shell.js';

const PAGES = {
    '/bazaar': {
        title: 'بازار بسيون — رفوف أهل بسيون',
        description: 'رفوف أهل بسيون وقراها: شغل وصور وأسعار. افتح رفّك مجاناً، من غير حساب.',
    },
    '/shops': {
        title: 'محلات ومطاعم بسيون — سوق بسيون',
        description: 'دليل محلات ومطاعم بسيون: بقالة، خضار، صيدلية، مطاعم وأكتر. اطلب على واتساب.',
    },
    '/restaurants': {
        title: 'مطاعم بسيون — سوق بسيون',
        description: 'مطاعم بسيون اللي بتوصّل: اطلب على واتساب من غير تطبيق.',
    },
    '/tuk-tuk': {
        title: 'توك توك وتوصيل في بسيون — سوق بسيون',
        description: 'توك توك، عربية، نص نقل، جامبو وتروسيكل في بسيون وقراها.',
    },
    '/add': {
        title: 'أضف محلك — سوق بسيون',
        description: 'ضيف محلك على سوق بسيون مجاناً، ويظهر لكل أهل بسيون.',
        noindex: true,
    },
    '/about': {
        title: 'عن سوق بسيون',
        description: 'سوق بسيون دليل محلات ومطاعم بسيون، مجاني ومن غير حساب.',
    },
    '/blog': {
        title: 'مدونة سوق بسيون',
        description: 'أخبار السوق ونصايح وحكايات التجار.',
    },
    '/bazaar/join': {
        title: 'افتح رفّك في بازار بسيون',
        description: 'رفّ مجاني لكل أهل بسيون: شغلك وصورك وسعرك.',
        noindex: true,
    },
    '/prices': {
        title: 'أسعار النهاردة في بسيون — سوق بسيون',
        description: 'أسعار الخضار والفاكهة واللحوم النهاردة في بسيون، بيبعتها أصحاب المحلات بنفسهم.',
    },
    '/prices/add': {
        title: 'ابعت سعرك — سوق بسيون',
        description: 'صاحب محل؟ ابعت سعر النهاردة في نص دقيقة، من غير حساب.',
        noindex: true,
    },
    '/admin': {
        title: 'إدارة سوق بسيون',
        description: 'صفحة إدارة الدليل.',
        noindex: true,
    },
};

const clean = (pathname) => {
    const p = pathname.replace(/\/+$/, '');
    return p === '' ? '/' : p;
};

export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    const path = clean(url.pathname);

    // Files and assets go straight through; this function only owns the app's own page addresses.
    if (/\.[a-z0-9]+$/i.test(path) || path.startsWith('/api/') || path.startsWith('/shop/') || path.startsWith('/stats/')) {
        return context.env.ASSETS.fetch(context.request);
    }

    if (path === '/' || path === '/index.html') return context.env.ASSETS.fetch(context.request);

    const page = PAGES[path];
    if (page) {
        return serveShell(context.env, context.request, {
            title: page.title,
            description: page.description,
            path,
            image: ORIGIN + '/og/home.png',
            noindex: page.noindex,
            initialPath: path,
        });
    }

    // Deep links that the app renders itself: a blog post, a shelf, a vendor page.
    if (path.startsWith('/blog/') || path.startsWith('/bazaar/')) {
        return serveShell(context.env, context.request, {
            title: 'سوق بسيون',
            description: 'دليل محلات ومطاعم بسيون — اطلب وهنوصّلك.',
            path,
            image: ORIGIN + '/og/default.png',
            initialPath: path,
        });
    }

    return serveShell(context.env, context.request, {
        title: 'الصفحة مش موجودة — سوق بسيون',
        description: 'الصفحة دي مش موجودة في سوق بسيون.',
        path,
        image: ORIGIN + '/og/default.png',
        noindex: true,
        initialPath: '/',
        status: 404,
    });
}
