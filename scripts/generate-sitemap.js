import { writeFileSync } from "fs";

import { SITE_URL, SITEMAP_ROUTES as routes } from "../src/routes.ts";

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${SITE_URL}${route.path}</loc>
    <priority>${route.priority}</priority>
    <changefreq>${route.changeFreq}</changefreq>
  </url>`
  )
  .join("\n")}
</urlset>`;

writeFileSync("public/sitemap.xml", xml);
console.log("✅ sitemap.xml gerado com sucesso!");
