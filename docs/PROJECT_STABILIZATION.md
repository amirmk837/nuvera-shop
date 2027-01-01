# تثبیت مخزن و شاخه‌های Nuvera

**تاریخ ثبت:** ۱ ژانویه ۲۰۲۷  
**نسخه مرجع نیازمندی‌ها:** `NUVERA_MASTER_SPEC_2027-01-01`  
**هدف:** ایجاد نقطه یکپارچه توسعه و Staging بدون ادغام یا انتشار ناخواسته.

## نقطه پایه یکپارچه

- شاخه `develop` از آخرین شاخه فعلی فروشگاه یعنی `feature/storefront-cart` ساخته شد.
- Commit پایه: `7a17bf5e5b5aa5167356a36f09307226baa168f9`.
- این نقطه پایه شامل زنجیره فعلی احراز هویت، حساب مشتری، مدیریت کاتالوگ، فروشگاه عمومی و سبد خرید است.
- در زمان ایجاد این سند، هیچ PR ادغام نشده و هیچ استقرار Production انجام نشده است.
- `develop` شاخه یکپارچه توسعه و Staging است؛ به معنی تأیید نهایی قابلیت‌ها نیست.
- `main` فقط برای نسخه‌های عمومی که تمام Release Gateها را گذرانده‌اند نگه داشته می‌شود.

## وضعیت PRهای موجود در زمان تثبیت

| PR | موضوع | وضعیت | تصمیم |
|---|---|---|---|
| #1 | بازطراحی صفحه اصلی | Draft و باز | بررسی بصری و تعیین تکلیف؛ تغییرات آن در تاریخچه نقطه پایه یکپارچه موجود است |
| #3 | زیرساخت احراز هویت | باز | بازبینی زنجیره‌ای و تثبیت |
| #4 | پروفایل و آدرس مشتری | باز | اصلاح با تصمیم نهایی «یک آدرس پیش‌فرض» |
| #5 | مدیریت کاتالوگ | باز | تثبیت مدل محصول و موجودی |
| #6 | بهبود رابط احراز هویت | باز | بررسی بصری و حفظ محتوای کاربردی |
| #7 | فروشگاه عمومی و جزئیات محصول | باز | بررسی وضعیت ادغام و QA بصری |
| #8 | سبد خرید | باز | تکمیل الزام ورود و آزمون اتصال به حساب مشتری |

> وضعیت CI که در بررسی ۱ ژانویه ۲۰۲۷ مشاهده شد، برای commitهای انتهایی PRهای #3 تا #8 موفق بود. موفقیت CI به‌تنهایی تأیید بصری، آزمون End-to-End، امنیت یا آمادگی Production محسوب نمی‌شود. PR #7 در پاسخ GitHub دارای mergeable_state برابر unstable گزارش شده بود و باید پیش از هر ادغام دوباره بررسی شود.

## قواعد ادغام و توسعه

1. تمام قابلیت‌های جدید از `develop` یا شاخه feature منشعب‌شده از آن ساخته شوند.
2. PRها کوتاه و تا حد ممکن مستقل باشند؛ از زنجیره طولانی PRهای feature-on-feature پرهیز شود.
3. هیچ PR بدون CI موفق، بازبینی تغییرات، و آزمون متناسب با دامنه ادغام نشود.
4. ادغام به `main` و انتشار Production فقط پس از تأیید صریح مالک پروژه انجام شود.
5. تغییرات محلی کاربر باید پیش از هر دستور Git حفظ شوند؛ از reset/clean اجباری یا force-push استفاده نشود.
6. تغییرات دیتابیس فقط با migration افزایشی و بازبینی‌شده انجام شوند؛ `drizzle-kit push`، reset مخرب و حذف داده ممنوع است.
7. قابلیت‌ها با وضعیت‌های `NOT_STARTED`, `IN_PROGRESS`, `IMPLEMENTED_UNVERIFIED`, `VERIFIED` ردیابی شوند.

## موارد مسدودکننده پیش از شروع قابلیت جدید

### A. زنجیره Git و CI
- [ ] بررسی دوباره head/base و وضعیت mergeability همه PRهای موجود.
- [ ] تعیین تکلیف PR #1 و تأیید بصری صفحه اصلی در موبایل و دسکتاپ.
- [ ] تعیین مسیر ادغام PRهای #3 تا #8 بدون از دست‌رفتن تغییرات یا تاریخچه.
- [ ] اجرای CI روی `develop` و ثبت وضعیت نهایی.

### B. قواعد حساب و خرید
- [x] تطبیق ثبت‌نام با فیلدهای اجباری نام، نام خانوادگی، موبایل و ایمیل؛ اعتبارسنجی سمت سرور نیز پوشش داده شده است.
- [x] اختیاری‌بودن تأیید ایمیل طبق مشخصات نهایی.
- [x] SMS OTP تا اتصال provider واقعی غیرفعال نگه داشته شده است؛ فعال‌سازی OTP همچنان به اتصال provider و تست E2E نیاز دارد.
- [x] دفترچه آدرس به یک آدرس فعال/پیش‌فرض محدود شده و migration افزایشی داده‌های قبلی را حذف نمی‌کند.
- [ ] اجازه استفاده از سبد خرید مهمان فقط در صورت نیاز، اما الزام ورود قبل از checkout و ایجاد سفارش.
- [ ] همگام‌سازی سبد محلی با حساب پس از ورود و اعتبارسنجی قیمت/موجودی در سرور.

### C. کیفیت کد و تست
- [x] ESLint، TypeScript و Unit tests در CI اجرا و موفق شده‌اند.
- [ ] افزودن Prettier و اسکریپت‌های format/format:check.
- [x] افزودن و اجرای PostgreSQL Integration tests برای نقش‌های سیستمی، grant/revoke نقش سفارشی، محدودیت حذف نقش متصل، Audit Log و قید یک نشانی فعال.
- [ ] افزودن Browser E2E tests برای جریان‌های واقعی ثبت‌نام، پنل و سبد خرید.
- [ ] ثبت نسخه‌های Node و package manager و اطمینان از lockfile.
- [ ] بررسی دسترس‌پذیری، RTL، responsive و reduced-motion.
- [ ] افزودن تست‌های دیتابیس با PostgreSQL موقت در CI.
- [ ] تثبیت قواعد cache و عدم cache داده خصوصی/حساب مشتری.

## معیار خروج از مرحله تثبیت

مرحله تثبیت فقط زمانی VERIFIED است که:
- شاخه `develop` یکپارچه و build آن موفق باشد.
- تمام PRهای پایه تعیین تکلیف شده باشند و هیچ اختلاف پایه حل‌نشده‌ای باقی نماند.
- صفحه اصلی، auth، پروفایل، کاتالوگ، جزئیات محصول و سبد در مرورگر واقعی بررسی شده باشند.
- قوانین یک آدرس، no-guest-checkout، و مالکیت سبد در تست‌ها پوشش داده شده باشند.
- هیچ قابلیت جدید تجاری قبل از این نقطه وارد دامنه توسعه نشود.
- Release به Production همچنان نیازمند تأیید صریح جداگانه است.

