import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { Providers } from "@/components/shared/providers";
import { ThemeProvider } from "@/components/shared/theme-provider";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-bg text-text-primary">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />
        <ThemeProvider>
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
