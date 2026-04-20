import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { I18nInitializer } from "@/components/providers/I18nInitializer";
import { NProgressProvider } from "@/components/providers/NProgressProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const appUrl = new URL(APP_URL);

export const metadata: Metadata = {
  metadataBase: appUrl,
  title: {
    default: "E-Government Service Portal",
    template: "%s | E-Government Service Portal",
  },
  description:
    "Submit and track government service requests online. Easy, fast, and transparent citizen services.",
  keywords: [
    "government services",
    "e-government",
    "citizen services",
    "online request",
    "track application",
  ],
  authors: [{ name: "E-Government Service" }],
  creator: "E-Government Service",
  publisher: "E-Government Service",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_ID",
    url: APP_URL,
    siteName: "E-Government Service Portal",
    title: "E-Government Service Portal",
    description:
      "Submit and track government service requests online. Easy, fast, and transparent citizen services.",
    images: [
      {
        url: `${APP_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "E-Government Service Portal",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "E-Government Service Portal",
    description:
      "Submit and track government service requests online. Easy, fast, and transparent citizen services.",
    images: [`${APP_URL}/og-image.jpg`],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Default language is "en" - matches fallbackLng in i18n configuration
  // For locale-based routing (e.g., /en/, /id/), implement middleware and use [locale] folder structure
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NProgressProvider>
          <I18nInitializer>{children}</I18nInitializer>
        </NProgressProvider>
      </body>
    </html>
  );
}