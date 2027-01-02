import type { MetadataRoute } from "next";
import { PROGRAMS } from "@/lib/programs";
import { SITE } from "@/lib/site";

const routes = ["", "/tentang", "/paket", "/wedding-kit", "/kalkulator", "/showcase", "/program", ...PROGRAMS.map((p) => p.href), "/tanah-suci", "/halal-trip", "/undangan", "/1shaf", "/faq", "/kontak", "/sakinah-hive"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({
    url: `${SITE.url}${r}`,
    priority: r === "" ? 1 : 0.7,
  }));
}
