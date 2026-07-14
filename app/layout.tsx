import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";

import { Providers } from "@/components/shared/providers";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { isRtl, type Locale } from "@/i18n/locales";
import { themeInitScript } from "@/lib/hooks/theme-script";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Box Intelligence",
  description: "Real-time AI-powered global intelligence platform",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = (await getLocale()) as Locale;
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir={isRtl(locale) ? "rtl" : "ltr"}
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="bg-bg text-text-primary flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <Providers>{children}</Providers>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
