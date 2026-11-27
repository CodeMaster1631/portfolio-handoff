import type { MetadataRoute } from "next";
import { projectPath, projects } from "@/content/projects";
import { getSiteUrl } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getSiteUrl();
  if (!origin) return [];

  return ["/", "/work", ...projects.map(projectPath)].map((path) => ({
    url: new URL(path, origin).href,
  }));
}
