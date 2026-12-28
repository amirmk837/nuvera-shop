import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/theme-provider";

export const metadata: Metadata = {
  metadataBase: new URL("https://nuvera.ir"),
  title: {
    default: "نوورا | داروخانه مجازی پوست و مو",
    template: "%s | نوورا",
  },
  description:
    "خرید محصولات مراقبت پوست، مو و زیبایی از فروشگاه اینترنتی نوورا.",
  applicationName: "Nuvera",
  appleWebApp: {
    capable: true,
    title: "نوورا",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f8f6" },
    { media: "(prefers-color-scheme: dark)", color: "#101719" },
  ],
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
