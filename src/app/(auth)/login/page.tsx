import { AuthForm } from "@/features/auth/components/auth-form";

export const metadata = {
  title: "ورود به حساب",
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
