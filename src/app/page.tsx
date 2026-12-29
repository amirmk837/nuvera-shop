import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  ShoppingBag,
  Heart,
  Leaf,
  Droplets,
  Flower2,
  Hand,
  ShieldCheck,
  Truck,
  HeartHandshake,
} from "lucide-react";

import { ThemeToggle } from "@/components/shared/theme-toggle";

const categories = [
  {
    slug: "skin-face",
    title: "پوست و صورت",
    image: "/shelf/skin-face.png",
    left: "43.25%",
    top: "21.5%",
    icon: Sparkles,
    tiltY: "-5deg",
    tiltX: "2deg",
  },
  {
    slug: "hair",
    title: "مراقبت مو",
    image: "/shelf/hair.png",
    left: "59.8%",
    top: "21.5%",
    icon: Leaf,
    tiltY: "0deg",
    tiltX: "2deg",
  },
  {
    slug: "body",
    title: "مراقبت بدن",
    image: "/shelf/body.png",
    left: "76.3%",
    top: "21.5%",
    icon: Droplets,
    tiltY: "5deg",
    tiltX: "2deg",
  },
  {
    slug: "hands-feet",
    title: "دست و پا",
    image: "/shelf/hands-feet.png",
    left: "43.25%",
    top: "50.5%",
    icon: Hand,
    tiltY: "-5deg",
    tiltX: "2deg",
  },
  {
    slug: "makeup",
    title: "آرایشی",
    image: "/shelf/makeup.png",
    left: "59.8%",
    top: "50.5%",
    icon: Flower2,
    tiltY: "0deg",
    tiltX: "2deg",
  },
  {
    slug: "hygiene",
    title: "بهداشتی",
    image: "/shelf/hygiene.png",
    left: "76.3%",
    top: "50.5%",
    icon: ShieldCheck,
    tiltY: "5deg",
    tiltX: "2deg",
  },
];

function Header() {
  return (
    <header className="absolute left-1/2 top-3 z-50 w-[calc(100%-24px)] max-w-[1380px] -translate-x-1/2 sm:top-5 sm:w-[calc(100%-48px)]">
      <div className="flex min-h-[58px] items-center justify-between gap-3 rounded-[20px] border border-white/60 bg-white/75 px-3 shadow-[0_12px_40px_rgba(80,40,55,0.12)] backdrop-blur-2xl sm:min-h-[68px] sm:rounded-[24px] sm:px-6 dark:border-white/10 dark:bg-[#251821]/80">
        <Link
          href="/"
          aria-label="صفحه اصلی نوورا"
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#edbdca] to-[#b96380] text-xl font-black text-white shadow-[0_5px_16px_rgba(185,99,128,0.3)]">
            ن
          </span>
          <span className="text-[22px] font-black tracking-[-1.5px] text-[#513642] dark:text-[#fff0f5]">
            nuvera
          </span>
        </Link>

        <nav
          aria-label="منوی اصلی"
          className="hidden items-center gap-7 text-[12px] font-bold text-[#806b75] xl:flex dark:text-[#d4bac5]"
        >
          <Link href="/shop" className="transition hover:text-[#bd718b]">
            فروشگاه
          </Link>
          <Link
            href="/shop?category=skin-face"
            className="transition hover:text-[#bd718b]"
          >
            مراقبت پوست
          </Link>
          <Link
            href="/shop?category=hair"
            className="transition hover:text-[#bd718b]"
          >
            مراقبت مو
          </Link>
          <Link
            href="/shop?category=body"
            className="transition hover:text-[#bd718b]"
          >
            مراقبت بدن
          </Link>
          <Link
            href="/shop?category=makeup"
            className="transition hover:text-[#bd718b]"
          >
            آرایشی
          </Link>
          <Link
            href="/shop?category=hygiene"
            className="transition hover:text-[#bd718b]"
          >
            بهداشتی
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Link
            href="/shop"
            aria-label="ورود به فروشگاه"
            className="grid size-10 place-items-center rounded-xl border border-[#ead5dd] bg-white/80 text-[#684653] transition hover:-translate-y-0.5 hover:border-[#c77c96] hover:text-[#b65e7c] dark:border-white/10 dark:bg-white/5 dark:text-[#f6dce5]"
          >
            <ShoppingBag size={18} />
          </Link>
        </div>
      </div>

      <nav
        aria-label="دسته‌بندی محصولات"
        className="scrollbar-none mt-2 flex gap-5 overflow-x-auto rounded-2xl border border-white/50 bg-white/65 px-4 py-2.5 text-[10px] font-bold text-[#806b75] backdrop-blur-xl xl:hidden dark:border-white/10 dark:bg-[#251821]/75 dark:text-[#e3cbd5]"
      >
        <Link href="/shop" className="shrink-0">
          فروشگاه
        </Link>
        <Link href="/shop?category=skin-face" className="shrink-0">
          پوست و صورت
        </Link>
        <Link href="/shop?category=hair" className="shrink-0">
          مو
        </Link>
        <Link href="/shop?category=body" className="shrink-0">
          بدن
        </Link>
        <Link href="/shop?category=hands-feet" className="shrink-0">
          دست و پا
        </Link>
        <Link href="/shop?category=makeup" className="shrink-0">
          آرایشی
        </Link>
        <Link href="/shop?category=hygiene" className="shrink-0">
          بهداشتی
        </Link>
      </nav>
    </header>
  );
}