## گام بعد

پس از تکمیل بررسی‌ها، نخستین دامنه توسعه جدید، تثبیت مدل محصول/دسته‌بندی/موجودی و هم‌راستاسازی آن با مشخصات مرجع خواهد بود.


## ممیزی کد روی نقطه پایه — ۱ ژانویه ۲۰۲۷

این بخش از بررسی مستقیم کد روی `develop` تهیه شده است؛ موارد زیر هنوز اصلاح نشده‌اند و نباید VERIFIED تلقی شوند.

| حوزه | وضعیت مشاهده‌شده | مغایرت/اقدام لازم |
|---|---|---|
| ثبت‌نام | فرم فقط نام کامل، ایمیل و رمز را می‌گیرد | تفکیک نام/نام خانوادگی و دریافت موبایل اجباری هنوز پیاده نشده است |
| تأیید ایمیل | `requireEmailVerification: true` و جریان ارسال/الزام تأیید فعال است | باید با تصمیم «تأیید ایمیل اختیاری» هم‌راستا شود |
| OTP موبایل | adapter پیامک عمداً خطا می‌دهد و UI فعال ندارد | درست است که OTP فعال نمایش داده نمی‌شود؛ تا اتصال provider همین‌طور بماند |
| آدرس مشتری | چند آدرس، انتخاب پیش‌فرض و حذف/ویرایش پشتیبانی می‌شود | به یک آدرس ذخیره‌شده محدود شود؛ پیش از constraint دیتابیس، داده‌های موجود بررسی شوند |
| نقش‌ها | permissionهای ثابت و hard-coded برای roleهای customer/support/manager/admin | نقش و مجوز سفارشی با جداول/داده و کنترل fail-closed لازم است |
| سبد خرید | localStorage و بازیابی در مرورگر؛ API عمومی فقط محصولات و قیمت/موجودی را می‌خواند | checkout هنوز وجود ندارد؛ ورود پیش از ثبت سفارش، ادغام سبد با حساب و اعتبارسنجی سرور باید اضافه شوند |
| محصول | یک SKU/قیمت و مشخصات JSON عمومی، برند، تصویر، دسته و stock | فیلدهای تخصصی پوست/مو، ترکیبات، حجم، نحوه مصرف، هشدار و داده‌های سازگار با نوع محصول باید طراحی شوند |
| SEO | metadata عمومی و metadata پویا برای محصول وجود دارد | sitemap، robots، canonical، JSON-LD و کنترل کامل SEO ادمین هنوز نیازمند پیاده‌سازی/تست است |
| قالب‌بندی کد | ESLint و TypeScript موجودند | Prettier در package scripts/dependencies ثبت نشده؛ `format` و `format:check` باید اضافه شوند |
| تست | CI شامل migration، schema check، lint، typecheck، unit tests و build است | Integration/E2E، دسترس‌پذیری، عملکرد و SEO باید تدریجی اضافه شوند |

### وضعیت تأییدها
- کد موجود برای auth/account/catalog/storefront/cart فعلاً `IMPLEMENTED_UNVERIFIED` است، نه `VERIFIED`.
- CI موفق روی commitهای PR #3 تا #8 فقط سلامت pipeline همان commitها را تأیید می‌کند؛ آزمون بصری و E2E کامل انجام نشده است.
- PR تجمیعی #9 برای `develop` به `main` Draft است؛ merge انجام نشده است.
- CI تجمیعی commit `72c825fccf52b52fc43687248fbf71c552c29ec4` هنگام ثبت این ممیزی در حال اجرا بود؛ نتیجه نهایی باید جداگانه ثبت شود.

## ترتیب اصلاح مسدودکننده‌های پایه
1. دریافت گزارش نهایی CI برای PR #9 و رفع شکست‌های احتمالی.
2. بازبینی یکپارچه auth، account، catalog، public storefront و cart در مرورگر.
3. اصلاح ثبت‌نام و اختیاری‌کردن تأیید ایمیل؛ OTP موبایل همچنان غیرفعال بماند.
4. تبدیل دفترچه آدرس چندگانه به یک آدرس پیش‌فرض با migration امن و حفظ داده.
5. تکمیل مدل نقش/مجوز سفارشی و audit trail پیش از گسترش بخش‌های مدیریتی.
6. تثبیت قرارداد سبد خرید و قاعده ورود اجباری پیش از checkout.
7. افزودن Prettier و کنترل قالب‌بندی به CI.
8. پس از عبور از موارد بالا، اعلام مرحله تثبیت به‌عنوان `VERIFIED` و شروع توسعه دامنه بعدی.

## به‌روزرسانی پیشرفت — ۱ ژانویه ۲۰۲۷

### مواردی که اکنون پیاده‌سازی شده‌اند
- ثبت‌نام ایمیلی اکنون نام، نام خانوادگی و شماره تماس را جداگانه می‌گیرد؛ اعتبارسنجی این فیلدها در سرور نیز انجام می‌شود.
- شماره تماس ثبت‌نام در `contact_phone` مستقل ذخیره می‌شود و به فیلد `phone_number` افزونه Better Auth که فقط برای شماره تأییدشده با OTP است، اشتباه گرفته نمی‌شود.
- شماره موبایل ایران به E.164 (`+98...`) نرمال می‌شود؛ شماره تماس تکراری در ثبت‌نام و ویرایش پروفایل بررسی می‌شود.
- تأیید ایمیل اختیاری شده است؛ خطای سرویس ایمیل نباید ایجاد حساب را مسدود کند. ارسال ایمیل تأیید همچنان best-effort است.
- پروفایل مشتری با نام، نام خانوادگی و شماره تماس هماهنگ شده است.
- آدرس مشتری به یک رکورد فعال/پیش‌فرض محدود شده است. migration `0004_customer_registration_single_address.sql` آدرس‌های تکراری قدیمی را حذف نمی‌کند؛ فقط مناسب‌ترین مورد را فعال و سایر موارد را غیرفعال/آرشیو می‌کند.
- ذخیره آدرس با قفل‌کردن رکورد کاربر در transaction و unique partial index محافظت می‌شود؛ حذف از رابط کاربری به آرشیو نرم تبدیل شده است.
- تست‌های واحد نرمال‌سازی شماره موبایل و اعتبارسنجی فیلدهای ثبت‌نام به CI اضافه شده‌اند.

### اعتبارسنجی
- GitHub Actions run `53058441727`: موفق؛ Drizzle snapshot drift check، اجرای migration روی PostgreSQL موقت، auth migration reconciliation، Better Auth schema validation، ESLint، TypeScript، unit tests و production build همگی سبز.
- نتیجه فوق فقط محیط موقت CI را تأیید می‌کند؛ هیچ migration روی دیتابیس محلی کاربر یا Production اجرا نشده است.
- PR تجمیعی #9 همچنان Draft و باز است؛ merge و deploy انجام نشده‌اند.

