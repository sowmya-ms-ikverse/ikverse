/**
 * Sitemap Generation Utilities
 * Use these utilities to generate sitemap.xml files for better SEO
 */

interface SitemapURL {
  loc: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
}

interface SitemapImage {
  loc: string;
  title?: string;
  caption?: string;
  geo_location?: string;
  license?: string;
}

/**
 * Generate XML for a single URL entry in sitemap
 */
export const generateSitemapURLXML = (url: SitemapURL): string => {
  return `  <url>
    <loc>${escapeXML(url.loc)}</loc>
    ${url.lastmod ? `<lastmod>${url.lastmod}</lastmod>` : ""}
    ${url.changefreq ? `<changefreq>${url.changefreq}</changefreq>` : ""}
    ${url.priority !== undefined ? `<priority>${url.priority}</priority>` : ""}
  </url>`;
};

/**
 * Generate complete sitemap XML
 */
export const generateSitemapXML = (urls: SitemapURL[]): string => {
  const urlEntries = urls.map(generateSitemapURLXML).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;
};

/**
 * Generate sitemap index XML (for multiple sitemaps)
 */
export const generateSitemapIndexXML = (
  sitemaps: Array<{ loc: string; lastmod?: string }>
): string => {
  const entries = sitemaps
    .map(
      (sitemap) =>
        `  <sitemap>
    <loc>${escapeXML(sitemap.loc)}</loc>
    ${sitemap.lastmod ? `<lastmod>${sitemap.lastmod}</lastmod>` : ""}
  </sitemap>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>`;
};

/**
 * Default sitemap URLs for ikVerse.ai
 */
export const DEFAULT_SITEMAP_URLS: SitemapURL[] = [
  {
    loc: "https://ikverse.app",
    changefreq: "monthly",
    priority: 1.0,
  },
  {
    loc: "https://ikverse.app/estimator",
    changefreq: "weekly",
    priority: 0.9,
  },
  {
    loc: "https://ikverse.app/projects",
    changefreq: "weekly",
    priority: 0.8,
  },
  {
    loc: "https://ikverse.app/designers",
    changefreq: "weekly",
    priority: 0.8,
  },
  {
    loc: "https://ikverse.app/about",
    changefreq: "monthly",
    priority: 0.7,
  },
  {
    loc: "https://ikverse.app/contact",
    changefreq: "monthly",
    priority: 0.7,
  },
  {
    loc: "https://ikverse.app/blog",
    changefreq: "daily",
    priority: 0.8,
  },
];

/**
 * Escape special characters in XML
 */
const escapeXML = (str: string): string => {
  const xmlChars: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
  };

  return str.replace(/[&<>"']/g, (char) => xmlChars[char]);
};

/**
 * Generate RSS feed for blog
 */
export const generateRSSFeed = (
  articles: Array<{
    title: string;
    description: string;
    link: string;
    pubDate: Date;
    author?: string;
    image?: string;
  }>
): string => {
  const items = articles
    .map(
      (article) =>
        `    <item>
      <title>${escapeXML(article.title)}</title>
      <description>${escapeXML(article.description)}</description>
      <link>${escapeXML(article.link)}</link>
      <pubDate>${article.pubDate.toUTCString()}</pubDate>
      ${article.author ? `<author>${escapeXML(article.author)}</author>` : ""}
      ${
        article.image
          ? `<image>
        <url>${escapeXML(article.image)}</url>
        <title>${escapeXML(article.title)}</title>
        <link>${escapeXML(article.link)}</link>
      </image>`
          : ""
      }
    </item>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>ikVerse.ai Blog</title>
    <link>https://ikverse.app/blog</link>
    <description>Latest articles on interior design and AI-powered estimation</description>
    <language>en-us</language>
    <atom:link href="https://ikverse.app/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;
};
