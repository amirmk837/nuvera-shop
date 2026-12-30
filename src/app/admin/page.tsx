import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Store } from "lucide-react";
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
    <main className="min-h-dvh bg-[var(--background)] p-5">
      <div className="mx-auto h-64 max-w-4xl animate-pulse rounded-3xl bg-[var(--surface)]" />
    </main>
  );
}

async function AdminHome() {
  const admin = await requireUser();

  if (admin.role !== "admin") {
    redirect("/account");
  }

  return (
    <main className="min-h-dvh bg-[var(--background)] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 text-sm font-bold text-[var(--muted)] transition hover:text-[var(--primary)]">
            <Store size={17} />
            مشاهده فروشگاه
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-bold text-[var(--primary-dark)]">
            <ShieldCheck size={14} /> مدیر کل
          </span>
        </header>

        <section className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-10">
          <p className="text-xs font-black tracking-[0.2em] text-[var(--primary)]">NUVERA ADMIN</p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">پنل مدیریت</h1>
          <p className="mt-3 text-sm leading-8 text-[var(--muted)]">
            خوش آمدید، {admin.name}. دسترسی مدیریتی شما فعال است.
          </p>

          <div className="mt-8 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--background)] px-5 py-8 text-center">
            <ShieldCheck className="mx-auto text-[var(--primary)]" size={30} />
            <h2 className="mt-3 font-bold">فضای مدیریت آماده توسعه است</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-[var(--muted)]">
              در این مرحله فقط مسیر امن و صفحهٔ ورودی مدیر ساخته شده است. ماژول‌های مدیریت محصولات، سفارش‌ها، کاربران، پرداخت‌ها و تنظیمات در فازهای بعدی به همین پنل اضافه می‌شوند.
            </p>
          </div>

          <div className="mt-6 flex justify-end">
            <Link href="/" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-bold text-white transition hover:bg-[var(--primary-dark)]">
              بازگشت به فروشگاه <ArrowLeft size={15} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
