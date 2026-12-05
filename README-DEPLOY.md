# سوق بسيون — نسخة GitHub Pages (تطبيق بيتثبت)

المشروع ده نفس الدليل بنفس البيانات والتصميم، بس مبني كموقع ثابت عادي (مش جوه استضافة Instinct)،
عشان يقدر يقدّم manifest.webmanifest و sw.js بشكل صحيح، وساعتها المتصفح يسمح بالتثبيت والشغل أوفلاين.

## اللي جوه المشروع

- src/shops.ts — بيانات المحلات (٥٠ محل). أي تعديل في الأرقام أو المواعيد بيتم هنا وبس.
- src/drivers.ts — قسم التوك توك (فاضي دلوقتي، فيه تعليق بالشروط).
- src/App.tsx — الصفحات: الدليل، صفحة المحل، التوك توك، أضف محلك، لوحة الموديراتور، عن الدليل.
- src/instinct.tsx — راوتر صغير بديل لمكتبة الاستضافة، بيعتمد على الهاش (#/mod، #/shop/...).
- public/ — الأيقونات + manifest.webmanifest + sw.js.
- dist/ — الناتج الجاهز للنشر (مبني بالفعل).

## بناء جديد بعد أي تعديل

    npm install
    node build.mjs      # يطلع dist/ من جديد

## النشر — أسهل طريقة (من غير git)

1. اعمل ريبو جديد على GitHub باسم souq-basyoun، وخليه Public (GitHub Pages المجاني بيطلب كده).
2. افتح الريبو → Add file → Upload files.
3. اسحب محتويات مجلد dist (مش المجلد نفسه): index.html, app.js, app.css, manifest.webmanifest, sw.js, والأيقونات.
4. Commit.
5. Settings → Pages → Source: Deploy from a branch → Branch: main → Folder: / (root) → Save.
6. بعد دقيقة: https://<username>.github.io/souq-basyoun/

## النشر — طريقة تانية (GitHub Actions، بتعيد البناء لوحدها)

ارفع المشروع كله (من غير dist و node_modules) على فرع main. ملف .github/workflows/deploy.yml جاهز.
بعد أول push: Settings → Pages → Source: GitHub Actions.

## النشر — طريقة تالتة (git من الجهاز)

    git init -b main
    git add .
    git commit -m "سوق بسيون"
    git remote add origin https://github.com/<username>/souq-basyoun.git
    git push -u origin main

## بعد النشر — إزاي نتأكد إن التطبيق شغال

- افتح اللينك على أندرويد بـ Chrome: لازم يظهر «تثبيت التطبيق» أو Install app في القائمة.
- DevTools → Application → Manifest: لازم يقرا الاسم والأيقونات بدون أخطاء.
- Application → Service workers: لازم يبان sw.js بحالة activated.
- جرّب تقفل النت وتفتح اللينك تاني: الصفحة بتفتح من الكاش.

## ملاحظات

- المسارات كلها نسبية (./)، فالموقع بيشتغل تحت /souq-basyoun/ من غير أي تعديل.
- الراوتر بالهاش، فمفيش مشكلة 404 في اللينكات العميقة زي #/mod.
- الدومين الخاص اختياري: Settings → Pages → Custom domain، وبعدها إعداد DNS عند مزود الدومين.

## المدونة، لوحة الإدارة، والمسافات (Cloudflare Pages Functions + KV)

- الكود في functions/ (الـAPI) وsrc/ (الواجهة). المحتوى متخزن في KV باسم CONTENT.
- لازم: KV namespace مربوط بالمشروع باسم CONTENT، وسر (secret) اسمه ADMIN_PASSCODE.
- لوحة الإدارة: /#/admin (مش في أي قايمة). الباسورد بيتراجع على السيرفر، ومش موجود في ملفات الموقع.
- أول ما KV يكون فاضي، التطبيق بيعرض المقالات الجاهزة من src/content.json لحد أول تعديل.

### النشر

    npm ci && node build.mjs
    npx wrangler kv namespace create CONTENT          # خد الـid
    # ضيف الـbinding CONTENT على مشروع Pages (Settings > Bindings > KV) أو في wrangler.toml
    npx wrangler pages secret put ADMIN_PASSCODE --project-name souq-basyoun
    npx wrangler pages deploy dist --project-name souq-basyoun

(الأمر الأخير لازم يتشغل من مجلد المشروع عشان functions/ تترفع مع dist.)
