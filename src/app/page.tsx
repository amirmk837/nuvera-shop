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
    icon: Sparkles,
  },
  {
    slug: "hair",
    title: "مراقبت مو",
    subtitle: "سلامت و زیبایی مو",
    image: "/shelf/hair.png",
    icon: Leaf,
  },
  {
    slug: "body",
    title: "مراقبت بدن",
    subtitle: "لطافت و رسیدگی روزانه",
    image: "/shelf/body.png",
    icon: Droplets,
  },
  {
    slug: "hands-feet",
    title: "دست و پا",
    subtitle: "مراقبت تا نوک انگشتان",
    image: "/shelf/hands-feet.png",
    icon: Hand,
  },
  {
    slug: "makeup",
    title: "آرایشی",
    subtitle: "زیبایی با انتخاب تو",
    image: "/shelf/makeup.png",
    icon: Flower2,
  },
  {
    slug: "hygiene",
    title: "بهداشتی",
    subtitle: "پاکیزگی و مراقبت",
    image: "/shelf/hygiene.png",
    icon: ShieldCheck,
  },
];

function ShelfBay({
  category,
  index,
}: {
  category: (typeof categories)[number];
  index: number;
}) {
  const Icon = category.icon;

  return (
    <Link
      href={`/shop?category=${category.slug}`}
      id={category.slug}
      aria-label={`مشاهده دسته ${category.title}`}
      className="group relative flex min-h-[132px] min-w-0 flex-col overflow-hidden bg-gradient-to-b from-[#fffdfd] via-[#fff8fa] to-[#f8e9ee] transition-colors duration-300 hover:from-white hover:to-[#f5dce5] dark:from-[#493641] dark:via-[#3c2d36] dark:to-[#30232c] dark:hover:from-[#59404c] min-[480px]:min-h-[150px] sm:min-h-0"
    >
      <span className="pointer-events-none absolute inset-x-[12%] top-0 z-[2] h-[3px] rounded-full bg-white shadow-[0_0_13px_4px_rgba(255,255,255,0.95)]" />

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pt-3 pb-1 min-[480px]:px-3 min-[480px]:pt-4 sm:px-4">
        <Image
          src={category.image}
          alt={category.title}
          width={1024}
          height={1024}
          sizes="(max-width: 480px) 29vw, (max-width: 1024px) 25vw, 18vw"
          priority={index < 3}
          className="h-full max-h-[105px] w-full object-contain drop-shadow-[0_10px_9px_rgba(91,55,68,0.16)] transition duration-500 group-hover:scale-105 group-hover:drop-shadow-[0_13px_12px_rgba(91,55,68,0.23)] min-[480px]:max-h-[135px] sm:max-h-[190px]"
        />
      </div>

      <div className="relative z-[1] flex min-h-[48px] items-center gap-1.5 border-t border-[#e9cbd5]/80 bg-white/65 px-1.5 py-2 backdrop-blur-md dark:border-white/10 dark:bg-[#251c23]/65 min-[480px]:min-h-[54px] min-[480px]:gap-2 min-[480px]:px-2 sm:min-h-[62px] sm:px-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#f7e4ea] text-[#b76580] dark:bg-[#634354] dark:text-[#f3b7ca] min-[480px]:size-8 sm:size-9 sm:rounded-xl">
          <Icon size={16} strokeWidth={1.8} />
        </span>

        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <strong className="truncate text-[9px] font-extrabold text-[#49343e] dark:text-[#fff0f5] min-[480px]:text-[10px] sm:text-xs">
            {category.title}
          </strong>
          <span className="truncate text-[7px] text-[#a28a94] dark:text-[#c7aeb9] min-[480px]:text-[8px] sm:text-[9px]">
            {category.subtitle}
          </span>
        </span>

        <ArrowLeft
          size={14}
          className="shrink-0 text-[#bd718b] transition-transform duration-300 group-hover:-translate-x-1"
        />
      </div>
    </Link>
  );
}

