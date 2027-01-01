import { AuthForm } from "@/features/auth/components/auth-form";

export const metadata = {
  title: "ثبت‌نام",
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
