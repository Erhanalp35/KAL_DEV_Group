import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import SitePreferencesProvider, {
  type SiteTheme,
} from "@/components/preferences/SitePreferencesProvider";
import type { SiteLocale } from "@/lib/i18n/translations";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KAL DEV",
  description:
    "A professional community for game developers, designers and creators.",
  icons: {
    icon: [{ url: "/logokaldev.jpeg", type: "image/jpeg" }],
    shortcut: "/logokaldev.jpeg",
    apple: "/logokaldev.jpeg",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale: SiteLocale =
    cookieStore.get("kaldev-language")?.value === "tr" ? "tr" : "en";
  const theme: SiteTheme =
    cookieStore.get("kaldev-theme")?.value === "light" ? "light" : "dark";

  return (
    <html
      lang={locale}
      data-locale={locale}
      data-theme={theme}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased ${locale === "en" ? "locale-pending" : ""}`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <SitePreferencesProvider initialLocale={locale} initialTheme={theme}>
          {children}
        </SitePreferencesProvider>
      </body>
    </html>
  );
}
