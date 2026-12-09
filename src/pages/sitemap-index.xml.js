
export function GET() {
  const lastMod = new Date().toISOString().split('T')[0];
  const sitemapXML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://christianjtr.github.io/en/</loc>
    <lastmod>${lastMod}</lastmod>
  </url>
  <url>
    <loc>https://christianjtr.github.io/es/</loc>
    <lastmod>${lastMod}</lastmod>
  </url>
  <url>
    <loc>https://christianjtr.github.io/fr/</loc>
    <lastmod>${lastMod}</lastmod>
  </url>
</urlset>`;
  return new Response(sitemapXML, {
    headers: { 'Content-Type': 'application/xml' }
  });
}
