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
          ? "mx-auto mt-6 grid max-w-[520px] grid-cols-3 gap-2 rounded-2xl border border-white/70 bg-white/55 p-3 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/5"
          : "mt-6 flex flex-wrap gap-x-4 gap-y-3 border-t border-[#ead9df] pt-4 dark:border-white/10"
      }
    >
      {features.map(({ icon: Icon, title, sub }) => (
        <div key={title} className="flex items-center justify-center gap-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#f6e5eb] text-[#b66b84] dark:bg-[#513746] dark:text-[#efb5c8]">
            <Icon size={18} />
          </span>

          <span className="flex flex-col">
            <strong className="text-[10px] font-extrabold sm:text-[11px]">
              {title}
            </strong>
            <span className="text-[9px] text-[var(--muted)] sm:text-[10px]">
              {sub}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
