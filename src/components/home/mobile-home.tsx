import { HomeHeader } from "@/components/home/home-header";
import { HeroCopy } from "@/components/home/hero-copy";
import { HomeFeatures } from "@/components/home/home-features";
import { MobileShelf } from "@/components/home/mobile-shelf";

export function MobileHome() {
  return (
    <main className="min-h-dvh overflow-x-clip bg-[radial-gradient(ellipse_at_50%_0%,#f9e3e9_0%,#fffaf8_48%,#fff7f5_100%)] pb-5 dark:bg-[radial-gradient(ellipse_at_50%_0%,#4a2938_0%,#291a24_48%,#1d151b_100%)] xl:hidden">
      <HomeHeader />

      <div className="mx-auto max-w-3xl px-4 pb-2 pt-[clamp(1.75rem,5vw,3rem)] sm:px-5">
        <HeroCopy centered />
        <HomeFeatures mobile />
      </div>

      <MobileShelf />

      <footer className="mx-4 flex items-center justify-between gap-3 border-t border-[#ead9df] px-1 pt-4 text-[9px] text-[#927b85] sm:text-[10px] dark:border-white/10 dark:text-[#c7aeb9]">
        <span className="font-black tracking-[2px]">NUVERA</span>
        <span>زیبایی در جزئیات مراقبت است.</span>
      </footer>
    </main>
  );
}
