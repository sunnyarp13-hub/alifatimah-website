import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

const routes = ["", "/tentang", "/paket", "/showcase", "/undangan", "/shaf", "/faq", "/kontak"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({
    url: `${SITE.url}${r}`,
    priority: r === "" ? 1 : 0.7,
  }));
}