### وضعیت باقی‌مانده مرحله تثبیت
- [ ] بررسی بصری ورود/ثبت‌نام، پروفایل و فرم آدرس روی مرورگر واقعی در موبایل و دسکتاپ.
- [ ] تکمیل profile onboarding برای کاربران جدیدی که از Google OAuth وارد می‌شوند؛ تا آن زمان checkout آینده باید وجود نام، نام خانوادگی و contactPhone را سمت سرور الزام کند.
- [x] نقش‌های مدیریتی قابل تعریف و مجوزهای پایگاه‌داده‌ای با کنترل fail-closed پیاده‌سازی شده‌اند؛ مدیر اصلی همیشه تمام مجوزها را دارد.
- [x] Audit Log برای نقش‌ها، تغییر نقش حساب، ساخت/ویرایش محصول و ساخت دسته‌بندی ثبت می‌شود؛ اتصال به سفارش، پرداخت و تنظیمات پس از ایجاد آن ماژول‌ها باقی است.
- [ ] افزودن Prettier و کنترل format:check در CI؛ autopep8 فقط در صورت وجود فایل Python استفاده شود.
- [x] تست‌های integration PostgreSQL برای grant/revoke نقش، Audit Log، FK نقش متصل و unique active address در CI اجرا و موفق شده‌اند.
- [ ] تست‌های browser E2E برای signup، single-address و authorization در مرورگر واقعی.
- [ ] پس از تأیید بصری و موارد فوق، مرحله تثبیت به VERIFIED تبدیل شود.

## پیاده‌سازی نقش‌های سفارشی و Audit Log — ۱ ژانویه ۲۰۲۷

### وضعیت پیاده‌سازی
- migration افزایشی `0005_admin_roles_and_audit_log.sql` سه بخش `admin_role`، `admin_role_permission` و `admin_audit_log` را اضافه کرده و `user.admin_role_id` را به مدل کاربر افزوده است.
- نقش‌های سیستمی پشتیبانی و مدیر اجرایی با مجموعه مجوزهای قبلی seed می‌شوند؛ کاربران موجود با نقش `support` یا `manager` به نقش سیستمی متناظر متصل می‌شوند.
- مجوزهای کاربر پشتیبانی/مدیر اجرایی در هر درخواست از پایگاه‌داده خوانده می‌شوند. نبود نقش فعال یا نبود grant باعث رد دسترسی می‌شود.
- نقش `admin` در سمت سرور bypass کامل دارد و از رابط مدیریت نقش قابل تنزل یا تغییر نیست.
- پنل مدیر اصلی امکان ایجاد، ویرایش، فعال/غیرفعال‌سازی و حذف نقش سفارشی، انتخاب مجوزها و انتساب نقش به حساب‌ها را فراهم می‌کند.
- رویدادهای تغییر نقش، انتساب نقش به حساب، ایجاد/ویرایش محصول و ایجاد دسته‌بندی در همان transaction عملیات ثبت می‌شوند.
- محتوای audit شامل فیلدهای امن دامنه است و رمز عبور، توکن، session و اسرار احراز هویت ثبت نمی‌شوند.

### اعتبارسنجی CI
- GitHub Actions run `53059879221` روی commit `12232107d56166282cd3c157ed9487aa151ae2a1` موفق شد.
- Drizzle snapshot drift check، اجرای migration شماره ۵ روی PostgreSQL موقت، Better Auth schema validation، ESLint، TypeScript، Unit tests و Production build همگی موفق بودند.
- اجرای اولیه `53059741046` به‌دلیل نوع nullable نقش در session در typecheck شکست خورد؛ امضای توابع authorization اصلاح و اجرای بعدی کامل سبز شد.
- migration فقط در دیتابیس موقت CI اجرا شده است؛ هیچ دیتابیس محلی، Staging یا Production تغییر نکرده است.

### موارد باقی‌مانده
- بررسی بصری نقش‌ها/دسترسی‌ها و گزارش رویدادها در مرورگر واقعی، دسکتاپ و موبایل.
- [x] PostgreSQL integration tests برای grant/revoke نقش، Audit Log، FK نقش متصل و unique active address در CI موفق شدند.
- [ ] Browser E2E برای ثبت‌نام، آدرس، انتساب نقش، رد دسترسی و تغییر مجوز در زمان session فعال.
- اتصال Audit Log به سفارش، پرداخت و تنظیمات بعد از تکمیل آن ماژول‌ها.
- Prettier و کنترل format در CI.
- تکمیل profile onboarding برای کاربران Google OAuth که contactPhone ندارند.
- تثبیت سبد خرید متصل به حساب و الزام ورود قبل از checkout.


## آزمون‌های یکپارچه و اصلاح کنترل دسترسی پنل — ۱ ژانویه ۲۰۲۷

### Integration tests
- فایل `tests/admin-roles.integration.test.ts` به‌عنوان آزمون PostgreSQL مستقل اضافه شد.
- تست‌ها مجموعه مجوزهای seed شده برای support/manager را با دسترسی‌های قبلی تطبیق می‌دهند.
- grant و revoke مجوز با وضعیت فعال/غیرفعال نقش، محدودیت حذف نقش متصل به کاربر و ثبت Audit Log در transaction بررسی می‌شوند.
- قید دیتابیس برای یک نشانی فعال آزمایش می‌شود؛ درج آدرس دوم باید با کد یکتایی PostgreSQL شکست بخورد و پس از archive شدن آدرس قبلی، ثبت آدرس جدید مجاز باشد.
- اسکریپت `npm run test:integration` و گام مجزا در GitHub Actions پس از اجرای migrationها اضافه شده‌اند.
- همه سناریوها با transaction rollback اجرا می‌شوند تا داده تستی در PostgreSQL موقت باقی نماند.

### اصلاح authorization در رابط مدیریت
- صفحه دسته‌بندی به‌جای `products.read` اکنون `categories.manage` را الزام می‌کند تا با مجوز مسیر و navigation هماهنگ باشد.
- داشبورد لینک ایجاد محصول را فقط با `products.create` نشان می‌دهد.
- لینک و کارت دسته‌بندی فقط با `categories.manage` نمایش داده می‌شود.
- صفحه و server action همچنان در سمت سرور مجوز مستقل را بررسی می‌کنند؛ مخفی‌سازی کنترل رابط کاربری جایگزین authorization نیست.

### CI نهایی
- GitHub Actions run `53060806673` روی commit `a95053146c26f55b3d40f222b26d86582a93f38c` موفق شد.
- Drizzle drift check، اجرای migrationها، reconciliation، Better Auth schema validation، ESLint، TypeScript، Unit tests، PostgreSQL integration tests و Production build همگی موفق بودند.
- این اجرا فقط از PostgreSQL موقت CI استفاده کرد؛ هیچ migration روی دیتابیس محلی، Staging یا Production اجرا نشده است.

