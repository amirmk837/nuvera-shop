import Image from "next/image";
import Link from "next/link";
import { homeCategories } from "@/features/catalog/data/home-categories";

export function MobileShelf() {
  return (
    <section
      id="categories"
      className="mx-auto w-full max-w-[620px] px-4 pb-8 pt-7 sm:px-6"
    >
      <div className="mb-5 text-center">
        <span className="text-xs font-extrabold tracking-wide text-[#b66b84]">
          EXPLORE NUVERA
        </span>

        <h2 className="mt-2 text-xl font-black text-[#49343e] dark:text-[#fff0f5] sm:text-2xl">
          قفسه‌ی مراقبت نوورا
        </h2>

        <p className="mt-2 text-xs leading-6 text-[#806b75] dark:text-[#d3bdc7]">
          دسته‌ی مورد نظرت را از قفسه انتخاب کن.
        </p>
      </div>

      <div className="relative overflow-hidden rounded-[30px] border-[10px] border-[#e6bdca] bg-gradient-to-br from-[#f8e6eb] via-[#e8c3ce] to-[#c58b9d] p-2 shadow-[0_24px_48px_rgba(104,62,79,.24),inset_0_2px_10px_rgba(255,255,255,.9)] [perspective:1100px] dark:border-[#795064] dark:from-[#563444] dark:via-[#3c2935] dark:to-[#281a24]">
        <div className="pointer-events-none absolute inset-x-2 top-2 z-10 h-1 rounded-full bg-white/80 shadow-[0_0_18px_7px_rgba(255,231,237,.5)] dark:bg-[#e5b4c3]/70" />

        <div className="grid grid-cols-2 overflow-hidden rounded-[16px] border border-white/70 bg-[#f5dce3]/70 shadow-[inset_0_8px_20px_rgba(112,60,78,.15)] dark:border-white/10 dark:bg-[#241821]/60">
          {homeCategories.map(({ slug, title, image, icon: Icon }, index) => (
            <Link
              key={slug}
              href={`/shop?category=${slug}`}
              className={`group relative flex min-h-[190px] flex-col items-center justify-end overflow-hidden bg-gradient-to-b from-[#fffaf8]/95 via-[#f9e9ed]/90 to-[#e9cbd4]/95 px-2 pb-3 pt-2 shadow-[inset_0_8px_15px_rgba(255,255,255,.8),inset_0_-8px_14px_rgba(115,66,85,.12)] dark:from-[#49303e] dark:via-[#392532] dark:to-[#2a1b25] ${
                index % 2 === 0
                  ? "border-l border-[#d6a8b7]/80 dark:border-white/10"
                  : ""
              } ${
                index < 4
                  ? "border-b-[5px] border-b-[#d8aab9] dark:border-b-[#765064]"
                  : ""
              }`}
            >
              <span className="pointer-events-none absolute inset-x-3 top-1 h-1 rounded-full bg-white/80 shadow-[0_0_12px_4px_rgba(255,255,255,.55)] dark:bg-[#dca4b7]/50" />

              <span className="absolute inset-x-1 bottom-14 top-1 flex items-end justify-center">
                <Image
                  src={image}
                  alt={title}
                  width={1024}
                  height={1024}
                  sizes="(max-width: 640px) 44vw, 250px"
                  className="h-full w-full translate-x-[3%] translate-y-0 object-contain object-bottom drop-shadow-[0_9px_8px_rgba(65,30,45,.2)] transition duration-300 group-hover:scale-[1.04]"
                />
              </span>

              <span className="absolute bottom-2 left-[52%] inline-flex min-h-11 max-w-[96%] -translate-x-1/2 items-center justify-center gap-2 rounded-2xl border border-white/95 bg-white/95 px-3 py-2 text-[13px] font-black text-[#694452] shadow-[0_6px_16px_rgba(65,30,45,.18)] backdrop-blur-md dark:border-white/20 dark:bg-[#251821]/95 dark:text-[#ffe5ec]">
                <Icon size={16} className="text-[#bd718b]" />
                {title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
