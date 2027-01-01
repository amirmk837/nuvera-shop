import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, MapPin, Package, ShieldCheck, UserRound } from "lucide-react";
import { count, eq } from "drizzle-orm";
import { redirect } from "next/navigation";

import { getCurrentSession } from "@/lib/auth-session";
import { db } from "@/lib/db";
import { customerAddress } from "@/lib/db/store-schema";

export const metadata = { title: "حساب کاربری" };

export default function AccountPage() {
  return (
    <Suspense fallback={<OverviewFallback />}>
      <AccountOverview />
    </Suspense>
  );
}

function OverviewFallback() {
  return (
    <div className="grid animate-pulse gap-4">
      <div className="h-48 rounded-2xl bg-[var(--surface)]" />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="h-36 rounded-2xl bg-[var(--surface)]" />
        <div className="h-36 rounded-2xl bg-[var(--surface)]" />
        <div className="h-36 rounded-2xl bg-[var(--surface)]" />
      </div>
    </div>
  );
}

async function AccountOverview() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");
  if (session.user.role === "admin") redirect("/admin");

  const [addressSummary] = await db
    .select({ total: count() })
    .from(customerAddress)
    .where(eq(customerAddress.userId, session.user.id));

  const joinedDate = new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
  }).format(new Date(session.user.createdAt));

  const cards = [
    {
      href: "/account/profile",
      icon: UserRound,
      title: "اطلاعات شخصی",
      description: "نام و شماره همراه خود را مدیریت کنید.",
      accent: "ویرایش اطلاعات",
    },
    {
      href: "/account/addresses",
      icon: MapPin,
      title: "نشانی‌های من",
      description: `${addressSummary?.total ?? 0} نشانی ذخیره‌شده برای ارسال.`,
      accent: "مدیریت نشانی‌ها",
    },
    {
      href: "/account/orders",
      icon: Package,
      title: "سفارش‌های من",
      description: "مشاهده و پیگیری خریدهای خود.",
      accent: "مشاهده سفارش‌ها",
    },
  ];

  return (
    <div className="grid gap-5">
      <section className="relative isolate overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_12px_40px_rgba(90,48,64,0.05)] sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-24 -z-10 size-72 rounded-full bg-[var(--primary)]/8 blur-3xl" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/15 bg-[var(--surface-soft)] px-3 py-1.5 text-[10px] font-black tracking-[0.14em] text-[var(--primary-dark)]">
              <span className="size-1.5 rounded-full bg-[var(--primary)]" />
              MY NUVERA
            </span>
            <h1 className="mt-4 max-w-[24ch] break-words text-[clamp(1.45rem,3vw,2rem)] font-black leading-[1.55] tracking-tight text-pretty">
              سلام، {session.user.name}
            </h1>
            <p className="mt-2 max-w-[62ch] text-[clamp(.84rem,1vw,.95rem)] leading-7 text-pretty text-[var(--muted)] sm:leading-8">
              خوشحالیم که همراه نوورا هستید. از این بخش می‌توانید اطلاعات شخصی، نشانی‌های ارسال و سفارش‌های خود را یکجا مدیریت کنید.
            </p>
          </div>
          <span className="hidden size-16 shrink-0 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)] sm:grid">
            <UserRound size={29} strokeWidth={1.6} />
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--primary-dark)]">
            <ShieldCheck size={14} />
            حساب مشتری
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)]">
            <CalendarDays size={13} />
            عضویت از {joinedDate}
          </span>
          <span className="max-w-full break-all rounded-full border border-[var(--border)] px-3 py-1.5 text-[11px] text-[var(--muted)] sm:text-xs" dir="ltr">
            {session.user.email}
          </span>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3 px-1">
          <div>
            <h2 className="font-black">دسترسی سریع</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">بخش موردنظر خود را انتخاب کنید.</p>
          </div>
          <span className="text-[10px] font-semibold text-[var(--muted)]">ACCOUNT CENTER</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map(({ href, icon: Icon, title, description, accent }) => (
            <Link
              key={href}
              href={href}
              className="group min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_6px_24px_rgba(90,48,64,0.035)] sm:p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--primary)]/50 hover:shadow-[0_14px_32px_rgba(115,66,82,0.09)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)] transition group-hover:scale-105">
                  <Icon size={20} />
                </span>
                <ArrowLeft size={17} className="mt-1 text-[var(--muted)] transition group-hover:-translate-x-1 group-hover:text-[var(--primary)]" />
              </div>
              <h3 className="mt-5 break-words text-[15px] font-black sm:text-base">{title}</h3>
              <p className="mt-1 min-h-12 text-xs leading-6 text-pretty text-[var(--muted)]">{description}</p>
              <span className="mt-4 inline-flex rounded-lg bg-[var(--background)] px-3 py-2 text-[11px] font-bold text-[var(--primary-dark)]">
                {accent}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
            <ShieldCheck size={19} />
          </span>
          <div>
            <h2 className="font-bold">امنیت حساب شما</h2>
            <p className="mt-1 text-xs leading-6 text-[var(--muted)]">
              نشست‌های فعال را بررسی کنید و در صورت نیاز رمز عبور خود را تغییر دهید.
            </p>
          </div>
        </div>
        <Link href="/account/security" className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 text-xs font-bold transition hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] hover:text-[var(--primary-dark)] focus-visible:outline-2 focus-visible:outline-[var(--primary)]">
          تنظیمات امنیتی <ArrowLeft size={14} />
        </Link>
      </section>
    </div>
  );
}
