import "server-only";

import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth-session";

export async function requireCustomer() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  if (session.user.role === "admin") {
    redirect("/admin");
  }

  return session.user;
}
