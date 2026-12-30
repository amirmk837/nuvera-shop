"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";

import { authClient } from "@/lib/auth-client";

export function AuthNav() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  if (isPending) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-16 animate-pulse rounded-xl bg-[#ead5dd]/60 dark:bg-white/10"
      />
    );
  }

  if (!session) {
    return (
      <Link
        href="/login"
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#ead5dd] bg-white/80 px-3 text-xs font-bold text-[#684653] transition hover:border-[#c66f87] dark:border-white/10 dark:bg-white/5 dark:text-[#f6dce5]"
      >
        <UserRound size={16} />
        ورود
      </Link>
    );
  }

  const isAdmin = session.user.role === "admin";

  return (
    <div className="flex items-center gap-2">
      <Link
        href={isAdmin ? "/admin" : "/account"}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#ead5dd] bg-white/80 px-3 text-xs font-bold text-[#684653] transition hover:border-[#c66f87] dark:border-white/10 dark:bg-white/5 dark:text-[#f6dce5]"
      >
        {isAdmin ? <ShieldCheck size={16} /> : <UserRound size={16} />}
        {isAdmin ? "پنل مدیریت" : "حساب من"}
      </Link>
      <button
        type="button"
        onClick={() => void handleSignOut()}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#ead5dd] bg-white/70 px-3 text-xs font-bold text-[#806b75] transition hover:border-[#c66f87] dark:border-white/10 dark:bg-white/5 dark:text-[#d4bac5]"
      >
        <LogOut size={15} />
        خروج
      </button>
    </div>
  );
}
