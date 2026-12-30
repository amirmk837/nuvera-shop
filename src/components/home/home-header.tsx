import Link from "next/link";
import { ShoppingBag, UserRound } from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export function HomeHeader() {
  return (
    <header className="relative z-50 mx-auto w-[calc(100%-24px)] max-w-[1380px] pt-3 sm:w-[calc(100%-40px)] sm:pt-5 xl:absolute xl:left-1/2 xl:top-4 xl:w-[calc(100%-48px)] xl:-translate-x-1/2 xl:pt-0">
      <div className="flex min-h-[58px] items-center justify-between gap-3 rounded-[20px] border border-white/70 bg-white/80 px-3 shadow-[0_12px_40px_rgba(80,40,55,.12)] backdrop-blur-2xl sm:min-h-[68px] sm:rounded-[24px] sm:px-6 dark:border-white/10 dark:bg-[#251821]/85">
        <Link
          href="/"
          aria-label="صفحه اصلی نوورا"
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#edbdca] to-[#b96380] text-xl font-black text-white">
            ن
          </span>
          <span className="text-[22px] font-black tracking-[-1.5px] text-[#513642] dark:text-[#fff0f5]">
            nuvera
          </span>
        </Link>

        <nav
          aria-label="منوی اصلی"
          className="hidden items-center gap-6 text-xs font-bold text-[#806b75] xl:flex dark:text-[#d4bac5]"
        >
          <Link href="/shop">فروشگاه</Link>
          <Link href="/shop?category=skin-face">مراقبت پوست</Link>
          <Link href="/shop?category=hair">مراقبت مو</Link>
          <Link href="/shop?category=body">مراقبت بدن</Link>
          <Link href="/shop?category=makeup">آرایشی</Link>
          <Link href="/shop?category=hygiene">بهداشتی</Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#ead5dd] bg-white/80 px-3 text-xs font-bold text-[#684653] transition hover:border-[#c66f87] dark:border-white/10 dark:bg-white/5 dark:text-[#f6dce5]"
          >
            <UserRound size={16} />
            ورود
          </Link>
          <Link
            href="/shop"
            aria-label="ورود به فروشگاه"
            className="grid size-10 place-items-center rounded-xl border border-[#ead5dd] bg-white/80 text-[#684653] dark:border-white/10 dark:bg-white/5 dark:text-[#f6dce5]"
          >
            <ShoppingBag size={18} />
          </Link>
        </div>
      </div>

      <nav
        aria-label="دسته‌بندی محصولات"
        className="scrollbar-none mt-2 flex gap-5 overflow-x-auto rounded-2xl border border-white/60 bg-white/70 px-4 py-2.5 text-[11px] font-bold text-[#806b75] backdrop-blur-xl xl:hidden dark:border-white/10 dark:bg-[#251821]/80 dark:text-[#e3cbd5]"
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
