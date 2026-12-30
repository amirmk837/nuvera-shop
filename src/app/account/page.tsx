import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, Package, ShieldCheck, UserRound } from "lucide-react";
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
      <div className="h-36 rounded-2xl bg-[var(--surface)]" />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="h-28 rounded-2xl bg-[var(--surface)]" />
        <div className="h-28 rounded-2xl bg-[var(--surface)]" />
        <div className="h-28 rounded-2xl bg-[var(--surface)]" />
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

  const cards = [
    {
      href: "/account/profile",
      icon: UserRound,
      title: "اطلاعات شخصی",
      description: "نام و شماره همراه",
      accent: "مشاهده و ویرایش",
    },
    {
      href: "/account/addresses",
      icon: MapPin,
      title: "نشانی‌های من",
      description: `${addressSummary?.total ?? 0} نشانی ذخیره‌شده`,
      accent: "مدیریت نشانی‌ها",
    },
    {
      href: "/account/orders",
      icon: Package,
      title: "سفارش‌های من",
      description: "پیگیری خریدها و وضعیت سفارش",
      accent: "مشاهده سفارش‌ها",
    },
  ];

  return (
    <div className="grid gap-5">
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
        <p className="text-xs font-bold tracking-[0.16em] text-[var(--primary)]">MY NUVERA</p>
        <h1 className="mt-2 text-2xl font-black sm:text-3xl">سلام {session.user.name}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--muted)]">
          از اینجا می‌توانید اطلاعات شخصی، نشانی‌های ارسال، سفارش‌ها و امنیت حساب خود را مدیریت کنید.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--primary-dark)]">
            <ShieldCheck size={14} />
            حساب مشتری
          </span>
          <span className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)]" dir="ltr">
            {session.user.email}
          </span>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ href, icon: Icon, title, description, accent }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--primary)] hover:shadow-lg hover:shadow-[var(--primary)]/5"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-[var(--surface-soft)] text-[var(--primary)]">
              <Icon size={20} />
            </span>
            <h2 className="mt-4 font-bold">{title}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{description}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary-dark)]">
              {accent} <ArrowLeft size={14} className="transition group-hover:-translate-x-1" />
            </span>
          </Link>
        ))}
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 font-bold">
            <ShieldCheck size={18} className="text-[var(--primary)]" />
            امنیت حساب
          </div>
          <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
            نشست‌های فعال و رمز عبور خود را مدیریت کنید.
          </p>
        </div>
        <Link href="/account/security" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 text-xs font-bold transition hover:border-[var(--primary)]">
          تنظیمات امنیتی <ArrowLeft size={14} />
        </Link>
      </section>
    </div>
  );
}