function HeroContent() {
  return (
    <section className="w-full text-center [direction:rtl] lg:text-right">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#e9cbd6] bg-white/75 px-3 py-1.5 text-[clamp(7px,0.75vw,11px)] font-extrabold text-[#ad5c78] shadow-sm backdrop-blur-xl dark:border-[#674454] dark:bg-[#30202a]/80 dark:text-[#f0b5c8]">
        <Sparkles className="size-[clamp(9px,1vw,15px)]" />
        دنیای زیبایی و مراقبت نوورا
      </div>

      <h1 className="mt-[3%] text-[clamp(15px,3.3vw,58px)] font-black leading-[1.65] tracking-[-1.5px] text-[#49343e] dark:text-[#fff0f5]">
        زیبایی،
        <br />
        از{" "}
        <span className="bg-gradient-to-l from-[#b75e7c] to-[#df9bad] bg-clip-text text-transparent dark:from-[#f2b7c9] dark:to-[#d88ca7]">
          مراقبت آگاهانه
        </span>
        <br />
        آغاز می‌شود.
      </h1>

      <p className="mt-[2%] max-w-[440px] text-[clamp(7px,0.85vw,14px)] leading-[2.2] text-[#806b75] dark:text-[#d3bdc7]">
        دنیایی از محصولات مراقبت پوست، مو و زیبایی؛ برای انتخاب‌هایی آگاهانه‌تر
        و لحظاتی بهتر در مسیر مراقبت از خودت.
      </p>

      <div className="mt-[5%] flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
        <Link
          href="/shop"
          className="inline-flex min-h-[clamp(27px,3.5vw,48px)] items-center justify-center gap-2 rounded-[clamp(8px,1vw,15px)] bg-gradient-to-br from-[#d98da5] to-[#b85e7c] px-[clamp(10px,1.5vw,24px)] text-[clamp(7px,0.8vw,12px)] font-extrabold text-white shadow-[0_8px_24px_rgba(185,94,124,0.3)] transition hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(185,94,124,0.4)]"
        >
          مشاهده محصولات
          <ArrowLeft className="size-[clamp(9px,1vw,16px)]" />
        </Link>

        <Link
          href="/shop"
          className="inline-flex min-h-[clamp(27px,3.5vw,48px)] items-center justify-center gap-1.5 rounded-[clamp(8px,1vw,15px)] border border-[#e8cbd5] bg-white/75 px-[clamp(9px,1.3vw,20px)] text-[clamp(7px,0.8vw,12px)] font-bold text-[#60434f] backdrop-blur-md transition hover:-translate-y-1 hover:border-[#c66f87] dark:border-white/15 dark:bg-[#30232c]/75 dark:text-[#fff0f5]"
        >
          کشف دسته‌بندی‌ها
          <Sparkles className="size-[clamp(9px,1vw,15px)] text-[#c66f87]" />
        </Link>
      </div>

      <div className="mt-[4%] flex items-center justify-center gap-2 text-[clamp(7px,0.75vw,11px)] text-[#806b75] lg:justify-start dark:text-[#d3bdc7]">
        <Heart className="size-[clamp(9px,1vw,15px)] text-[#c66f87]" />
        مراقبت از خود، یک انتخاب روزانه است.
      </div>
    </section>
  );
}

