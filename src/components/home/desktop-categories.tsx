import Image from "next/image";
import Link from "next/link";
import { homeCategories } from "@/features/catalog/data/home-categories";

export function DesktopCategories() {
  return (
    <div className="absolute inset-0" dir="ltr">
      {homeCategories.map(({ slug, title, image, icon: Icon, x, y, h }) => (
        <Link
          key={slug}
          href={`/shop?category=${slug}`}
          aria-label={`مشاهده دسته ${title}`}
          className="group absolute z-20 flex flex-col items-center justify-end focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#bd718b]"
          style={{
            left: x,
            top: y,
            width: "15.2%",
            height: h,
          }}
        >
          <span className="absolute inset-x-[2%] bottom-[24%] top-[8%] flex items-end justify-center overflow-visible">
            <Image
              src={image}
              alt={title}
              width={1024}
              height={1024}
              sizes="(min-width: 1280px) 15vw, 1px"
              className="h-full w-full scale-[1.02] object-contain object-bottom drop-shadow-[0_12px_9px_rgba(65,30,45,.2)] transition duration-500 group-hover:-translate-y-1 group-hover:scale-[1.06]"
            />
          </span>

          <span className="absolute bottom-[3%] left-1/2 z-10 inline-flex min-h-9 w-[94%] -translate-x-1/2 items-center justify-center gap-1 rounded-xl border border-white/95 bg-[#fffaf6]/95 px-1.5 py-1.5 text-[clamp(9px,.78vw,13px)] font-black text-[#694452] shadow-[0_5px_14px_rgba(70,35,48,.18)] backdrop-blur-md transition duration-300 group-hover:-translate-y-0.5 group-hover:bg-white dark:border-white/25 dark:bg-[#281720]/95 dark:text-[#ffe5ec] dark:group-hover:bg-[#38232f]">
            <Icon size={14} className="shrink-0" />
            <span className="whitespace-nowrap">{title}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
