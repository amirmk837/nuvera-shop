import Image from "next/image";
import { HomeHeader } from "@/components/home/home-header";
import { HeroCopy } from "@/components/home/hero-copy";
import { HomeFeatures } from "@/components/home/home-features";
import { DesktopCategories } from "@/components/home/desktop-categories";

export function DesktopHome() {
  return (
    <main className="relative hidden min-h-dvh overflow-hidden bg-[#fff9f4] dark:bg-[#29151f] xl:block">
      <HomeHeader />

      <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
        <div
          className="relative aspect-[1672/941] w-[min(100vw,177.6833dvh)] shrink-0"
          dir="ltr"
        >
          <Image
            src="/backgrounds/homepage-light.png"
            alt=""
            fill
            priority
            sizes="100vw"
            aria-hidden="true"
            className="object-contain dark:hidden"
          />

          <Image
            src="/backgrounds/homepage-dark.png"
            alt=""
            fill
            sizes="100vw"
            aria-hidden="true"
            className="hidden object-contain dark:block"
          />

          <div className="nuvera-lighting" aria-hidden="true">
            <span className="nuvera-lighting__ambient nuvera-lighting__ambient--wall" />
            <span className="nuvera-lighting__ambient nuvera-lighting__ambient--arch" />
            <span className="nuvera-lighting__sweep" />
            <span className="nuvera-lighting__reflection" />
            <span className="nuvera-lighting__edge" />

            <span className="nuvera-lighting__spill nuvera-lighting__spill--one" />
            <span className="nuvera-lighting__spill nuvera-lighting__spill--two" />
            <span className="nuvera-lighting__spill nuvera-lighting__spill--three" />
            <span className="nuvera-lighting__spill nuvera-lighting__spill--four" />
            <span className="nuvera-lighting__spill nuvera-lighting__spill--five" />
            <span className="nuvera-lighting__spill nuvera-lighting__spill--six" />

            <span className="nuvera-lighting__led nuvera-lighting__led--one" />
            <span className="nuvera-lighting__led nuvera-lighting__led--two" />
            <span className="nuvera-lighting__led nuvera-lighting__led--three" />
            <span className="nuvera-lighting__led nuvera-lighting__led--four" />
            <span className="nuvera-lighting__led nuvera-lighting__led--five" />
            <span className="nuvera-lighting__led nuvera-lighting__led--six" />

            <span className="nuvera-lighting__floor" />
          </div>

          <div className="desktop-home-hero absolute left-[3.2%] top-[22%] z-30 w-[min(31%,420px)]">
            <HeroCopy />
            <HomeFeatures />
          </div>

          <DesktopCategories />
        </div>
      </div>

      <footer className="absolute bottom-0 left-1/2 z-40 flex min-h-8 w-[calc(100%-48px)] max-w-[1380px] -translate-x-1/2 items-center justify-between text-[10px] text-[#927b85] dark:text-[#c7aeb9]">
        <span className="font-black tracking-[2px]">NUVERA</span>
        <span>زیبایی در جزئیات مراقبت است.</span>
      </footer>
    </main>
  );
}
