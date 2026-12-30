import { AuthForm } from "@/features/auth/components/auth-form";

export const metadata = { title: "ورود به حساب" };

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ "password-reset"?: string }>;
}) {
  const params = await searchParams;
  return <AuthForm mode="login" passwordReset={params["password-reset"] === "success"} />;
}
