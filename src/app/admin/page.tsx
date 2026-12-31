import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, LayoutDashboard, ShieldCheck, Store } from "lucide-react";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth-session";

export const metadata = { title: "پنل مدیریت" };

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminHome />
    </Suspense>
  );
}

function AdminFallback() {
  return (
    <main className="min-h-dvh bg-[var(--background)] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl animate-pulse">
        <div className="h-16 rounded-2xl bg-[var(--surface)]" />
        <div className="mt-6 h-96 rounded-3xl bg-[var(--surface)]" />
      </div>
    </main>
  );
}

async function AdminHome() {
  const admin = await requireUser();

  if (admin.role !== "admin") {
    redirect("/account");
  }

  return (
    <main className="min-h-dvh bg-[var(--background)] px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 shadow-[0_8px_28px_rgba(90,48,64,0.045)] sm:px-5">
          <Link href="/" className="flex items-center gap-3 transition hover:opacity-80">
            <span className="grid size-11 place-items-center rounded-xl bg-[var(--surface-soft)] text-xl font-black text-[var(--primary)]">ن</span>
            <span>
              <span className="block text-sm font-black tracking-tight">nuvera</span>
              <span className="mt-0.5 block text-[9px] font-bold tracking-[0.18em] text-[var(--muted)]">ADMINISTRATION</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
              <CheckCircle2 size={13} />
              دسترسی فعال
            </span>
            <span className="hidden items-center gap-1.5 rounded-full bg-[var(--surface-soft)] px-3 py-1.5 text-[11px] font-bold text-[var(--primary-dark)] sm:inline-flex">
              <ShieldCheck size={13} />
              مدیر کل
            </span>
          </div>
        </header>

        <section className="relative isolate mt-5 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_14px_44px_rgba(90,48,64,0.06)] sm:p-9">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-[var(--primary)]/8 blur-3xl" />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 max-w-[62ch]">
              <p className="inline-flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-[var(--primary)]">
                <LayoutDashboard size={14} />
                NUVERA ADMIN
              </p>
              <h1 className="mt-3 text-[clamp(1.7rem,3.5vw,2.5rem)] font-black leading-[1.45] tracking-tight text-pretty">پنل مدیریت</h1>
              <p className="mt-3 text-[clamp(.84rem,1vw,.95rem)] leading-7 text-pretty text-[var(--muted)] sm:leading-8">
                خوش آمدید، {admin.name}. دسترسی مدیریتی شما فعال است. فضای مدیریت نوورا از اینجا آغاز می‌شود.
              </p>
            </div>
            <span className="hidden size-16 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)] sm:grid">
              <ShieldCheck size={30} strokeWidth={1.6} />
            </span>
          </div>

          <div className="mt-8 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--background)] px-5 py-9 text-center sm:py-12">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[var(--surface-soft)] text-[var(--primary)]">
              <LayoutDashboard size={26} />
            </span>
            <h2 className="mt-4 text-[clamp(1rem,2vw,1.2rem)] font-black leading-7 text-pretty">فضای مدیریت آمادهٔ توسعه است</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-[var(--muted)]">
              در این مرحله فقط صفحهٔ ورودی امن پنل ساخته شده است. بخش‌های مدیریت محصولات، سفارش‌ها، کاربران، پرداخت‌ها و تنظیمات در مراحل بعد به این فضا اضافه می‌شوند.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
            <span className="text-xs text-[var(--muted)]">واردشده به‌عنوان مدیر کل</span>
            <Link href="/" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-bold text-white shadow-sm shadow-[var(--primary)]/15 transition hover:-translate-y-0.5 hover:bg-[var(--primary-dark)]">
              مشاهده فروشگاه <Store size={16} /> <ArrowLeft size={15} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
