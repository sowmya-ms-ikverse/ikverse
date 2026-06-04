/**
 * Example implementation of SEO in your React pages
 * Copy and paste these patterns into your actual page components
 */

// ==========================================
// Example 1: Home Page
// ==========================================
import { useSEO, useStructuredData } from "@/hooks/useSEO";
import { generateOrganizationSchema, generateBreadcrumbSchema } from "@/lib/seo";

export function HomePageExample() {
  // Update meta tags
  useSEO({
    title: "ikVerse.ai - AI Interior Design & Cost Estimator",
    description:
      "Discover AI-powered interior design solutions with accurate cost estimation. Plan your dream home with ikVerse.ai",
    canonical: "https://ikverse.app",
    ogImage: "https://ikverse.app/images/home-og.png",
    keywords: [
      "interior design",
      "home design",
      "interior estimator",
      "design tools",
    ],
  });

  // Add structured data
  useStructuredData(generateOrganizationSchema());

  return <div>Home page content</div>;
}

// ==========================================
// Example 2: Estimator Page with Breadcrumbs
// ==========================================
export function EstimatorPageExample() {
  useSEO({
    title: "Interior Design Estimator - ikVerse.ai",
    description:
      "Use our AI-powered estimator to calculate furniture and interior design costs instantly",
    canonical: "https://ikverse.app/estimator",
    ogImage: "https://ikverse.app/images/estimator-og.png",
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "https://ikverse.app" },
    { name: "Tools", url: "https://ikverse.app/tools" },
    { name: "Estimator", url: "https://ikverse.app/estimator" },
  ]);

  useStructuredData(breadcrumbSchema);

  return <div>Estimator content</div>;
}

// ==========================================
// Example 3: Blog Post with Article Schema
// ==========================================
export function BlogPostExample() {
  const articleDate = new Date("2026-05-26");

  useSEO({
    title: "Interior Design Trends 2026 - ikVerse.ai",
    description:
      "Explore the latest interior design trends and how AI is transforming the industry",
    canonical: "https://ikverse.app/blog/interior-design-trends-2026",
    ogImage: "https://ikverse.app/images/blog-trends.png",
  });

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: "Interior Design Trends 2026",
    description:
      "Explore the latest interior design trends and how AI is transforming the industry",
    image: "https://ikverse.app/images/blog-trends.png",
    author: {
      "@type": "Organization",
      name: "ikVerse",
    },
    datePublished: articleDate.toISOString(),
    dateModified: articleDate.toISOString(),
    publisher: {
      "@type": "Organization",
      name: "ikVerse",
      logo: {
        "@type": "ImageObject",
        url: "https://ikverse.app/logo.png",
      },
    },
  };

  useStructuredData(articleSchema);

  return <article>Blog post content</article>;
}

// ==========================================
// Example 4: Product/Service Page
// ==========================================
import { generateProductSchema } from "@/lib/seo";

export function FurnitureProductExample() {
  useSEO({
    title: "Modular Sofa Set - ikVerse.ai",
    description: "Beautiful and affordable modular sofa set with AI-powered customization",
    canonical: "https://ikverse.app/products/modular-sofa",
    ogImage: "https://ikverse.app/images/sofa-product.png",
  });

  const productSchema = generateProductSchema({
    name: "Modular Sofa Set",
    description: "Beautiful and affordable modular sofa set with AI-powered customization",
    price: 45000,
    image: "https://ikverse.app/images/sofa-product.png",
    rating: 4.5,
  });

  useStructuredData(productSchema);

  return <div>Product page content</div>;
}

// ==========================================
// Example 5: Dashboard/Private Page (noindex)
// ==========================================
export function DashboardExample() {
  // Private pages should not be indexed
  useSEO({
    title: "Dashboard - ikVerse.ai",
    description: "Manage your interior design projects",
    robots: "noindex, follow",
  });

  return <div>Dashboard content</div>;
}

// ==========================================
// Example 6: Using MetaHead Component
// ==========================================
import { MetaHead } from "@/components/SEO/MetaHead";

export function PageWithMetaHeadComponent() {
  const schema = generateOrganizationSchema();

  return (
    <>
      <MetaHead
        config={{
          title: "Page Title",
          description: "Page description",
          canonical: "https://ikverse.app/page",
        }}
        structuredData={schema}
      />
      <div>Page content</div>
    </>
  );
}

// ==========================================
// Example 7: Tracking Events with Analytics
// ==========================================
import { trackEvent } from "@/lib/analytics";

export function PageWithAnalyticsTracking() {
  const handleEstimateClick = () => {
    // Track when user clicks "Get Estimate"
    trackEvent({
      category: "engagement",
      action: "estimate_clicked",
      label: "home_page",
      value: 1,
    });
  };

  return (
    <button onClick={handleEstimateClick}>
      Get Estimate
    </button>
  );
}

// ==========================================
// Example 8: Rich Snippets - FAQ Schema
// ==========================================
export function FAQPageExample() {
  useSEO({
    title: "FAQ - ikVerse.ai",
    description: "Frequently asked questions about ikVerse.ai interior design platform",
    canonical: "https://ikverse.app/faq",
  });

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How accurate is the AI estimator?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Our AI-powered estimator uses machine learning to provide accurate cost estimates based on current market prices...",
        },
      },
      {
        "@type": "Question",
        name: "Can I modify the design?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, you can customize every aspect of your design...",
        },
      },
    ],
  };

  useStructuredData(faqSchema);

  return <div>FAQ content</div>;
}
