import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

export const metadata = { title: "انتخاب رمز عبور جدید" };

export default async function ResetPasswordPage({
  searchParams
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={token ?? null} />;
}
