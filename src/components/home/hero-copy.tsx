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
          ? "w-full text-center [direction:rtl]"
          : "w-full text-right [direction:rtl]"
      }
    >
      <div className="inline-flex items-center gap-2 rounded-full border border-[#e9cbd6] bg-white/75 px-3 py-1.5 text-[11px] font-extrabold text-[#ad5c78] shadow-sm backdrop-blur-xl dark:border-[#674454] dark:bg-[#30202a]/80 dark:text-[#f0b5c8]">
        <Sparkles size={14} />
        دنیای زیبایی و مراقبت نوورا
      </div>

      <h1 className="mt-4 text-[clamp(27px,2.7vw,46px)] font-black leading-[1.55] tracking-tight text-[#49343e] dark:text-[#fff0f5]">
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
            ? "mx-auto mt-3 max-w-[540px] text-sm leading-8 text-[#806b75] dark:text-[#d3bdc7]"
            : "mt-4 max-w-[430px] text-[13px] leading-8 text-[#806b75] dark:text-[#d3bdc7]"
        }
      >
        دنیایی از محصولات مراقبت پوست، مو و زیبایی؛ برای انتخاب‌هایی آگاهانه‌تر
        و لحظاتی بهتر در مسیر مراقبت از خودت.
      </p>

      <div
        className={
          centered
            ? "mt-5 flex flex-wrap justify-center gap-3"
            : "mt-6 flex flex-wrap justify-start gap-3"
        }
      >
        <Link
          href="/shop"
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-gradient-to-br from-[#d98da5] to-[#b85e7c] px-5 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(185,94,124,.3)] transition hover:-translate-y-1"
        >
          مشاهده محصولات
          <ArrowLeft size={16} />
        </Link>

        <Link
          href="#categories"
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-[#e8cbd5] bg-white/75 px-5 text-sm font-bold text-[#60434f] backdrop-blur-md dark:border-white/15 dark:bg-[#30232c]/75 dark:text-[#fff0f5]"
        >
          کشف دسته‌بندی‌ها
          <Sparkles size={15} />
        </Link>
      </div>

      <div
        className={
          centered
            ? "mt-4 flex justify-center gap-2 text-xs text-[#806b75] dark:text-[#d3bdc7]"
            : "mt-5 flex gap-2 text-xs text-[#806b75] dark:text-[#d3bdc7]"
        }
      >
        <Heart size={15} className="text-[#c66f87]" />
        مراقبت از خود، یک انتخاب روزانه است.
      </div>
    </section>
  );
}