### موارد باقی‌مانده
- Browser E2E و بازبینی بصری در مرورگر واقعی دسکتاپ و موبایل.
- Prettier و format:check.
- onboarding تکمیلی Google OAuth، اتصال سبد به حساب و الزام ورود پیش از checkout.
- تکمیل Audit Log برای سفارش/پرداخت/تنظیمات پس از پیاده‌سازی آن دامنه‌ها.


## تأیید HTTP smoke در سرور Production CI — ۱ ژانویه ۲۰۲۷

- GitHub Actions run `53061456581` روی commit `5008445d4d78a0bc0d759e08ff8b85c724ffdccf` با نتیجه `success` تکمیل شد.
- Drizzle snapshot check، اجرای migrationها و reconciliation، Better Auth schema validation، ESLint، TypeScript، unit tests، PostgreSQL integration tests و Production build همگی موفق شدند.
- سرور Production ساخته‌شده با `next start` در CI بالا آمد.
- HTTP smoke مسیرهای عمومی `/`, `/login`, `/register`, `/shop` و `/cart` را با HTTP 200 تأیید کرد.
- درخواست ناشناس برای `/account`, `/account/profile`, `/account/addresses`, `/admin`, `/admin/products`, `/admin/categories`, `/admin/roles` و `/admin/audit` به `/login` منتقل شد؛ هم redirect استاندارد و هم Next.js streaming redirect بررسی شدند.
- شکست اجرای پیشین smoke فقط ناشی از assertion نامناسب برای کوتیشن مقصد meta refresh بود؛ assertion اصلاح شد و اجرای فعلی کامل سبز است.
- تمام migrationها فقط روی PostgreSQL موقت CI اجرا شدند؛ هیچ تغییر دیتابیس محلی، Staging یا Production انجام نشد.

### موارد باقی‌مانده پیش از VERIFIED
- بازبینی بصری واقعی صفحات دسکتاپ و موبایل و Browser E2E.
- Prettier و کنترل format:check.
- تکمیل onboarding کاربران Google OAuth، اتصال سبد به حساب و الزام ورود قبل از checkout.
- تکمیل Audit Log برای سفارش، پرداخت و تنظیمات پس از پیاده‌سازی این ماژول‌ها.


## تأیید Browser E2E و یکپارچگی پایه — ۱ ژانویه ۲۰۲۷

### اجرای نهایی CI
- GitHub Actions run `53065268094` روی commit `c8bdfc7ab51192e250000d43623f161d067415d1` با نتیجه `success` تکمیل شد.
- تمام ۱۷ مرحله پیش از Browser E2E موفق بودند: Drizzle schema/migration snapshot drift، migration روی PostgreSQL موقت، auth migration reconciliation، Better Auth DB schema validation، ESLint، TypeScript، Unit tests، PostgreSQL integration tests، Production build، راه‌اندازی سرور Next.js و HTTP route smoke tests.
- Browser E2E نیز کامل موفق شد: **۶ تست از ۶ تست**؛ سه جریان روی Desktop Chromium و همان سه جریان روی Mobile Chromium.
- جریان حساب مشتری در هر دو اندازه صفحه، ثبت‌نام واقعی با ایمیل، ورود به حساب، ویرایش پروفایل، ثبت یک نشانی، reload صفحه و بازیابی همان نشانی را تأیید کرد.
- تست‌های مکمل، جابه‌جایی حالت ورود/ثبت‌نام بدون overflow افقی و هدایت سبد خالی به فروشگاه را بررسی کردند.
- URL اجرای موفق: https://github.com/amirmk837/nuvera-shop/actions/runs/53065268094

### علت شکست‌های E2E قبلی و اصلاح
- در اجرای قبلی، درخواست ثبت‌نام به سرور می‌رسید و ایجاد حساب انجام می‌شد؛ شکست از locatorهای مبهم Playwright بود که در DOM چند عنصر با نام یکسان پیدا می‌کردند.
- retry همان سناریو باعث برخورد با محدودیت نرخ درخواست ثبت‌نام شد. تست ایجاد حساب اکنون retry خودکار ندارد تا درخواست تکراری ایجاد نکند و خطای اصلی را پنهان نکند.
- فرم‌های پروفایل و نشانی در تست با selectorهای scoped و کنترل‌های قابل‌مشاهده هدف‌گیری می‌شوند.
- محدودیت امنیتی ثبت‌نام در Better Auth تغییر نکرده است.
- تنظیمات CI و Playwright نیز یک مبدأ یکسان `127.0.0.1:3000` برای مرورگر، `NEXT_PUBLIC_APP_URL` و Better Auth enforce می‌کنند.

### محدوده اثبات‌شده و محدودیت‌ها
- این CI اثبات عملکرد جریان مشتری فوق در محیط موقت CI است؛ به‌تنهایی معادل بازبینی بصری دستی یا تأیید کامل تجربه کاربری نیست.
- پنل مدیر، نقش‌های سفارشی، کنترل‌های RBAC در مرورگر، مدیریت سفارش، پرداخت، checkout و انبار هنوز Browser E2E اختصاصی ندارند.
- اجرای migrationها فقط در PostgreSQL موقت CI انجام شده است؛ هیچ دیتابیس محلی، Staging یا Production تغییر نکرده است.
- `main` دست‌نخورده است و هیچ Merge یا Production deploy انجام نشده است.

### وضعیت Release Gate پس از این اجرا
- [x] CI پایه شامل schema، migration، auth schema، lint، typecheck، unit، PostgreSQL integration و build.
- [x] HTTP smoke برای مسیرهای عمومی و redirect مسیرهای خصوصی.
- [x] Browser E2E برای ثبت‌نام، پروفایل، یک نشانی و بازیابی نشانی در Desktop Chromium و Mobile Chromium.
- [ ] QA بصری دستی صفحات اصلی، فروشگاه، محصول، احراز هویت، پروفایل و پنل مدیریت در موبایل و دسکتاپ و هر دو تم.
- [ ] تست مرورگری اختصاصی پنل مدیر اصلی، نقش‌های سفارشی، نمایش/رد مجوزها و Audit Log.
- [ ] تکمیل onboarding برای Google OAuth بدون `contactPhone` و الزام تکمیل پروفایل پیش از خرید.
- [ ] اتصال سبد خرید به حساب و الزام ورود پیش از checkout.
- [ ] ساخت checkout یک‌صفحه‌ای، سفارش pending، snapshot آدرس/قیمت/تخفیف و رزرو موجودی با جلوگیری از oversell.
- [ ] پیاده‌سازی Zarinpal verify سمت سرور، کارت‌به‌کارت با بررسی دستی رسید، ارسال/رهگیری و بازپرداخت.
- [ ] افزودن Prettier و کنترل `format:check`.
- [ ] توسعه Audit Log برای سفارش، پرداخت، انبار و تنظیمات پس از پیاده‌سازی این دامنه‌ها.
- [ ] تکمیل ۳۵ قابلیت مرجع، تست امنیت/عملکرد/دسترس‌پذیری، QA Staging، backup/restore و Release Gate پیش از انتشار عمومی.

