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
    subtitle: "مراقبت و درخشش طبیعی",
    image: "/shelf/skin-face.png",
    left: "43.25%",
    top: "22%",
    icon: Sparkles,
  },
  {
    slug: "hair",
    title: "مراقبت مو",
    subtitle: "سلامت و زیبایی مو",
    image: "/shelf/hair.png",
    left: "59.8%",
    top: "22%",
    icon: Leaf,
  },
  {
    slug: "body",
    title: "مراقبت بدن",
    subtitle: "لطافت و رسیدگی روزانه",
    image: "/shelf/body.png",
    left: "76.3%",
    top: "22%",
    icon: Droplets,
  },
  {
    slug: "hands-feet",
    title: "دست و پا",
    subtitle: "مراقبت تا نوک انگشتان",
    image: "/shelf/hands-feet.png",
    left: "43.25%",
    top: "51%",
    icon: Hand,
  },
  {
    slug: "makeup",
    title: "آرایشی",
    subtitle: "زیبایی با انتخاب تو",
    image: "/shelf/makeup.png",
    left: "59.8%",
    top: "51%",
    icon: Flower2,
  },
  {
    slug: "hygiene",
    title: "بهداشتی",
    subtitle: "پاکیزگی و مراقبت",
    image: "/shelf/hygiene.png",
    left: "76.3%",
    top: "51%",
    icon: ShieldCheck,
  },
];

function Header() {
  return (
    <header className="absolute top-3 left-1/2 z-50 mx-auto w-[calc(100%-24px)] max-w-[1380px] -translate-x-1/2 rounded-[19px] border border-[var(--border)] bg-[var(--surface)]/85 shadow-[0_12px_40px_rgba(70,35,48,0.12)] backdrop-blur-2xl min-[480px]:w-[calc(100%-40px)] sm:top-4 sm:w-[calc(100%-64px)] sm:rounded-[22px]">
      <div className="flex min-h-[58px] items-center justify-between gap-2 px-3 min-[480px]:min-h-[64px] min-[480px]:px-4 sm:min-h-[68px] sm:gap-4 sm:px-7">
        <Link
          href="/"
          aria-label="صفحه اصلی نوورا"
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="grid size-[34px] place-items-center rounded-[12px] bg-gradient-to-br from-[#e8a9bb] to-[#bd6d88] text-lg font-black text-white shadow-[0_5px_14px_rgba(190,105,133,0.25)] sm:size-[38px] sm:rounded-[13px] sm:text-xl">
            ن
          </span>

          <span className="text-[20px] font-black tracking-[-1.5px] text-[var(--foreground)] min-[480px]:text-[22px] sm:text-[24px]">
            nuvera
          </span>
        </Link>

        <nav
          aria-label="منوی اصلی"
          className="hidden items-center gap-6 text-[12px] font-bold text-[var(--muted)] xl:flex"
        >
          <Link href="/shop" className="transition hover:text-[var(--primary)]">
            فروشگاه
          </Link>
          <Link
            href="/shop?category=skin-face"
            className="transition hover:text-[var(--primary)]"
          >
            مراقبت پوست
          </Link>
          <Link
            href="/shop?category=hair"
            className="transition hover:text-[var(--primary)]"
          >
            مراقبت مو
          </Link>
          <Link
            href="/shop?category=body"
            className="transition hover:text-[var(--primary)]"
          >
            مراقبت بدن
          </Link>
          <Link
            href="/shop?category=makeup"
            className="transition hover:text-[var(--primary)]"
          >
            آرایشی
          </Link>
          <Link
            href="/shop?category=hygiene"
            className="transition hover:text-[var(--primary)]"
          >
            بهداشتی
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />

          <Link
            href="/shop"
            aria-label="ورود به فروشگاه"
            className="grid size-9 place-items-center rounded-[12px] border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition hover:-translate-y-0.5 hover:border-[var(--primary)] hover:text-[var(--primary)] sm:size-10 sm:rounded-[13px]"
          >
            <ShoppingBag size={18} />
          </Link>
        </div>
      </div>

      <nav
        aria-label="دسته‌بندی محصولات"
        className="scrollbar-none flex gap-5 overflow-x-auto border-t border-[var(--border)] px-4 py-3 text-[10px] font-bold text-[var(--muted)] xl:hidden"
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
            className="
              group absolute z-20 flex flex-col items-center justify-end
              overflow-hidden rounded-[5px]
              border border-white/15
              bg-gradient-to-b from-white/[0.08] via-transparent to-white/[0.12]
              shadow-[inset_0_1px_5px_rgba(255,255,255,0.2),inset_0_-5px_12px_rgba(60,25,40,0.1)]
              transition-all duration-500 ease-out
              hover:-translate-y-1 hover:scale-[1.025]
              hover:shadow-[0_12px_24px_rgba(55,25,40,0.2),inset_0_1px_8px_rgba(255,255,255,0.35)]
              focus-visible:outline-2 focus-visible:outline-offset-2
              focus-visible:outline-[#bd718b]
            "
            style={{
              left: category.left,
              top: index < 3 ? "21.5%" : "50.5%",
              width: "16.2%",
              height: "27.2%",
              perspective: "900px",
              transformStyle: "preserve-3d",
            }}
          >
            {/* سطح سه‌بعدی جایگاه */}
            <div
              className="
                relative flex min-h-0 w-full flex-1
                items-center justify-center
                overflow-hidden
              "
              style={{
                transform: "translateZ(8px)",
                transformStyle: "preserve-3d",
              }}
            >
              {/* نور محیطی پشت محصول */}
              <div className="pointer-events-none absolute inset-[8%] rounded-full bg-white/20 opacity-40 blur-xl transition-opacity duration-500 group-hover:opacity-80 dark:bg-[#f4a9c2]/20" />

              <Image
                src={category.image}
                alt={category.title}
                width={1024}
                height={1024}
                sizes="(max-width: 640px) 16vw, 240px"
                priority={index < 3}
                className="
                  relative z-10 h-full w-full object-contain
                  drop-shadow-[0_5px_3px_rgba(30,15,20,0.2)]
                  transition-all duration-500
                  group-hover:scale-105
                  group-hover:drop-shadow-[0_14px_10px_rgba(35,15,25,0.3)]
                "
                style={{
                  transform: "translateZ(18px)",
                }}
              />
            </div>

            {/* پلاک شیشه‌ای نام دسته */}
            <span
              className="
                relative z-20 flex w-full shrink-0 items-center
                justify-center gap-1
                border-t border-white/50
                bg-white/65 px-0.5 py-[2%]
                text-center text-[clamp(5px,0.65vw,11px)]
                font-extrabold text-[#694452]
                shadow-[0_-3px_8px_rgba(70,35,48,0.08)]
                backdrop-blur-md
                transition-all duration-300
                group-hover:bg-white/90
                dark:border-white/15
                dark:bg-[#281720]/75 dark:text-[#ffe5ec]
                dark:group-hover:bg-[#432532]/95
              "
            >
              <Icon className="hidden sm:block" size={11} />
              <span className="truncate">{category.title}</span>
            </span>
          </Link>
        );
      })}
    </>
  );
}

