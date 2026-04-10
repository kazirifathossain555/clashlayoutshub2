import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ConsentBanner } from "@/components/ads/ConsentBanner";

export const metadata: Metadata = {
  title: {
    default: "ClashLayoutsHub — Best Clash of Clans Base Layouts 2026",
    template: "%s | ClashLayoutsHub",
  },
  description: "Browse 1,000+ verified Clash of Clans base layouts for every Town Hall level (TH3–TH18). War bases, farming bases, trophy pushing & more. Updated for 2026.",
  keywords: ["clash of clans", "base layouts", "coc bases", "town hall bases", "war base", "farming base"],
  authors: [{ name: "ClashLayoutsHub" }],
  creator: "ClashLayoutsHub",
  publisher: "ClashLayoutsHub",
  metadataBase: new URL("https://clashlayoutshub.com"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://clashlayoutshub.com",
    siteName: "ClashLayoutsHub",
    title: "ClashLayoutsHub — Best CoC Base Layouts 2026",
    description: "Find and copy the best Clash of Clans base layouts for TH3–TH18. Verified, ranked by health score.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ClashLayoutsHub — Best CoC Base Layouts 2026",
    description: "Find and copy the best Clash of Clans base layouts for TH3–TH18.",
    creator: "@ClashLayoutsHub",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <Providers>
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <ConsentBanner />
        </Providers>
      </body>
    </html>
  );
}