> نتیجه این بخش جایگزین snapshotهای قدیمی‌تر این سند برای وضعیت Browser E2E است. مواردی که در اینجا تیک نخورده‌اند همچنان انجام‌نشده یا تأییدنشده‌اند.


## تأیید Browser E2E پنل مدیریت و شواهد بصری — ۱ ژانویه ۲۰۲۷

### اجرای تأییدشده روی Commit `a0a8d2624de60ae3429ad68c941d54c21005ba65`
- GitHub Actions رویداد `push` شماره `53069585053` و رویداد `pull_request` شماره `53069592284` هر دو با نتیجه `success` پایان یافتند.
- همه گیت‌ها موفق شدند: Drizzle snapshot/drift، migration روی PostgreSQL موقت، auth reconciliation، Better Auth schema validation، ESLint، TypeScript، Unit tests، PostgreSQL integration tests، Production build، HTTP smoke و Browser E2E.
- Browser E2E: **۹ تست موفق و ۱ تست عمداً Skip شده**. سناریوی تعاملی Bootstrap مدیر فقط روی Desktop Chromium اجرا می‌شود تا حساب آزمایشی تکراری ساخته نشود؛ نمای موبایل مدیریت نقش‌ها جداگانه از نظر تصویر و overflow بررسی می‌شود.
- جریان مدیر: ثبت‌نام حساب آزمایشی از UI، رد دسترسی مشتری به `/admin`، Bootstrap مدیر با اسکریپت محافظت‌شده `scripts/bootstrap-admin.ts` در PostgreSQL موقت، ورود مجدد با نشست تازه، ایجاد نقش سفارشی با مجوز `support.reply`، جلوگیری از تنزل مدیر اصلی و مشاهده رویداد ایجاد نقش در Audit Log.
- آزمون بصری عمومی صفحه اصلی، ورود، فروشگاه و سبد خرید را در Desktop و Mobile Chromium و هر دو تم روشن/تاریک تصویربرداری می‌کند؛ قبل از screenshot منتظر محتوای واقعی صفحه می‌ماند و نبود overflow افقی را کنترل می‌کند.
- جریان مشتری در Desktop و Mobile Chromium ثبت‌نام، ورود، ویرایش پروفایل، ذخیره یک نشانی و بازیابی آن پس از reload را بررسی می‌کند.
- برای پروفایل و نشانی مشتری، screenshot مجزا در هر دو تم روشن و تاریک در Desktop و Mobile ذخیره می‌شود؛ هر دو صفحه همچنین assertion مستقل برای نبود اسکرول افقی دارند.
- صفحه نقش‌های مدیریت در عرض ۳۹۰ پیکسل نیز باز می‌شود؛ نبود overflow افقی بررسی و تصاویر Light/Dark ثبت می‌شوند.
- Artifact نهایی تصاویر و گزارش‌ها: [nuvera-browser-qa-53069592284](https://github.com/amirmk837/nuvera-shop/actions/runs/53069592284)؛ شناسه Artifact برابر `18372139461` و مهلت نگهداری آن ۸ ژانویه ۲۰۲۷ است.

### مرز اثبات و موارد باقی‌مانده
- این نتایج اثبات خودکار جریان‌های فوق در CI و PostgreSQL موقت هستند و جایگزین QA دستی روی دستگاه‌ها و مرورگرهای واقعی کاربران نیستند.
- QA تصویری خودکار فعلی صفحه محصول و تمام مسیرهای پنل مدیریت را پوشش نمی‌دهد؛ جریان تعاملی مدیریت نقش فقط در Desktop Chromium اجرا می‌شود.
- [x] Browser E2E مشتری: ثبت‌نام، پروفایل، ثبت و بازیابی یک نشانی در Desktop و Mobile Chromium.
- [x] QA تصویری پروفایل و نشانی مشتری در دو اندازه صفحه و دو تم، همراه با کنترل overflow.
- [x] Browser E2E مدیر: منع دسترسی مشتری، Bootstrap محافظت‌شده مدیر اصلی، ساخت نقش سفارشی، جلوگیری از تنزل مدیر اصلی و مشاهده رویداد Audit.
- [x] QA تصویری صفحه اصلی، ورود، فروشگاه و سبد خرید در دو اندازه صفحه و دو تم.
- [ ] QA بصری دستی صفحه محصول و تمام صفحات مدیریت روی دستگاه واقعی.
- [ ] E2E کامل RBAC برای حساب‌های support/manager، تغییر مجوز در نشست فعال و رد دسترسی پس از revoke.
- [ ] تکمیل onboarding برای Google OAuth بدون `contactPhone` و الزام تکمیل پروفایل پیش از خرید.
- [ ] اتصال سبد مهمان به حساب و الزام ورود قبل از checkout.
- [ ] افزودن Prettier و کنترل `format:check`.
- [ ] checkout، سفارش pending، snapshot قیمت/نشانی، رزرو موجودی و جلوگیری از oversell.
- [ ] Zarinpal verify سمت سرور، کارت‌به‌کارت با بررسی دستی رسید، ارسال/رهگیری و بازپرداخت.
- [ ] تکمیل Audit Log برای سفارش، پرداخت، انبار و تنظیمات پس از پیاده‌سازی آن دامنه‌ها.
- [ ] تکمیل تست امنیت، عملکرد و دسترس‌پذیری، QA Staging، backup/restore و Release Gate پیش از انتشار عمومی.

> این بخش آخرین وضعیت خودکار QA را ثبت می‌کند. مرحله تثبیت هنوز `VERIFIED` نیست و هیچ Merge یا Production deploy انجام نشده است.


## سبد پایدار مشتری و ادغام سبد مهمان — ۱ ژانویه ۲۰۲۷

### پیاده‌سازی
- migration افزایشی `0006_customer_cart.sql` دو جدول `customer_cart_item` و `customer_cart_merge` را اضافه کرد؛ هیچ جدول یا داده موجودی حذف یا بازنویسی نشد.
- سبد حساب در PostgreSQL ذخیره می‌شود و به `user.id` متصل است؛ سطرهای سبد با حذف حساب یا محصول پاک می‌شوند.
- APIهای `GET/PUT /api/cart` فقط برای نشست معتبر با نقش `customer` فعال‌اند و هیچ‌وقت userId را از ورودی مرورگر نمی‌پذیرند.
- `POST /api/cart/merge` سبد مهمان را با کلید UUID یکتا و محدود به همان حساب ادغام می‌کند؛ اجرای مجدد همان کلید quantity را دوباره جمع نمی‌زند.
- ادغام فقط محصولات منتشرشده با دسته‌بندی فعال را قبول می‌کند؛ تعداد هر محصول در سبد حداکثر ۹۹ و تعداد خطوط حداکثر ۱۰۰ است.
- provider مرورگر از قالب جدید localStorage استفاده می‌کند، سبد قدیمی `nuvera-cart-v1` را می‌خواند و بعد از ورود مشتری آن را به حساب منتقل می‌کند.
- تغییر تعداد/حذف/خالی‌کردن سبد حساب از API ذخیره می‌شود؛ پس از reload یا ورود از دستگاه دیگر، سبد از پایگاه داده بازیابی می‌شود.
- هنگام خروج یا تعویض حساب، snapshot حساب قبلی از مرورگر پاک می‌شود تا سبد یک مشتری به حساب مشتری دیگر نشت نکند.
- در خطای همگام‌سازی، خطا در صفحه سبد نمایش داده می‌شود و retry در اختیار مشتری است؛ تا وقتی checkout ساخته نشده، این مسیر هیچ سفارش یا پرداختی ایجاد نمی‌کند.

### اعتبارسنجی
- GitHub Actions `push` run [53124565276](https://github.com/amirmk837/nuvera-shop/actions/runs/53124565276) روی Commit `9b35740cf2882463c091cdaa746d9fc68a5acd6e`: موفق.
- GitHub Actions `pull_request` run [53124569220](https://github.com/amirmk837/nuvera-shop/actions/runs/53124569220) روی همان Commit: موفق.
- هر دو اجرا Drizzle snapshot drift، migration 0006 روی PostgreSQL موقت، Better Auth schema، lint، typecheck، unit، PostgreSQL integration، production build، HTTP smoke و Playwright E2E را با موفقیت گذراندند.
- تست PostgreSQL جدید جداسازی سبد دو مشتری، جمع‌کردن تعداد با سقف ۹۹، idempotency کلید ادغام، محدودبودن کلید به حساب و cascade حذف محصول را بررسی می‌کند.
- Playwright: **۹ تست موفق و ۱ تست عمداً Skip شده**. جریان مشتری در Desktop و Mobile Chromium، سبد مهمان را پیش از ثبت‌نام seed می‌کند، پس از ثبت‌نام انتقال به حساب را بررسی می‌کند، یک درخواست ادغام را دوباره با همان کلید اجرا می‌کند و ثابت می‌کند تعداد دوباره زیاد نمی‌شود؛ سپس مقدار ذخیره‌شده را پس از reload، تغییر تعداد و reload دوم تأیید می‌کند.
- Artifact شواهد: [nuvera-browser-qa-53124565276](https://github.com/amirmk837/nuvera-shop/actions/runs/53124565276)، مهلت نگهداری ۷ روز.
- همه migrationها فقط روی PostgreSQL موقت GitHub Actions اجرا شدند؛ هیچ دیتابیس محلی، Staging یا Production تغییر نکرده است.

### موارد باقی‌مانده پیش از checkout و خرید واقعی
- [x] نگهداری سبد مشتری سمت سرور و اتصال آن به حساب.
- [x] ادغام سبد مهمان با کنترل idempotency و آزمون Desktop/Mobile.
- [ ] تکمیل onboarding برای حساب‌های Google OAuth فاقد `contactPhone` و الزام تکمیل اطلاعات لازم در سمت سرور پیش از خرید.
- [ ] طراحی checkout و اعتبارسنجی نهایی آدرس، قیمت، تخفیف و موجودی فقط از سرور.
- [ ] ساخت سفارش pending با snapshot غیرقابل‌تغییر قیمت/محصول/نشانی.
- [ ] رزرو موجودی اتمیک، انقضای رزرو و آزادسازی خودکار سفارش پرداخت‌نشده؛ جلوگیری از oversell.
- [ ] درگاه Zarinpal با verify سمت سرور و مسیر کارت‌به‌کارت با رسید و تأیید مدیریتی.
- [ ] ارسال، رهگیری و بازپرداخت و اتصال این رویدادها به Audit Log.
- [ ] E2E کامل checkout، رقابت هم‌زمان برای موجودی، پرداخت ناموفق/موفق و بازپرداخت.

> در این مرحله فقط سبد مهمان و سبد حساب پیاده‌سازی شده‌اند؛ صفحه checkout، ثبت سفارش، رزرو موجودی و پرداخت واقعی هنوز وجود ندارند. مرحله تثبیت کل فروشگاه هنوز `VERIFIED` نیست.


## ثبت سفارش Pending و رزرو موجودی — ۱ ژانویه ۲۰۲۷

### پیاده‌سازی و migration افزایشی
- migration افزایشی `0008_order_creation_and_reservations.sql` دو جدول `customer_order` و `customer_order_item` را اضافه می‌کند؛ هیچ جدول یا داده موجودی حذف یا بازنویسی نمی‌شود.
- سفارش، اطلاعات خریدار، نشانی ارسال، SKU/عنوان/برند/تصویر محصول، تعداد، قیمت واحد، جمع خطوط، هزینه ارسال و مبلغ نهایی را به‌صورت snapshot ذخیره می‌کند؛ تغییر یا حذف بعدی پروفایل، نشانی یا محصول، تاریخچه سفارش را از بین نمی‌برد.
- وضعیت اولیه سفارش `PENDING_PAYMENT` و پرداخت `UNPAID` است. مبلغ‌ها در ستون‌های bigint و تومان ذخیره می‌شوند؛ قیدهای PostgreSQL عدم منفی بودن مبالغ و تطبیق جمع سفارش را enforce می‌کنند.
- `POST /api/checkout/orders` فقط نشست مشتری را می‌پذیرد، کلید UUID از هدر `Idempotency-Key` می‌خواهد، پاسخ private/no-store دارد و با کلید تکراری همان سفارش قبلی را بازمی‌گرداند.
- ایجاد سفارش پشت feature flag `CHECKOUT_ORDER_CREATION_ENABLED` است. در Production اگر این متغیر تنظیم نشده باشد، endpoint با `503 CHECKOUT_NOT_READY` بسته می‌ماند؛ در CI موقت فقط برای آزمودن transaction، به‌صورت صریح روشن می‌شود.
- ایجاد سفارش در یک PostgreSQL transaction انجام می‌شود: قفل ردیف حساب، قفل سبد و نشانی، قفل مرتب‌شده محصولات، بررسی منتشر بودن محصول و فعال بودن دسته، کنترل موجودی، ساخت snapshot، کسر شرطی موجودی و پاک‌کردن سبد. هر شکست پیش از commit کل transaction را rollback می‌کند.
- APIهای PUT سبد و merge مهمان نیز ردیف حساب را قفل می‌کنند تا تغییر هم‌زمان سبد نتواند پس از snapshot سفارش به‌صورت خاموش حذف شود.
- رزرو موجودی برای ۱۵ دقیقه نگه داشته می‌شود. سفارش‌های پرداخت‌نشدهٔ منقضی‌شده با `expirePendingOrderReservations` به `EXPIRED` می‌روند و موجودی دقیقاً یک‌بار برگردانده می‌شود؛ این پاک‌سازی پیش از quote و پیش از ساخت سفارش اجرا می‌شود.
- مسیر زمان‌بندی‌شده `POST /api/internal/checkout/expire` با `CRON_SECRET` و مقایسه ثابت‌زمان محافظت شده است؛ هنوز زمان‌بند Production برای فراخوانی دوره‌ای آن پیکربندی نشده است.
- پاسخ سفارش صریحاً `payment.status = NOT_CONFIGURED` را اعلام می‌کند. هیچ درگاه، پرداخت موفق یا ثبت سفارش قابل‌فروش در Production فعال نشده است.

### آزمون و اثبات
- GitHub Actions `push` run [53132404117](https://github.com/amirmk837/nuvera-shop/actions/runs/53132404117) روی Commit `5b79a65229b0f9247f300d74efb1b11f227e337c`: موفق.
- GitHub Actions `pull_request` run [53132410391](https://github.com/amirmk837/nuvera-shop/actions/runs/53132410391) روی همان Commit: موفق.
- Drizzle snapshot/drift و migration `0008` روی PostgreSQL موقت، auth reconciliation، Better Auth schema، ESLint، TypeScript، Unit tests، PostgreSQL integration tests، Production build و HTTP smoke همگی سبز شدند.
- PostgreSQL integration برای snapshot سفارش بررسی می‌کند که حذف محصول و نشانی منبع، اطلاعات ذخیره‌شده سفارش/ردیف سفارش را پاک نکند؛ کل سناریو در transaction rollback می‌شود و داده‌ای باقی نمی‌گذارد.
- Playwright: **۱۱ تست موفق و ۱ تست عمداً Skip شده** در Desktop و Mobile Chromium. جریان واقعی مشتری در CI ثبت سفارش Pending، snapshot خریدار/نشانی/قیمت، کاهش موجودی، retry همان idempotency key بدون رزرو دوباره، انقضای رزرو از endpoint محافظت‌شده، بازگشت موجودی و replay پس از expiry را بررسی می‌کند.
- آزمون checkout مهمان را به ورود هدایت می‌کند؛ هیچ سفارش ناشناس ایجاد نمی‌شود.
- feature flag و `CRON_SECRET` فقط در محیط disposable GitHub Actions تنظیم شده‌اند؛ هیچ secret پرداخت واقعی در CI یا Production قرار نگرفته است.
- Artifact تصاویر و گزارش‌های مرورگر: [nuvera-browser-qa-53132410391](https://github.com/amirmk837/nuvera-shop/actions/runs/53132410391)، شناسه Artifact برابر `18398947957` و مهلت نگهداری آن ۸ ژانویه ۲۰۲۷ است.

### موارد باقی‌مانده پیش از خرید واقعی
- [x] migration افزایشی سفارش و ردیف‌های snapshot.
- [x] ثبت سفارش Pending با UUID idempotency و پاسخ امن.
- [x] رزرو اتمیک موجودی و آزادسازی دقیقاً یک‌باره پس از ۱۵ دقیقه.
- [x] قفل مشترک سبد/حساب برای جلوگیری از race در زمان checkout.
- [x] تست مرورگری ثبت سفارش، retry، expiry و بازگشت موجودی در Desktop/Mobile CI.
- [ ] onboarding کامل Google OAuth برای حساب فاقد `contactPhone` و الزام تکمیل اطلاعات پیش از خرید.
- [ ] رابط مدیریت سفارش، مشاهده snapshot، تاریخچه وضعیت و رویدادهای Audit.
- [ ] Zarinpal request/redirect و verify سمت سرور، شامل کنترل مبلغ/authority و idempotency callback.
- [ ] کارت‌به‌کارت با مشخصات حساب مدیریت‌شده، بارگذاری امن رسید و تأیید/رد مدیریتی.
- [ ] تعیین تکلیف پرداخت موفق پس از انقضای رزرو؛ جلوگیری از fulfillment بدون موجودی و فرآیند استرداد/رسیدگی.
- [ ] ارسال/رهگیری، لغو، بازپرداخت و تکمیل Audit Log سفارش/پرداخت/انبار.
- [ ] پیکربندی واقعی CRON برای انقضای رزروها و مانیتورینگ شکست job.
- [ ] فعال‌سازی feature flag فقط پس از تکمیل درگاه و verify سمت سرور در Staging.
- [ ] تست رقابت هم‌زمان چند خریدار برای موجودی یک محصول، امنیت، عملکرد، دسترس‌پذیری و backup/restore.
- [ ] Prettier و `format:check` و باقی Release Gateهای ۳۵ قابلیت مرجع.

> این مرحله فقط مسیر داده‌ای Pending و رزرو موجودی را در محیط آزمایشی CI ثابت می‌کند. پرداخت واقعی، تسویه، ارسال و فروش Production هنوز آماده نیستند. `CHECKOUT_ORDER_CREATION_ENABLED` در محیط واقعی خاموش باقی می‌ماند تا روش پرداخت و verify کامل شود.


## لایهٔ پرداخت زرین‌پال و محافظت از callback — ۱ ژانویه ۲۰۲۷

### آنچه در مخزن پیاده‌سازی شده است
- migration افزایشی `0009_zarinpal_payment_attempts.sql` جدول `customer_payment` را اضافه می‌کند؛ سفارش و تلاش پرداخت دو lifecycle مستقل دارند.
- هر تلاش پرداخت شناسهٔ idempotency مختص سفارش، مبلغ snapshot شده به تومان و ریال، محیط `SANDBOX/PRODUCTION`، authority، شناسهٔ پیگیری درگاه، کد/پیام پاسخ و زمان درخواست/verify دارد.
- قیدهای PostgreSQL مبلغ مثبت، نسبت ریال به تومان (×۱۰)، provider مجاز، محیط و status معتبر را enforce می‌کنند؛ authority و idempotency نیز unique هستند.
- اعتبارنامهٔ Sandbox و Production جدا هستند: `ZARINPAL_SANDBOX_MERCHANT_ID` و `ZARINPAL_MERCHANT_ID`. هیچ merchant ID واقعی در مخزن ثبت نشده است.
- `src/features/payments/zarinpal-client.ts` adapter سمت سرور برای API v4 request/verify دارد؛ amount از snapshot سفارش محاسبه می‌شود و authority/ref_id از پاسخ سرور زرین‌پال خوانده می‌شوند.
- endpoint `POST /api/checkout/orders/[orderId]/payment` فقط برای مشتری مالک سفارش، با session معتبر و UUID در `Idempotency-Key` اجازهٔ شروع پرداخت می‌دهد. تلاش پرداخت در دیتابیس ذخیره می‌شود و authority پس از پاسخ درگاه ثبت می‌گردد.
- endpoint `GET /api/checkout/orders/[orderId]/payment` همان authority Pending را برای ادامهٔ پرداخت بازیابی می‌کند؛ اگر تلاش قبلی لغو یا رد شده باشد، UI فقط در وضعیت امن اجازهٔ ایجاد تلاش تازه می‌دهد.
- callback عمومی `GET /api/payments/zarinpal/callback` فقط authority و status را از درگاه می‌گیرد و سپس verify مستقل server-to-server را با مبلغ ذخیره‌شدهٔ دیتابیس اجرا می‌کند؛ پارامتر `Status=OK` به‌تنهایی هرگز سفارش را Paid نمی‌کند.
- فقط verify با کد موفق و ref_id معتبر می‌تواند سفارش را `PAID` کند؛ callback تکراری با row lock و وضعیت idempotent مدیریت می‌شود.
- اگر فرایند expiry زودتر قفل بگیرد و موجودی را آزاد کند، verify موفق دیرهنگام به `PAID_REVIEW` و `PAYMENT_REVIEW_REQUIRED` می‌رود تا بررسی/استرداد دستی انجام شود؛ هیچ fulfillment خودکاری بدون موجودی رخ نمی‌دهد.
- اگر callback نتیجهٔ verify مبهم بدهد، status `VERIFY_ERROR/VERIFYING` نشان داده می‌شود و UI دکمهٔ پرداخت مجدد نمایش نمی‌دهد تا از پرداخت دوباره جلوگیری کند.
- صفحهٔ نتیجهٔ پرداخت session و سفارش را از دیتابیس می‌خواند؛ orderId فقط برای یافتن سفارش متعلق به همان کاربر استفاده می‌شود. صفحهٔ runtime داخل Suspense رندر می‌شود تا در Next Cache Components هنگام prerender به session وابسته نباشد.

### وضعیت فعال‌سازی و حدود اثبات
- در `.env.example` هر دو flag برابر false هستند: `CHECKOUT_ORDER_CREATION_ENABLED=false` و `ZARINPAL_PAYMENTS_ENABLED=false`. flag دوم در GitHub Actions نیز صریحاً false است.
- بدون هر دو flag، endpoint شروع پرداخت `503 PAYMENT_NOT_READY` می‌دهد و هیچ رکورد `customer_payment` ایجاد نمی‌کند؛ Playwright این fail-closed را روی یک سفارش Pending واقعی در دیتابیس موقت بررسی می‌کند.
- HTTP smoke درخواست پرداخت ناشناس را `401` می‌سنجد و callback برای authority ناشناخته را به صفحه نتیجه redirect می‌کند؛ این رفتار موفقیت پرداخت محسوب نمی‌شود.
- PostgreSQL integration قیود و snapshot رکورد پرداخت، provider، environment و مبلغ تومان/ریال را در transaction rollback بررسی می‌کند.
- **Sandbox واقعی هنوز اجرا نشده است**: درگاه در CI خاموش بوده و merchant ID / secret واقعی در دسترس CI یا مخزن قرار نگرفته است. بنابراین request/verify واقعی، redirect به درگاه، ref_id واقعی، callback واقعی و تسویه هنوز به‌صورت end-to-end تأیید نشده‌اند.
- این پیاده‌سازی یک adapter و state machine سروری است؛ فعال‌سازی پرداخت Production ممنوع/خاموش می‌ماند تا Merchant مجزا، callback HTTPS ثبت‌شده، تست Sandbox واقعی، رسیدگی پرداخت دیرهنگام، CRON رزرو و QA Staging با نتیجهٔ مستند کامل شوند.

### CI تأییدشده
- GitHub Actions `push` run [53135722908](https://github.com/amirmk837/nuvera-shop/actions/runs/53135722908) روی Commit `0aa661f5d895bcac21ee6cafacb849e5ba23d899`: موفق.
- GitHub Actions `pull_request` run [53135727866](https://github.com/amirmk837/nuvera-shop/actions/runs/53135727866) روی همان Commit: موفق.
- هر دو اجرا migration/drift تا `0009`، auth reconciliation، Better Auth schema، ESLint، TypeScript، Unit، PostgreSQL Integration، Production Build، HTTP Smoke و Browser E2E را گذراندند.
- Browser E2E: **۱۱ تست موفق و ۱ تست عمداً Skip شده**. جریان مشتری در Desktop و Mobile ساخت سفارش Pending، snapshot و رزرو موجودی، idempotency/replay، expiry و آزادسازی رزرو را بررسی می‌کند؛ هم‌زمان خاموش‌بودن درگاه را با پاسخ `503 PAYMENT_NOT_READY` و نبود payment attempt تأیید می‌کند.
- Artifact گزارش و تصاویر: [nuvera-browser-qa-53135727866](https://github.com/amirmk837/nuvera-shop/actions/runs/53135727866)، شناسه `18399709295` و مهلت نگهداری ۸ ژانویهٔ ۲۰۲۷.

### کارهای باقیمانده پیش از فعال‌سازی پرداخت
- [x] مدل پرداخت جداگانه و migration افزایشی.
- [x] adapter request/verify سروری برای زرین‌پال.
- [x] مالکیت سفارش، idempotency، ذخیره authority و بازیابی تلاش Pending.
- [x] callback فقط پس از verify سروری اجازهٔ تغییر وضعیت می‌دهد.
- [x] حالت پرداخت موفق پس از آزادسازی موجودی به بررسی دستی منتقل می‌شود.
- [x] fail-closed در CI و آزمون عدم ساخت payment attempt وقتی flag پرداخت خاموش است.
- [ ] افزودن پنل مدیریت برای بررسی `PAID_REVIEW`، verify ناموفق و پرداخت‌های نامشخص.
- [ ] تست sandbox واقعی با Merchant آزمایشی جداگانه و تطبیق مبلغ/authority/ref_id با پاسخ رسمی provider.
- [ ] ثبت و تأیید callback HTTPS در پنل زرین‌پال و تست بازگشت/لغو/تکرار callback.
- [ ] تصمیم عملیاتی برای پرداخت تأییدشدهٔ پس از expiry، استرداد و تطبیق مالی.
- [ ] پیکربندی CRON در Staging/Production و مانیتورینگ expiry/verify ناموفق.
- [ ] تست race واقعی callback در برابر expiry و چند درخواست هم‌زمان برای یک سفارش.
- [ ] فعال‌سازی sandbox فقط پس از تکمیل secret و callback؛ Production پس از تأیید صریح مالک و Release Gate.

> کد اتصال پرداخت آمادهٔ آزمون Sandbox است، نه تأییدشده برای پول واقعی. هر دو feature flag در محیط واقعی خاموش می‌مانند تا Sandbox، پنل رسیدگی، CRON، تطبیق مالی و QA Staging تمام شوند.
