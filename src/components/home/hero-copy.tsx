import Link from "next/link";
import { ArrowLeft, Sparkles, Heart } from "lucide-react";

type HeroCopyProps = {
  centered?: boolean;
};

export function HeroCopy({ centered = false }: HeroCopyProps) {
  return (
    <section
      className={
        centered
          ? "mx-auto w-full max-w-full text-center [direction:rtl]"
          : "w-full max-w-full text-right [direction:rtl]"
      }
    >
      <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#e9cbd6] bg-white/85 px-2.5 py-1.5 text-[10px] font-extrabold text-[#ad5c78] shadow-sm backdrop-blur-xl sm:px-3 sm:text-[11px] dark:border-[#674454] dark:bg-[#30202a]/90 dark:text-[#f0b5c8]">
        <Sparkles size={14} className="shrink-0" />
        دنیای زیبایی و مراقبت نوورا
      </div>

      <h1 className="mt-4 text-[clamp(1.7rem,5vw,3rem)] font-black leading-[1.42] tracking-tight text-balance text-[#49343e] xl:text-[clamp(2rem,2.7vw,2.9rem)] dark:text-[#fff0f5]">
        زیبایی،
        <br />
        از{" "}
        <span className="bg-gradient-to-l from-[#b75e7c] to-[#df9bad] bg-clip-text text-transparent dark:from-[#f2b7c9] dark:to-[#d88ca7]">
          مراقبت آگاهانه
        </span>
        <br />
        آغاز می‌شود.
      </h1>

      <p
        className={
          centered
            ? "mx-auto mt-3 max-w-[min(100%,42rem)] text-[clamp(.875rem,1.5vw,1rem)] leading-7 text-pretty text-[#806b75] sm:leading-8 dark:text-[#d3bdc7]"
            : "mt-4 max-w-[36ch] text-[clamp(.82rem,.95vw,.95rem)] leading-7 text-pretty text-[#806b75] sm:leading-8 dark:text-[#d3bdc7]"
        }
      >
        دنیایی از محصولات مراقبت پوست، مو و زیبایی؛ برای انتخاب‌هایی آگاهانه‌تر
        و لحظاتی بهتر در مسیر مراقبت از خودت.
      </p>

      <div
        className={
          centered
            ? "mt-5 flex flex-wrap justify-center gap-2.5 sm:gap-3"
            : "mt-6 flex flex-wrap justify-start gap-2.5 sm:gap-3"
        }
      >
        <Link
          href="/shop"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-[#d98da5] to-[#b85e7c] px-4 py-2 text-[13px] font-extrabold text-white shadow-[0_8px_24px_rgba(185,94,124,.3)] transition duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85e7c] sm:px-5 sm:text-sm"
        >
          مشاهده محصولات
          <ArrowLeft size={16} />
        </Link>

        <Link
          href="#categories"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-[#e8cbd5] bg-white/85 px-4 py-2 text-[13px] font-bold text-[#60434f] backdrop-blur-md transition-colors hover:border-[#d7a6b7] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b85e7c] sm:px-5 sm:text-sm dark:border-white/15 dark:bg-[#30232c]/90 dark:text-[#fff0f5]"
        >
          کشف دسته‌بندی‌ها
          <Sparkles size={15} />
        </Link>
      </div>

      <div
        className={
          centered
            ? "mt-4 flex flex-wrap justify-center gap-2 text-[11px] leading-6 text-[#806b75] sm:text-xs dark:text-[#d3bdc7]"
            : "mt-5 flex items-center gap-2 text-[11px] leading-6 text-[#806b75] sm:text-xs dark:text-[#d3bdc7]"
        }
      >
        <Heart size={15} className="text-[#c66f87]" />
        مراقبت از خود، یک انتخاب روزانه است.
      </div>
    </section>
  );
}
