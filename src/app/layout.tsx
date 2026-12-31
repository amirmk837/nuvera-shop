import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { CartProvider } from "@/features/cart/cart-provider";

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
    { media: "(prefers-color-scheme: light)", color: "#fffaf9" },
    { media: "(prefers-color-scheme: dark)", color: "#17151a" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          <CartProvider>{children}</CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