function HeroContent() {
  return (
    <div className="w-full max-w-[570px] text-center [direction:rtl] lg:text-right">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#efd5de] bg-white/80 px-4 py-2 text-[10px] font-extrabold tracking-wide text-[#ad5c78] shadow-sm backdrop-blur-md dark:border-[#604252] dark:bg-[#30232c]/80 dark:text-[#f0b2c5]">
        <Sparkles size={15} />
        <span>دنیای زیبایی و مراقبت نوورا</span>
      </div>

      <h1 className="mt-4 text-[clamp(30px,5vw,62px)] leading-[1.55] font-black tracking-[-1.5px] text-[#49343e] min-[480px]:mt-5 sm:mt-7 sm:leading-[1.65] sm:tracking-[-2px] dark:text-[#fff0f5]">
        زیبایی،
        <br />
        از{" "}
        <span className="text-[#c66f87] dark:text-[#efa9bf]">
          مراقبت آگاهانه
        </span>
        <br />
        آغاز می‌شود.
      </h1>

      <p className="mx-auto mt-3 max-w-[440px] text-[12px] leading-[2.2] text-[#806b75] min-[480px]:text-[13px] sm:text-[14px] sm:leading-[2.4] lg:mx-0 dark:text-[#d3bdc7]">
        دنیایی از محصولات مراقبت پوست، مو و زیبایی؛ برای انتخاب‌هایی آگاهانه‌تر
        و لحظاتی بهتر در مسیر مراقبت از خودت.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
        <Link
          href="/shop"
          className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-[15px] bg-gradient-to-br from-[#d98da5] to-[#b85e7c] px-6 text-[12px] font-extrabold text-white shadow-[0_9px_24px_rgba(185,94,124,0.25)] transition hover:-translate-y-1 hover:shadow-[0_13px_28px_rgba(185,94,124,0.32)]"
        >
          مشاهده محصولات
          <ArrowLeft size={17} />
        </Link>

        <Link
          href="/shop"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[15px] border border-[#e8cbd5] bg-white/75 px-5 text-[12px] font-bold text-[#60434f] backdrop-blur-md transition hover:-translate-y-1 hover:border-[#c66f87] dark:border-white/15 dark:bg-[#30232c]/75 dark:text-[#fff0f5]"
        >
          کشف دسته‌بندی‌ها
          <Sparkles size={15} className="text-[#c66f87] dark:text-[#efa9bf]" />
        </Link>
      </div>

      <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[#806b75] lg:justify-start dark:text-[#d3bdc7]">
        <Heart size={15} className="text-[#c66f87]" />
        مراقبت از خود، یک انتخاب روزانه است.
      </div>
    </div>
  );
}

function TrustFeatures() {
  const features = [
    {
      icon: ShieldCheck,
      title: "خرید مطمئن",
      subtitle: "تجربه خرید امن",
    },
    {
      icon: Truck,
      title: "ارسال سریع",
      subtitle: "به سراسر ایران",
    },
    {
      icon: HeartHandshake,
      title: "پشتیبانی همراه",
      subtitle: "در کنار شما",
    },
  ];

  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 border-t border-[#ead9df] pt-4 sm:mt-9 sm:justify-start sm:pt-5 dark:border-white/10">
      {features.map((feature) => {
        const Icon = feature.icon;

        return (
          <div key={feature.title} className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-[#f6e5eb] text-[#b66b84] dark:bg-[#513746] dark:text-[#efb5c8]">
              <Icon size={18} strokeWidth={1.8} />
            </span>

            <span className="flex flex-col gap-0.5">
              <strong className="text-[11px] font-extrabold text-[var(--foreground)]">
                {feature.title}
              </strong>
              <span className="text-[9px] text-[var(--muted)]">
                {feature.subtitle}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function BackgroundScene() {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      {/* قاب اصلی با نسبت تصویر ثابت */}
      <div
        className="
          relative aspect-[1672/941]
          w-[min(100vw,calc((100dvh-7rem)*1.777))]
          shrink-0 overflow-hidden
        "
      >
        {/* تصویر پس‌زمینه روشن */}
        <Image
          src="/backgrounds/homepage-light.png"
          alt=""
          fill
          priority
          sizes="100vw"
          aria-hidden="true"
          className="object-fill dark:hidden"
        />

        {/* تصویر پس‌زمینه تاریک */}
        <Image
          src="/backgrounds/homepage-dark.png"
          alt=""
          fill
          priority
          sizes="100vw"
          aria-hidden="true"
          className="hidden object-fill dark:block"
        />

        {/* محتوای مستقل سمت چپ */}
        <div
          className="
            absolute left-[2%] top-[22%] z-30
            w-[35%]
            origin-top-left
            scale-[0.42]
            lg:scale-100
          "
          style={{
            width: "35%",
          }}
        >
          <HeroContent />
          <TrustFeatures />
        </div>

        {/* شش تصویر مستقل روی شلف */}
        <CategoryOverlays />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main
      className="
        relative isolate
        h-dvh w-full overflow-hidden
        bg-[#fff9f4] dark:bg-[#29151f]
      "
    >
      <Header />

      <BackgroundScene />

      <footer
        className="
          absolute bottom-0 left-1/2 z-40
          flex min-h-9 w-[calc(100%-28px)]
          max-w-[1380px] -translate-x-1/2
          items-center justify-between
          border-t border-[#ead9df]
          bg-transparent
          text-[9px] text-[#927b85]
          dark:border-white/10 dark:text-[#c7aeb9]
        "
      >
        <span className="font-black tracking-[2px]">NUVERA</span>
        <span>زیبایی در جزئیات مراقبت است.</span>
      </footer>
    </main>
  );
}
