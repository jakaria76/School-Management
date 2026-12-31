import type { Metadata } from "next";
import { Amiri, Anek_Bangla, Hind_Siliguri } from "next/font/google";
import { LangProvider } from "@/lib/i18n/provider";
import { getLang } from "@/lib/i18n/server";
import "./globals.css";

const heading = Anek_Bangla({ subsets: ["bengali", "latin"], variable: "--font-heading" });
const body = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600"], variable: "--font-body" });
// Arabic verses only, so it is fetched when a page needs it.
const arabic = Amiri({ subsets: ["arabic"], weight: "400", variable: "--font-amiri", preload: false });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: "School Management",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const words = lang === "en" ? (await import("@/lib/i18n/en-site")).site : null;
  return (
    <html lang={lang} data-scroll-behavior="smooth" className={`${heading.variable} ${body.variable} ${arabic.variable}`}>
      {/* Browser extensions add attributes to <body> before React loads; this ignores only those. */}
      <body className="font-sans antialiased" suppressHydrationWarning><LangProvider lang={lang} words={words}>{children}</LangProvider></body>
    </html>
  );
}
