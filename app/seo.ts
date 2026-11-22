import {approvedPage} from "./page-content";
import type { Metadata } from "next";

export const siteUrl = "https://nipsaunilesa.com.ng";
export const defaultSocialImage = "/unilesa-logo.png";

export function absoluteSiteUrl(path: string) {
  return path === "/" ? siteUrl : new URL(path, siteUrl).toString();
}

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  image?: string;
  imageAlt?: string;
};

export function createPageMetadata({
  title,
  description,
  path,
  type = "website",
  image = defaultSocialImage,
  imageAlt = "NIPSA University of Ilesa logo",
}: PageMetadataOptions): Metadata {
  const editorial=approvedPage(path);
  if(editorial){title=editorial.seo.title;description=editorial.seo.description;}
  return {
    title,
    description,
    alternates: {
      canonical: absoluteSiteUrl(path),
    },
    openGraph: {
      title,
      description,
      url: absoluteSiteUrl(path),
      siteName: "NIPSA UNILESA",
      type,
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
