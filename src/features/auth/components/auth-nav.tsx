"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut, ShieldCheck, UserRound } from "lucide-react";

import { authClient } from "@/lib/auth-client";

const actionClass =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--foreground)] shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--primary)] hover:bg-[var(--surface-soft)] hover:text-[var(--primary-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)] disabled:translate-y-0 disabled:cursor-wait disabled:opacity-60";

export function AuthNav() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError(false);
    try {
      const result = await authClient.signOut();
      if (result.error) {
        setSignOutError(true);
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  }

  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-20 animate-pulse rounded-xl bg-[var(--surface-soft)]"
      />
    );
  }

  if (!session) {
    return (
      <Link href="/login" aria-label="ورود به حساب کاربری" className={actionClass + " px-2.5 sm:px-3"}>
        <UserRound size={16} className="shrink-0" />
        <span className="hidden sm:inline">ورود</span>
      </Link>
    );
  }

  const isAdmin = session.user.role === "admin";

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Link href={isAdmin ? "/admin" : "/account"} aria-label={isAdmin ? "ورود به پنل مدیریت" : "ورود به حساب کاربری"} className={actionClass + " px-2.5 sm:px-3"}>
        {isAdmin ? <ShieldCheck size={16} className="shrink-0" /> : <UserRound size={16} className="shrink-0" />}
        <span className="hidden sm:inline">{isAdmin ? "پنل مدیریت" : "حساب من"}</span>
      </Link>
      <button
        type="button"
        onClick={() => void handleSignOut()}
        disabled={signingOut}
        aria-label="خروج از حساب کاربری"
        className={actionClass + " px-2.5"}
      >
        {signingOut ? <LoaderCircle size={16} className="animate-spin" /> : <LogOut size={15} />}
        <span className="hidden sm:inline">{signingOut ? "در حال خروج..." : "خروج"}</span>
      </button>
      {signOutError && <span role="alert" className="sr-only">خروج انجام نشد. دوباره تلاش کنید.</span>}
    </div>
  );
}
