/**
 * SEO Configuration and Utilities
 */

export interface SEOConfig {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: string;
  keywords?: string[];
  author?: string;
  robots?: string;
  viewport?: string;
}

export const DEFAULT_SEO_CONFIG: SEOConfig = {
  title: "ikVerse.ai - AI-Powered Interior Design Estimator",
  description:
    "AI-powered interior design platform with price estimation, modular furniture planning, and expert design recommendations powered by Interiorkaro",
  canonical: "https://ikverse.app",
  ogType: "website",
  twitterCard: "summary_large_image",
  keywords: [
    "interior design",
    "interior design estimator",
    "price calculator",
    "modular furniture",
    "home design",
    "design cost",
    "interior planning",
    "furniture cost",
    "ikVerse",
    "Interiorkaro",
  ],
  author: "ikVerse - Interiorkaro",
  robots: "index, follow",
  viewport: "width=device-width, initial-scale=1.0",
};

export const PAGE_SEO_CONFIGS: Record<string, SEOConfig> = {
  "/": {
    title: "ikVerse.ai - AI Interior Design & Cost Estimator",
    description:
      "Discover AI-powered interior design solutions with accurate cost estimation. Plan your dream home with ikVerse.ai",
    canonical: "https://ikverse.app",
  },
  "/login": {
    title: "Login - ikVerse.ai",
    description: "Sign in to your ikVerse.ai account to access design tools",
    robots: "noindex, follow",
  },
  "/signup": {
    title: "Sign Up - ikVerse.ai",
    description: "Create a new ikVerse.ai account to get started",
    robots: "noindex, follow",
  },
  "/estimator": {
    title: "Interior Design Estimator - ikVerse.ai",
    description:
      "Use our AI-powered estimator to calculate furniture and interior design costs instantly",
    canonical: "https://ikverse.app/estimator",
  },
  "/dashboard": {
    title: "Dashboard - ikVerse.ai",
    description: "Manage your interior design projects",
    robots: "noindex, follow",
  },
  "/staff": {
    title: "Staff Portal - ikVerse.ai",
    description: "Staff management portal",
    robots: "noindex, follow",
  },
  "/company": {
    title: "Company Dashboard - ikVerse.ai",
    description: "Company management dashboard",
    robots: "noindex, follow",
  },
};

export const generateSEOConfig = (
  pathname: string,
  overrides?: Partial<SEOConfig>
): SEOConfig => {
  const pageSEO = PAGE_SEO_CONFIGS[pathname] || {};
  return {
    ...DEFAULT_SEO_CONFIG,
    ...pageSEO,
    ...overrides,
  };
};

/**
 * Generate structured data for JSON-LD
 */
export const generateOrganizationSchema = () => {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ikVerse",
    url: "https://ikverse.app",
    logo: "https://ikverse.app/logo.png",
    description:
      "AI-powered interior design platform with price estimation and design tools",
    sameAs: [
      "https://twitter.com/ikVerse",
      "https://www.instagram.com/ikverse",
      "https://www.facebook.com/ikverse",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Customer Service",
      email: "support@ikverse.app",
    },
  };
};

export const generateBreadcrumbSchema = (
  breadcrumbs: Array<{ name: string; url: string }>
) => {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
};

export const generateProductSchema = (product: {
  name: string;
  description: string;
  price: number;
  image: string;
  rating?: number;
}) => {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.image,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "INR",
    },
    ...(product.rating && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.rating,
        reviewCount: 1,
      },
    }),
  };
};
