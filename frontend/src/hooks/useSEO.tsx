import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SEOConfig, generateSEOConfig } from "@/lib/seo";

/**
 * Hook to manage SEO meta tags dynamically
 * Updates title, meta tags, and canonical URL based on the current page
 */
export const useSEO = (customConfig?: Partial<SEOConfig>) => {
  const location = useLocation();

  useEffect(() => {
    // Generate SEO config for current page
    const seoConfig = generateSEOConfig(location.pathname, customConfig);

    // Update document title
    document.title = seoConfig.title;

    // Update or create meta tags
    updateMetaTag("description", seoConfig.description);
    updateMetaTag("keywords", seoConfig.keywords?.join(", ") || "");
    updateMetaTag("author", seoConfig.author || "");
    updateMetaTag("robots", seoConfig.robots || "index, follow");
    updateMetaTag("viewport", seoConfig.viewport || "");

    // Update Open Graph tags
    updateMetaTag("og:title", seoConfig.title, "property");
    updateMetaTag("og:description", seoConfig.description, "property");
    updateMetaTag("og:type", seoConfig.ogType || "website", "property");
    updateMetaTag("og:image", seoConfig.ogImage || "", "property");
    updateMetaTag("og:url", seoConfig.canonical || window.location.href, "property");

    // Update Twitter Card tags
    updateMetaTag("twitter:card", seoConfig.twitterCard || "summary_large_image");
    updateMetaTag("twitter:title", seoConfig.title);
    updateMetaTag("twitter:description", seoConfig.description);
    updateMetaTag("twitter:image", seoConfig.ogImage || "");

    // Update canonical URL
    updateCanonicalTag(seoConfig.canonical || window.location.href);

    // Update language attribute
    document.documentElement.lang = "en";
  }, [location.pathname, customConfig]);
};

/**
 * Helper function to update or create meta tags
 */
const updateMetaTag = (
  name: string,
  content: string,
  attribute: "name" | "property" = "name"
) => {
  if (!content) return;

  let tag = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);

  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, name);
    document.head.appendChild(tag);
  }

  tag.content = content;
};

/**
 * Helper function to update or create canonical link
 */
const updateCanonicalTag = (url: string) => {
  let link = document.querySelector<HTMLLinkElement>("link[rel='canonical']");

  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }

  link.href = url;
};

/**
 * Inject structured data (JSON-LD) into the page
 */
export const useStructuredData = (schema?: Record<string, any> | null) => {
  useEffect(() => {
    if (!schema) return;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [schema]);
};