function DigitalShelf() {
  return (
    <div className="relative mx-auto w-full max-w-[740px] px-1 pt-5 pb-8 min-[480px]:px-3 min-[480px]:pt-7 sm:px-5 sm:pt-8 lg:px-6">
      <div className="pointer-events-none absolute inset-[9%_9%_14%] rounded-full bg-[#f1cbd8]/75 blur-[55px] dark:bg-[#a85e7c]/20" />

      <div className="relative z-[1]">
        <div className="relative overflow-hidden rounded-t-[44%_44%] rounded-b-[20px] border-[6px] border-b-0 border-[#e8bdcb] bg-gradient-to-br from-[#fffefe] via-[#f9e9ee] to-[#edccd8] p-2 pt-7 shadow-[inset_0_0_0_2px_rgba(255,255,255,0.95),inset_0_0_35px_rgba(255,255,255,0.8),0_20px_35px_rgba(127,75,94,0.17),0_9px_0_#d5a4b5] dark:border-[#795365] dark:bg-gradient-to-br dark:from-[#59414d] dark:via-[#45313d] dark:to-[#30232c] dark:shadow-[inset_0_0_0_2px_rgba(255,255,255,0.09),inset_0_0_35px_rgba(235,174,195,0.08),0_20px_35px_rgba(0,0,0,0.35),0_9px_0_#503746] min-[480px]:border-[9px] min-[480px]:p-3 min-[480px]:pt-8 sm:border-[12px] sm:p-[18px] sm:pt-[44px]">
          <div className="mb-3 flex items-center justify-center gap-2 text-[#ad637c] dark:text-[#f0b4c7] min-[480px]:mb-4 sm:mb-5 sm:gap-3">
            <Sparkles size={15} />
            <span className="text-lg font-black tracking-[-1px] sm:text-2xl">
              nuvera
            </span>
            <span className="border-r border-current pr-2 text-[7px] font-bold tracking-[1px] sm:pr-3 sm:text-[9px] sm:tracking-[2px]">
              BEAUTY & CARE
            </span>
            <Sparkles size={15} />
          </div>

          <div className="relative overflow-hidden rounded-[10px] border border-[#d9aebd] bg-[#e6c6d1] p-[3px] shadow-[inset_0_3px_10px_rgba(111,62,81,0.18),0_3px_0_#d0a1b1] dark:border-[#765365] dark:bg-[#332630] min-[480px]:rounded-[14px] min-[480px]:p-[4px] sm:rounded-[17px] sm:p-[6px]">
            <div className="grid grid-cols-3 gap-[3px] overflow-hidden rounded-[8px] bg-[#d6a8b8] dark:bg-[#715063] min-[480px]:rounded-[10px] sm:gap-[5px] sm:rounded-[12px]">
              {categories.map((category, index) => (
                <ShelfBay
                  key={category.slug}
                  category={category}
                  index={index}
                />
              ))}
            </div>
          </div>

          <div className="relative -mx-2 mt-3 flex min-h-[30px] items-center justify-center gap-2 border-t border-white/90 bg-gradient-to-b from-[#f7e3e9] to-[#e9c5d1] text-[7px] font-black tracking-[1px] text-[#a45b74] shadow-[inset_0_5px_10px_rgba(255,255,255,0.6)] dark:border-white/10 dark:from-[#684858] dark:to-[#49313e] dark:text-[#f3bdce] min-[480px]:-mx-3 min-[480px]:min-h-[35px] min-[480px]:text-[8px] sm:-mx-[18px] sm:mt-5 sm:min-h-[43px] sm:gap-3 sm:text-[9px] sm:tracking-[2px]">
            <span>CARE THAT FEELS LIKE YOU</span>
            <span className="text-sm">✳</span>
            <span>NUVERA</span>
          </div>
        </div>

        <div className="relative -mt-[1px] h-[16px] rounded-b-[14px] border-t border-white/90 bg-gradient-to-b from-[#f8e9ed] via-[#e9cbd5] to-[#dcb2c1] shadow-[0_9px_15px_rgba(112,66,82,0.19),inset_0_3px_5px_rgba(255,255,255,0.85)] dark:border-white/10 dark:from-[#775565] dark:via-[#503947] dark:to-[#382832] sm:h-[25px]" />

        <div className="mx-[5%] h-[7px] rounded-b-[50%] bg-gradient-to-b from-[#d6a9b8] to-[#bd879b] shadow-[0_8px_13px_rgba(104,57,76,0.18)] dark:from-[#654657] dark:to-[#49313e]" />
      </div>

      <div className="pointer-events-none absolute right-[12%] bottom-[14px] left-[12%] h-5 rounded-full bg-[#98677b]/25 blur-[15px]" />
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
    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 border-t border-[#ead9df] pt-4 dark:border-white/10 min-[480px]:gap-x-7 sm:mt-9 sm:pt-5 sm:justify-start">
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

export default function HomePage() {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-[var(--background)] [background-image:radial-gradient(ellipse_at_78%_42%,#f8e2e9_0%,transparent_43%),radial-gradient(ellipse_at_12%_85%,#f8edf0_0%,transparent_35%)] dark:[background-image:radial-gradient(ellipse_at_78%_42%,#3c2935_0%,transparent_43%),radial-gradient(ellipse_at_12%_85%,#2d222b_0%,transparent_35%)]">
      <header className="relative z-20 mx-auto mt-3 w-[calc(100%-24px)] max-w-[1380px] rounded-[19px] border border-[var(--border)] bg-[var(--surface)]/80 shadow-[0_8px_35px_rgba(90,55,68,0.07)] backdrop-blur-2xl min-[480px]:mt-4 min-[480px]:w-[calc(100%-40px)] sm:mt-5 sm:w-[calc(100%-64px)] sm:rounded-[22px]">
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
            className="hidden items-center gap-7 text-[12px] font-bold text-[var(--muted)] lg:flex"
          >
            <Link
              href="/shop"
              className="transition hover:text-[var(--primary)]"
            >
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
          className="scrollbar-none flex gap-5 overflow-x-auto border-t border-[var(--border)] px-4 py-3 text-[10px] font-bold text-[var(--muted)] lg:hidden"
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

      <section className="mx-auto grid w-[calc(100%-28px)] max-w-[1380px] flex-1 grid-cols-1 items-center gap-2 py-6 min-[480px]:w-[calc(100%-40px)] min-[480px]:gap-4 min-[480px]:py-8 sm:w-[calc(100%-64px)] sm:py-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-8 lg:py-8 lg:[direction:ltr] xl:gap-12">
        <div className="relative z-[2] order-1 mx-auto w-full max-w-[570px] text-center [direction:rtl] lg:mx-0 lg:text-right">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#efd5de] bg-white/75 px-4 py-2 text-[10px] font-extrabold tracking-wide text-[#ad5c78] shadow-sm dark:border-[#604252] dark:bg-[#30232c]/80 dark:text-[#f0b2c5]">
            <Sparkles size={15} />
            <span>دنیای زیبایی و مراقبت نوورا</span>
          </div>

          <h1 className="mt-4 text-[clamp(30px,7vw,62px)] leading-[1.55] font-black tracking-[-1.5px] text-[var(--foreground)] min-[480px]:mt-5 sm:mt-7 sm:leading-[1.65] sm:tracking-[-2px]">
            زیبایی،
            <br />
            از{" "}
            <span className="text-[#c66f87] dark:text-[#efa9bf]">
              مراقبت آگاهانه
            </span>
            <br />
            آغاز می‌شود.
          </h1>

          <p className="mx-auto mt-3 max-w-[440px] text-[12px] leading-[2.2] text-[var(--muted)] min-[480px]:text-[13px] sm:text-[14px] sm:leading-[2.4] lg:mx-0">
            دنیایی از محصولات مراقبت پوست، مو و زیبایی؛ برای انتخاب‌هایی
            آگاهانه‌تر و لحظاتی بهتر در مسیر مراقبت از خودت.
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
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[15px] border border-[var(--border)] bg-[var(--surface)] px-5 text-[12px] font-bold text-[var(--foreground)] transition hover:-translate-y-1 hover:border-[var(--primary)]"
            >
              کشف دسته‌بندی‌ها
              <Sparkles size={15} className="text-[var(--primary)]" />
            </Link>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[var(--muted)] lg:justify-start">
            <Heart size={15} className="text-[var(--primary)]" />
            مراقبت از خود، یک انتخاب روزانه است.
          </div>

          <TrustFeatures />
        </div>

        <div className="order-2 w-full min-w-0 [direction:rtl]">
          <DigitalShelf />
        </div>
      </section>

      <footer className="mx-auto flex min-h-10 w-[calc(100%-28px)] max-w-[1380px] items-center justify-between border-t border-[var(--border)] text-[9px] text-[var(--muted)] min-[480px]:w-[calc(100%-40px)] sm:w-[calc(100%-64px)]">
        <span className="font-black tracking-[2px]">NUVERA</span>
        <span>زیبایی در جزئیات مراقبت است.</span>
      </footer>
    </main>
  );
}
