import type { MetadataRoute } from "next";
import { SITE_URL } from "@/shared/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/login", "/register"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
