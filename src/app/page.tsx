import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft, Sparkles, ShoppingBag, Heart, Leaf, Droplets,
  Flower2, Hand, ShieldCheck, Truck, HeartHandshake,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const categories = [
  { slug: "skin-face", title: "پوست و صورت", image: "/shelf/skin-face.png", icon: Sparkles, left: "43.45%", top: "21.4%" },
  { slug: "hair", title: "مراقبت مو", image: "/shelf/hair.png", icon: Leaf, left: "60.0%", top: "21.4%" },
  { slug: "body", title: "مراقبت بدن", image: "/shelf/body.png", icon: Droplets, left: "76.55%", top: "21.4%" },
  { slug: "hands-feet", title: "دست و پا", image: "/shelf/hands-feet.png", icon: Hand, left: "43.45%", top: "50.8%" },
  { slug: "makeup", title: "آرایشی", image: "/shelf/makeup.png", icon: Flower2, left: "60.0%", top: "50.8%" },
  { slug: "hygiene", title: "بهداشتی", image: "/shelf/hygiene.png", icon: ShieldCheck, left: "76.55%", top: "50.8%" },
];

function Header() {
  return (
    <header className="relative z-50 mx-auto w-[calc(100%-24px)] max-w-[1380px] pt-3 sm:w-[calc(100%-40px)] sm:pt-5 lg:absolute lg:left-1/2 lg:top-4 lg:w-[calc(100%-48px)] lg:-translate-x-1/2 lg:pt-0">
      <div className="flex min-h-[58px] items-center justify-between gap-3 rounded-[20px] border border-white/70 bg-white/80 px-3 shadow-[0_12px_40px_rgba(80,40,55,0.12)] backdrop-blur-2xl sm:min-h-[68px] sm:rounded-[24px] sm:px-6 dark:border-white/10 dark:bg-[#251821]/85">
        <Link href="/" aria-label="صفحه اصلی نوورا" className="flex shrink-0 items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#edbdca] to-[#b96380] text-xl font-black text-white">ن</span>
          <span className="text-[22px] font-black tracking-[-1.5px] text-[#513642] dark:text-[#fff0f5]">nuvera</span>
        </Link>
        <nav aria-label="منوی اصلی" className="hidden items-center gap-6 text-xs font-bold text-[#806b75] xl:flex dark:text-[#d4bac5]">
          <Link href="/shop">فروشگاه</Link><Link href="/shop?category=skin-face">مراقبت پوست</Link>
          <Link href="/shop?category=hair">مراقبت مو</Link><Link href="/shop?category=body">مراقبت بدن</Link>
          <Link href="/shop?category=makeup">آرایشی</Link><Link href="/shop?category=hygiene">بهداشتی</Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Link href="/shop" aria-label="ورود به فروشگاه" className="grid size-10 place-items-center rounded-xl border border-[#ead5dd] bg-white/80 text-[#684653] dark:border-white/10 dark:bg-white/5 dark:text-[#f6dce5]"><ShoppingBag size={18} /></Link>
        </div>
      </div>
      <nav aria-label="دسته‌بندی محصولات" className="scrollbar-none mt-2 flex gap-5 overflow-x-auto rounded-2xl border border-white/60 bg-white/70 px-4 py-2.5 text-[11px] font-bold text-[#806b75] backdrop-blur-xl xl:hidden dark:border-white/10 dark:bg-[#251821]/80 dark:text-[#e3cbd5]">
        <Link href="/shop" className="shrink-0">فروشگاه</Link><Link href="/shop?category=skin-face" className="shrink-0">پوست و صورت</Link>
        <Link href="/shop?category=hair" className="shrink-0">مو</Link><Link href="/shop?category=body" className="shrink-0">بدن</Link>
        <Link href="/shop?category=hands-feet" className="shrink-0">دست و پا</Link><Link href="/shop?category=makeup" className="shrink-0">آرایشی</Link>
        <Link href="/shop?category=hygiene" className="shrink-0">بهداشتی</Link>
      </nav>
    </header>
  );
}

