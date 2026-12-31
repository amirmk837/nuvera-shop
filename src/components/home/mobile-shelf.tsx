import Image from "next/image";
import Link from "next/link";
import { homeCategories } from "@/features/catalog/data/home-categories";

export function MobileShelf() {
  return (
    <section
      id="categories"
      className="mx-auto w-full max-w-[620px] px-3 pb-8 pt-7 sm:px-6"
    >
      <div className="mb-5 text-center">
        <span className="text-xs font-extrabold tracking-wide text-[#b66b84]">
          EXPLORE NUVERA
        </span>

        <h2 className="mt-2 text-[clamp(1.2rem,4vw,1.65rem)] font-black leading-[1.45] tracking-tight text-balance text-[#49343e] dark:text-[#fff0f5]">
          قفسه‌ی مراقبت نوورا
        </h2>

        <p className="mt-2 text-[11px] leading-6 text-pretty text-[#806b75] sm:text-xs dark:text-[#d3bdc7]">
          دسته‌ی مورد نظرت را از قفسه انتخاب کن.
        </p>
      </div>

      <div className="relative overflow-hidden rounded-[24px] border-[8px] border-[#e6bdca] bg-gradient-to-br from-[#f8e6eb] via-[#e8c3ce] to-[#c58b9d] p-1.5 shadow-[0_24px_48px_rgba(104,62,79,.24),inset_0_2px_10px_rgba(255,255,255,.9)] [perspective:1100px] sm:rounded-[30px] sm:border-[10px] sm:p-2 dark:border-[#795064] dark:from-[#563444] dark:via-[#3c2935] dark:to-[#281a24]">
        <div className="pointer-events-none absolute inset-x-2 top-2 z-10 h-1 rounded-full bg-white/80 shadow-[0_0_18px_7px_rgba(255,231,237,.5)] dark:bg-[#e5b4c3]/70" />

        <div className="grid min-w-0 grid-cols-2 overflow-hidden rounded-[14px] border border-white/70 bg-[#f5dce3]/70 shadow-[inset_0_8px_20px_rgba(112,60,78,.15)] sm:rounded-[16px] dark:border-white/10 dark:bg-[#241821]/60">
          {homeCategories.map(({ slug, title, image, icon: Icon }, index) => (
            <Link
              key={slug}
              href={`/shop?category=${slug}`}
              className={`group relative flex min-w-0 min-h-[clamp(180px,45vw,238px)] flex-col items-center justify-end overflow-hidden bg-gradient-to-b from-[#fffaf8]/95 via-[#f9e9ed]/90 to-[#e9cbd4]/95 px-1.5 pb-3 pt-2 shadow-[inset_0_8px_15px_rgba(255,255,255,.8),inset_0_-8px_14px_rgba(115,66,85,.12)] sm:min-h-[230px] sm:px-2 dark:from-[#49303e] dark:via-[#392532] dark:to-[#2a1b25] ${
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

              <span className="absolute inset-x-1 bottom-[4.25rem] top-1 flex items-end justify-center">
                <Image
                  src={image}
                  alt={title}
                  width={1024}
                  height={1024}
                  sizes="(max-width: 640px) 44vw, 250px"
                  className="h-full w-full object-contain object-bottom drop-shadow-[0_9px_8px_rgba(65,30,45,.2)] transition duration-300 group-hover:scale-[1.03]"
                />
              </span>

              <span className="absolute bottom-2 left-1/2 z-10 inline-flex min-h-11 w-[calc(100%-12px)] -translate-x-1/2 items-center justify-center gap-1.5 rounded-xl border border-white/95 bg-white/95 px-2 py-2 text-[11px] font-black leading-5 text-[#694452] shadow-[0_6px_16px_rgba(65,30,45,.18)] backdrop-blur-md sm:gap-2 sm:rounded-2xl sm:px-3 sm:text-[13px] dark:border-white/20 dark:bg-[#251821]/95 dark:text-[#ffe5ec]">
                <Icon size={15} className="shrink-0 text-[#bd718b] sm:size-4" />
                {title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
