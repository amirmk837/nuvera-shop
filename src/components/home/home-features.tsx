import { ShieldCheck, Truck, HeartHandshake } from "lucide-react";

type HomeFeaturesProps = {
  mobile?: boolean;
};

const features = [
  {
    icon: ShieldCheck,
    title: "خرید مطمئن",
    sub: "تجربه خرید امن",
  },
  {
    icon: Truck,
    title: "ارسال سریع",
    sub: "به سراسر ایران",
  },
  {
    icon: HeartHandshake,
    title: "پشتیبانی همراه",
    sub: "در کنار شما",
  },
];

export function HomeFeatures({ mobile = false }: HomeFeaturesProps) {
  return (
    <div
      className={
        mobile
          ? "mx-auto mt-6 grid w-full max-w-[520px] grid-cols-3 gap-1.5 rounded-2xl border border-white/80 bg-white/70 p-2.5 shadow-[0_10px_28px_rgba(90,48,64,0.08)] backdrop-blur-md sm:gap-2 sm:p-3 dark:border-white/10 dark:bg-white/5"
          : "mt-6 flex flex-wrap gap-x-4 gap-y-3 border-t border-[#ead9df] pt-4 dark:border-white/10"
      }
    >
      {features.map(({ icon: Icon, title, sub }) => (
        <div key={title} className={mobile ? "flex min-w-0 min-h-[78px] flex-col items-center justify-center gap-1 text-center sm:min-h-0 sm:flex-row sm:gap-2 sm:text-right" : "flex min-w-0 items-center gap-2"}>
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#f6e5eb] text-[#b66b84] sm:size-9 dark:bg-[#513746] dark:text-[#efb5c8]">
            <Icon size={18} />
          </span>

          <span className="flex min-w-0 flex-col text-center sm:text-right">
            <strong className="break-words text-[10px] font-extrabold leading-4 sm:text-[11px]">
              {title}
            </strong>
            <span className="break-words text-[9px] leading-4 text-[var(--muted)] sm:text-[10px]">
              {sub}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