function TrustFeatures() {
  const features = [
    { icon: ShieldCheck, title: "خرید مطمئن", subtitle: "تجربه خرید امن" },
    { icon: Truck, title: "ارسال سریع", subtitle: "به سراسر ایران" },
    { icon: HeartHandshake, title: "پشتیبانی همراه", subtitle: "در کنار شما" },
  ];

  return (
    <div className="mt-[5%] flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[#ead9df] pt-[3%] lg:justify-start dark:border-white/10">
      {features.map((feature) => {
        const Icon = feature.icon;

        return (
          <div key={feature.title} className="flex items-center gap-1.5">
            <span className="grid size-[clamp(19px,2.5vw,36px)] shrink-0 place-items-center rounded-lg bg-[#f6e5eb] text-[#b66b84] dark:bg-[#513746] dark:text-[#efb5c8]">
              <Icon className="size-[55%]" />
            </span>
            <span className="flex flex-col gap-0.5">
              <strong className="text-[clamp(6px,0.7vw,10px)] font-extrabold text-[var(--foreground)]">
                {feature.title}
              </strong>
              <span className="text-[clamp(5px,0.6vw,9px)] text-[var(--muted)]">
                {feature.subtitle}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function CategoryOverlays() {
  return (
    <>
      {categories.map((category, index) => {
        const Icon = category.icon;

        return (
          <Link
            key={category.slug}
            href={`/shop?category=${category.slug}`}
            aria-label={`مشاهده دسته ${category.title}`}
            className="group absolute z-20 flex flex-col items-center justify-end rounded-[5px] transition duration-500 ease-out hover:-translate-y-1 hover:scale-[1.025] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#bd718b]"
            style={{
              left: category.left,
              top: category.top,
              width: "16.2%",
              height: index < 3 ? "27.2%" : "25.5%",
              transform: `
    perspective(1000px)
    rotateY(${category.tiltY})
    rotateX(${category.tiltX})
  `,
              transformOrigin: "center center",
            }}
          >
            {/* نور پشت محصولات */}
            <span className="pointer-events-none absolute inset-[8%] rounded-full bg-white/30 opacity-50 blur-2xl transition duration-500 group-hover:opacity-90 dark:bg-[#e89bb6]/25" />

            {/* سطح شیشه‌ای جایگاه */}
            <span className="pointer-events-none absolute inset-0 rounded-[5px] border border-white/30 bg-gradient-to-br from-white/[0.13] via-transparent to-white/[0.08] shadow-[inset_0_1px_8px_rgba(255,255,255,0.25),inset_0_-8px_15px_rgba(65,30,45,0.12)] transition duration-500 group-hover:shadow-[0_10px_22px_rgba(55,25,40,0.2),inset_0_1px_10px_rgba(255,255,255,0.4)] dark:border-white/10" />

            {/* محصول مستقل با عمق بصری */}
            <span
              className="relative z-10 flex min-h-0 w-full flex-1 items-center justify-center"
              style={{
                transform: "translateZ(18px)",
                transformStyle: "preserve-3d",
              }}
            >
              <Image
                src={category.image}
                alt={category.title}
                width={1024}
                height={1024}
                sizes="(max-width: 640px) 16vw, 250px"
                priority={index < 3}
                className="h-full w-full object-contain drop-shadow-[0_9px_5px_rgba(30,15,20,0.25)] transition duration-500 group-hover:scale-105 group-hover:drop-shadow-[0_15px_10px_rgba(30,15,20,0.35)]"
              />
            </span>

            {/* برچسب مستقل دسته */}
            <span className="relative z-20 flex w-full shrink-0 items-center justify-center gap-1 border-t border-white/60 bg-white/65 px-0.5 py-[2%] text-center text-[clamp(5px,0.65vw,11px)] font-extrabold text-[#694452] shadow-[0_-3px_8px_rgba(70,35,48,0.08)] backdrop-blur-md transition group-hover:bg-white/90 dark:border-white/15 dark:bg-[#281720]/75 dark:text-[#ffe5ec] dark:group-hover:bg-[#432532]/95">
              <Icon className="hidden size-3 sm:block" />
              <span className="truncate">{category.title}</span>
            </span>
          </Link>
        );
      })}
    </>
  );
}

function BackgroundScene() {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      {/* صحنه کامل با نسبت اصلی؛ بدون crop و بدون کشیدگی */}
      <div
        className="
  relative
  aspect-[1672/941]
  w-[min(100vw,177.68dvh)]
  shrink-0
"
        dir="ltr"
      >
        <Image
          src="/backgrounds/homepage-light.png"
          alt=""
          fill
          priority
          sizes="100vw"
          aria-hidden="true"
          className="object-fill dark:hidden"
        />

        <Image
          src="/backgrounds/homepage-dark.png"
          alt=""
          fill
          priority
          sizes="100vw"
          aria-hidden="true"
          className="hidden object-fill dark:block"
        />

        {/* محتوای متنی مستقل از تصویر */}
        <div className="absolute left-[2.5%] top-[20%] z-30 w-[35%] [direction:rtl]">
          <HeroContent />
          <TrustFeatures />
        </div>

        <CategoryOverlays />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="relative isolate h-dvh w-full overflow-hidden bg-[#fff9f4] dark:bg-[#29151f]">
      <Header />

      <BackgroundScene />

      <footer className="absolute bottom-0 left-1/2 z-40 flex min-h-8 w-[calc(100%-28px)] max-w-[1380px] -translate-x-1/2 items-center justify-between border-t border-[#ead9df]/70 bg-transparent text-[9px] text-[#927b85] dark:border-white/10 dark:text-[#c7aeb9]">
        <span className="font-black tracking-[2px]">NUVERA</span>
        <span>زیبایی در جزئیات مراقبت است.</span>
      </footer>
    </main>
  );
}
