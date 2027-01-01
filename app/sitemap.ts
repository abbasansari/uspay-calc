import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: {
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }[] = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/rsu-calculator", changeFrequency: "monthly", priority: 0.9 },
    { path: "/s-corp-calculator", changeFrequency: "monthly", priority: 0.9 },
    { path: "/relocation-calculator", changeFrequency: "monthly", priority: 0.9 },
    { path: "/quarterly-tax-calculator", changeFrequency: "monthly", priority: 0.9 },
    { path: "/hourly-rate-calculator", changeFrequency: "monthly", priority: 0.9 },
    { path: "/about", changeFrequency: "yearly", priority: 0.5 },
    { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  ];

  return routes.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }));
}
