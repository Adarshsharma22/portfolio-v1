import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ThemeScript } from "@/components/theme/ThemeScript";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { MotionProvider } from "@/components/theme/MotionProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { InitialPageLoader } from "@/components/ui/InitialPageLoader";
import { getPublicPortfolioData } from "@/services/public-content.service";
import { getPublicEnv } from "@/lib/env";
import { resolveProductionBaseUrl } from "@/lib/seo";
import { DEFAULT_THEME } from "@/types/theme";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo, profile } = await getPublicPortfolioData();
  const baseUrl = resolveProductionBaseUrl(
    seo.canonicalUrl,
    getPublicEnv().NEXT_PUBLIC_SITE_URL
  );
  const ogImages = seo.ogImage.url
    ? [{ url: seo.ogImage.url, alt: seo.ogImage.alt || seo.defaultTitle }]
    : undefined;

  return {
    ...(baseUrl ? { metadataBase: new URL(baseUrl) } : {}),
    title: {
      default: seo.defaultTitle,
      template: seo.titleTemplate || `%s | ${profile.fullName}`,
    },
    description: seo.metaDescription,
    keywords: seo.keywords,
    ...(baseUrl ? { alternates: { canonical: `${baseUrl}/` } } : {}),
    openGraph: {
      title: seo.defaultTitle,
      description: seo.metaDescription,
      type: "website",
      ...(baseUrl ? { url: `${baseUrl}/` } : {}),
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: {
      card: seo.twitterCard,
      title: seo.defaultTitle,
      description: seo.metaDescription,
      ...(ogImages ? { images: ogImages.map((i) => i.url) } : {}),
    },
    robots: seo.allowIndexing
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const data = await getPublicPortfolioData();
  const initialTheme = data.themeSettings.defaultTheme || DEFAULT_THEME;

  return (
    <html
      lang="en"
      data-theme={initialTheme}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <ThemeScript defaultTheme={initialTheme} />
      </head>
      <body className="min-h-full flex flex-col bg-canvas text-fg-primary">
        <ThemeProvider defaultTheme={initialTheme}>
          <MotionProvider>
            <ToastProvider>
              <InitialPageLoader />
              {children}
            </ToastProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