function HeroCopy({ centered = false }: { centered?: boolean }) {
  return (
    <section className={centered ? "w-full text-center [direction:rtl]" : "w-full text-right [direction:rtl]"}>
      <div className="inline-flex items-center gap-2 rounded-full border border-[#e9cbd6] bg-white/75 px-3 py-1.5 text-[11px] font-extrabold text-[#ad5c78] shadow-sm backdrop-blur-xl dark:border-[#674454] dark:bg-[#30202a]/80 dark:text-[#f0b5c8]"><Sparkles size={14} />دنیای زیبایی و مراقبت نوورا</div>
      <h1 className="mt-4 text-[clamp(28px,3.2vw,56px)] font-black leading-[1.55] tracking-tight text-[#49343e] dark:text-[#fff0f5]">
        زیبایی،<br />از <span className="bg-gradient-to-l from-[#b75e7c] to-[#df9bad] bg-clip-text text-transparent dark:from-[#f2b7c9] dark:to-[#d88ca7]">مراقبت آگاهانه</span><br />آغاز می‌شود.
      </h1>
      <p className={centered ? "mx-auto mt-3 max-w-[540px] text-sm leading-8 text-[#806b75] dark:text-[#d3bdc7]" : "mt-4 max-w-[430px] text-[13px] leading-8 text-[#806b75] dark:text-[#d3bdc7]"}>
        دنیایی از محصولات مراقبت پوست، مو و زیبایی؛ برای انتخاب‌هایی آگاهانه‌تر و لحظاتی بهتر در مسیر مراقبت از خودت.
      </p>
      <div className={centered ? "mt-5 flex flex-wrap justify-center gap-3" : "mt-6 flex flex-wrap justify-start gap-3"}>
        <Link href="/shop" className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-gradient-to-br from-[#d98da5] to-[#b85e7c] px-5 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(185,94,124,0.3)] transition hover:-translate-y-1">مشاهده محصولات <ArrowLeft size={16} /></Link>
        <Link href="#categories" className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-[#e8cbd5] bg-white/75 px-5 text-sm font-bold text-[#60434f] backdrop-blur-md dark:border-white/15 dark:bg-[#30232c]/75 dark:text-[#fff0f5]">کشف دسته‌بندی‌ها <Sparkles size={15} /></Link>
      </div>
      <div className={centered ? "mt-4 flex justify-center gap-2 text-xs text-[#806b75] dark:text-[#d3bdc7]" : "mt-5 flex gap-2 text-xs text-[#806b75] dark:text-[#d3bdc7]"}><Heart size={15} className="text-[#c66f87]" />مراقبت از خود، یک انتخاب روزانه است.</div>
    </section>
  );
}

function TrustFeatures() {
  const features = [{ icon: ShieldCheck, title: "خرید مطمئن", subtitle: "تجربه خرید امن" }, { icon: Truck, title: "ارسال سریع", subtitle: "به سراسر ایران" }, { icon: HeartHandshake, title: "پشتیبانی همراه", subtitle: "در کنار شما" }];
  return <div className="mt-6 flex flex-wrap gap-x-4 gap-y-3 border-t border-[#ead9df] pt-4 dark:border-white/10">
    {features.map(({ icon: Icon, title, subtitle }) => <div key={title} className="flex items-center gap-2"><span className="grid size-9 place-items-center rounded-xl bg-[#f6e5eb] text-[#b66b84] dark:bg-[#513746] dark:text-[#efb5c8]"><Icon size={18} /></span><span className="flex flex-col"><strong className="text-[11px] font-extrabold">{title}</strong><span className="text-[10px] text-[var(--muted)]">{subtitle}</span></span></div>)}
  </div>;
}

function DesktopCategories() {
  return <div className="absolute inset-0" dir="ltr">
    {categories.map(({ slug, title, image, icon: Icon, left, top }, index) => <Link key={slug} href={`/shop?category=${slug}`} aria-label={`مشاهده دسته ${title}`}
      className="group absolute z-20 flex flex-col items-center justify-end focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#bd718b]"
      style={{ left, top, width: "16.2%", height: index < 3 ? "27.5%" : "25.5%" }}>
      <span className="relative flex min-h-0 w-full flex-1 items-end justify-center">
        <Image src={image} alt={title} width={1024} height={1024} priority sizes="(min-width: 1024px) 16vw, 1px" className="h-full w-full object-contain drop-shadow-[0_10px_7px_rgba(65,30,45,0.18)] transition duration-300 group-hover:-translate-y-1 group-hover:scale-[1.025]" />
      </span>
      <span className="relative mt-1 inline-flex min-h-6 max-w-[96%] items-center justify-center gap-1 rounded-full border border-white/70 bg-[#fffaf6]/90 px-2.5 py-0.5 text-[clamp(8px,0.68vw,11px)] font-extrabold text-[#694452] shadow-[0_3px_10px_rgba(70,35,48,0.12)] backdrop-blur-md dark:border-white/20 dark:bg-[#281720]/90 dark:text-[#ffe5ec]"><Icon size={12} /><span className="whitespace-nowrap">{title}</span></span>
    </Link>)}
  </div>;
}

function DesktopHome() {
  return <main className="relative hidden min-h-dvh overflow-hidden bg-[#fff9f4] dark:bg-[#29151f] lg:block">
    <Header />
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <div className="relative aspect-[1672/941] w-[min(100vw,177.6833dvh)] shrink-0" dir="ltr">
        <Image src="/backgrounds/homepage-light.png" alt="" fill priority sizes="100vw" aria-hidden="true" className="object-contain dark:hidden" />
        <Image src="/backgrounds/homepage-dark.png" alt="" fill priority sizes="100vw" aria-hidden="true" className="hidden object-contain dark:block" />
        <div className="absolute left-[2.5%] top-[20%] z-30 w-[35%]"><HeroCopy /><TrustFeatures /></div>
        <DesktopCategories />
      </div>
    </div>
    <footer className="absolute bottom-0 left-1/2 z-40 flex min-h-8 w-[calc(100%-48px)] max-w-[1380px] -translate-x-1/2 items-center justify-between text-[10px] text-[#927b85] dark:text-[#c7aeb9]"><span className="font-black tracking-[2px]">NUVERA</span><span>زیبایی در جزئیات مراقبت است.</span></footer>
  </main>;
}

function MobileHome() {
  return <main className="min-h-dvh overflow-x-clip bg-[radial-gradient(ellipse_at_50%_0%,#f9e3e9_0%,#fffaf8_48%,#fff7f5_100%)] pb-5 dark:bg-[radial-gradient(ellipse_at_50%_0%,#4a2938_0%,#291a24_48%,#1d151b_100%)] lg:hidden">
    <Header />
    <div className="mx-auto max-w-3xl px-5 pb-2 pt-8 sm:pt-12"><HeroCopy centered />
      <div className="mx-auto mt-7 grid max-w-[560px] grid-cols-3 gap-2 rounded-2xl border border-white/70 bg-white/55 p-3 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/5">
        <div className="flex flex-col items-center gap-1 text-center"><ShieldCheck size={19} className="text-[#bd718b]" /><span className="text-[10px] font-bold">خرید مطمئن</span></div>
        <div className="flex flex-col items-center gap-1 text-center"><Truck size={19} className="text-[#bd718b]" /><span className="text-[10px] font-bold">ارسال سریع</span></div>
        <div className="flex flex-col items-center gap-1 text-center"><HeartHandshake size={19} className="text-[#bd718b]" /><span className="text-[10px] font-bold">پشتیبانی همراه</span></div>
      </div>
    </div>
    <section id="categories" className="mx-auto w-full max-w-5xl px-4 pb-8 pt-7 sm:px-6">
      <div className="mb-5 text-center"><span className="text-xs font-extrabold tracking-wide text-[#b66b84]">EXPLORE NUVERA</span><h2 className="mt-2 text-xl font-black text-[#49343e] dark:text-[#fff0f5] sm:text-2xl">دسته‌بندی‌های مراقبت</h2><p className="mt-2 text-xs leading-6 text-[#806b75] dark:text-[#d3bdc7]">محصولات مورد نیازت را از میان دسته‌ها پیدا کن.</p></div>
      <div className="relative grid grid-cols-2 gap-3 rounded-[34px] border-[9px] border-[#e8c1ce] bg-gradient-to-br from-[#f6dce4] via-[#dbaeba] to-[#b87c91] p-3 shadow-[0_24px_45px_rgba(104,62,79,0.2),inset_0_2px_8px_rgba(255,255,255,0.75)] [perspective:1200px] sm:grid-cols-3 sm:gap-4 dark:border-[#7c4c60] dark:from-[#593343] dark:via-[#402735] dark:to-[#291a24]">
        {categories.map(({ slug, title, image, icon: Icon }) => <Link key={slug} href={`/shop?category=${slug}`} className="group relative flex min-h-[205px] flex-col items-center justify-between overflow-hidden rounded-[18px] border border-white/80 bg-gradient-to-b from-[#fffefd] via-[#f9e9ee] to-[#e9cbd5] p-3 shadow-[inset_0_7px_12px_rgba(255,255,255,0.9),inset_0_-8px_14px_rgba(115,66,85,0.12),0_5px_8px_rgba(76,38,53,0.14)] transition hover:-translate-y-1 [transform:rotateX(1deg)] dark:border-white/10 dark:from-[#4a3040] dark:via-[#382431] dark:to-[#2a1b25]">
          <span className="pointer-events-none absolute -right-7 -top-8 size-24 rounded-full bg-white/55 blur-2xl dark:bg-[#d98da5]/10" />
          <span className="relative flex h-[145px] w-full items-center justify-center"><Image src={image} alt={title} width={1024} height={1024} sizes="(max-width: 640px) 45vw, 30vw" className="h-full w-full object-contain drop-shadow-[0_8px_7px_rgba(65,30,45,0.15)] transition duration-300 group-hover:scale-105" /></span>
          <span className="relative flex min-h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/80 bg-white/75 px-2 text-xs font-extrabold text-[#694452] backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-[#ffe5ec]"><Icon size={15} className="text-[#bd718b]" />{title}</span>
        </Link>)}
      </div>
    </section>
    <footer className="mx-4 flex items-center justify-between border-t border-[#ead9df] px-1 pt-4 text-[10px] text-[#927b85] dark:border-white/10 dark:text-[#c7aeb9]"><span className="font-black tracking-[2px]">NUVERA</span><span>زیبایی در جزئیات مراقبت است.</span></footer>
  </main>;
}

export default function HomePage() {
  return <><DesktopHome /><MobileHome /></>;
}
