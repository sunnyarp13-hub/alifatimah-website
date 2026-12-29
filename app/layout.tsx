import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StickyCTA from "@/components/StickyCTA";
import JsonLd from "@/components/JsonLd";
import SiteChrome from "@/components/SiteChrome";
import { PRICING, SITE } from "@/lib/site";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});
const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Alifatimah Islamic Wedding Organizer | Intimate Wedding Islami",
    template: "%s | Alifatimah Islamic Wedding Organizer",
  },
  description:
    `${SITE.tagline} Intimate wedding Islami${PRICING.show && PRICING.verified ? ` mulai ${PRICING.amount}` : ""} untuk 100 pax bersama Alifatimah Islamic Wedding Organizer. Daftar Wedding Showcase, terbatas untuk 5 pasangan.`,
  openGraph: {
    title: "Alifatimah Islamic Wedding Organizer",
    description: `${SITE.tagline} Intimate wedding Islami${PRICING.show && PRICING.verified ? ` mulai ${PRICING.short}` : ""}.`,
    type: "website",
    locale: "id_ID",
    images: [{ url: "/images/hero-poster.jpg", width: 900, height: 900 }],
  },
  twitter: { card: "summary_large_image", images: ["/images/hero-poster.jpg"] },
  icons: { icon: "/images/logo.jpg" },
};

export const viewport: Viewport = { themeColor: "#170a1c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <JsonLd />
        <SiteChrome><Header /></SiteChrome>
        <main>{children}</main>
        <SiteChrome>
          <Footer />
          <StickyCTA />
        </SiteChrome>
      </body>
    </html>
  );
}
