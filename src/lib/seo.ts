import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { getSiteUrl } from "@/lib/site-config";

export const siteName = `${profile.name} · Portfolio`;
export const homeTitle = `${profile.name} · Software, AI & Data Portfolio`;
export const homeDescription = `${profile.name}’s portfolio of software, AI, machine learning, and data engineering projects, with technical skills and certifications.`;

const socialImage = {
  url: "/portfolio-share.jpg",
  width: 1200,
  height: 630,
  alt: `${profile.name} · Software, AI & Data`,
};

export function getPageMetadata({ path, title, description }: {
  path: string;
  title?: string;
  description: string;
}): Metadata {
  const origin = getSiteUrl();
  const url = origin ? new URL(path, origin).href : undefined;
  const socialTitle = title ? `${title} · ${profile.name}` : homeTitle;
  const images = origin ? [socialImage] : undefined;

  return {
    title: title ?? { absolute: homeTitle },
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { type: "website", siteName, url, title: socialTitle, description, images },
    twitter: { card: images ? "summary_large_image" : "summary", title: socialTitle, description, images },
  };
}
