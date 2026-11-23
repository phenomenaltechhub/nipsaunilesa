import type { Metadata } from "next";
import Script from "next/script";
import GuidedTour from "./components/guided-tour";
import { StructuredData, siteStructuredData } from "./components/seo-json-ld";
import { defaultSocialImage, siteUrl } from "./seo";
import "./globals.css";

const isPreview = process.env.NIPSA_PREVIEW === '1';
const GA_MEASUREMENT_ID = "G-BY89T3HT2Z";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  ...(isPreview ? { robots: { index: false, follow: false } } : {}),
  title: {
    template: isPreview ? "[Preview] %s | NIPSA UNILESA" : "%s | NIPSA UNILESA",
    default: isPreview ? "NIPSA UNILESA · Preview" : "NIPSA UNILESA",
  },
  description:
    "A student network for pharmacology learning, events and community at the University of Ilesa.",
  openGraph: {
    title: "NIPSA UNILESA",
    description:
      "A student network for pharmacology learning, events and community at the University of Ilesa.",
    type: "website",
    locale: "en_NG",
    siteName: "NIPSA UNILESA",
    images: [{ url: defaultSocialImage, alt: "NIPSA University of Ilesa logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NIPSA UNILESA",
    description:
      "A student network for pharmacology learning, events and community at the University of Ilesa.",
    images: [defaultSocialImage],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        {isPreview && <aside className="phase1-preview-notice" aria-label="Phase 1 preview notice">Phase 1 review preview · Not the live NIPSA website · <a href="https://nipsaunilesa.com.ng">Visit the official website</a></aside>}
        <StructuredData data={siteStructuredData} />
        {!isPreview && <>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        </>}
        <GuidedTour />
        <div className="site-watermark" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- Static export uses CSS-sized native images; preserve existing rendering without an image service. */}
          <img className="site-watermark-logo" src="/nipsa-logo.png" alt="" />
        </div>
        {children}
      </body>
    </html>
  );
}
