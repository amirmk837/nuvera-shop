import { Suspense } from "react";
import { AuthForm } from "@/features/auth/components/auth-form";

export const metadata = { title: "ورود به حساب" };

export default function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ "password-reset"?: string }>;
}) {
  return (
    <Suspense fallback={<AuthForm mode="login" />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({
  searchParams
}: {
  searchParams: Promise<{ "password-reset"?: string }>;
}) {
  const params = await searchParams;

  return (
    <AuthForm
      mode="login"
      passwordReset={params["password-reset"] === "success"}
    />
  );
}
