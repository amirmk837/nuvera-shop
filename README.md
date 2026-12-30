# Nuvera Shop

فروشگاه اینترنتی فارسی و راست‌به‌چپ محصولات مراقبت از پوست، مو، زیبایی و بهداشت.

## فناوری‌ها

- Next.js App Router و React
- TypeScript و Tailwind CSS
- PostgreSQL و Drizzle ORM
- Better Auth برای احراز هویت
- Zod برای اعتبارسنجی ورودی‌ها

## شروع توسعه

1. Node.js نسخه 24 را نصب کنید.
2. وابستگی‌ها را با `npm ci` نصب کنید.
3. فایل `.env.example` را به `.env.local` کپی و مقادیر محلی را وارد کنید.
4. دیتابیس PostgreSQL را آماده کنید.
5. migrationها را با `npm run db:migrate` اجرا کنید.
6. برنامه را با `npm run dev` اجرا کنید.

## متغیرهای احراز هویت

- `BETTER_AUTH_SECRET`: کلید محرمانه و تصادفی مخصوص هر محیط.
- `BETTER_AUTH_URL`: آدرس اصلی برنامه.
- `BETTER_AUTH_TRUSTED_ORIGINS`: فهرست originهای مجاز، جداشده با کاما.
- `GOOGLE_CLIENT_ID` و `GOOGLE_CLIENT_SECRET`: اطلاعات OAuth از Google Cloud.
- `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED`: نمایش گزینه Google در رابط کاربری پس از پیکربندی OAuth.
- `RESEND_API_KEY` و `EMAIL_FROM`: ارسال ایمیل تأیید و بازیابی رمز از طریق Resend.

کلیدهای واقعی باید در محیط امن یا GitHub Actions Secrets نگهداری شوند؛ هرگز آن‌ها را در مخزن commit نکنید. برای Resend از کلید دارای دسترسی صرفاً ارسال و فرستنده متصل به دامنه تأییدشده استفاده کنید.

برای توسعهٔ محلی بدون سرویس ایمیل، می‌توانید `AUTH_DEV_EMAIL_LOG=true` را در `.env.local` قرار دهید. در اجرای `npm run dev`، پیوند تأیید و بازیابی فقط در ترمینال توسعه چاپ می‌شود. این مسیر فقط وقتی `NODE_ENV=development` باشد فعال است و در Production هرگز جایگزین سرویس ایمیل نمی‌شود.

## دستورات کیفیت و دیتابیس

- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`
- `npm run db:generate` برای تولید migration
- `npm run db:migrate` برای اجرای migrationهای ثبت‌شده

هر تغییر schema باید به‌صورت migration افزایشی، بازبینی‌شده و قابل بازگشت انجام شود.

## ایجاد اولین مدیر فروشگاه

پس از اجرای migrationها و ایجاد حساب کاربری با ایمیل تأییدشده، اولین مدیر را فقط از محیط سرور/توسعه و با دستور زیر تعیین کنید:

`npm run auth:bootstrap-admin -- admin@example.com`

این دستور فقط وقتی کار می‌کند که هنوز مدیر دیگری وجود نداشته باشد و حساب مقصد از قبل ثبت شده و ایمیل آن تأیید شده باشد. اجرای دوباره برای همان مدیر بی‌خطر است؛ اما ارتقای مدیر دوم از این مسیر رد می‌شود. هیچ API عمومی برای ارتقای نقش وجود ندارد.
