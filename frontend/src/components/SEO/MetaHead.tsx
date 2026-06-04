import { useSEO, useStructuredData } from "@/hooks/useSEO";
import { SEOConfig } from "@/lib/seo";
import React from "react";

interface MetaHeadProps {
  config?: Partial<SEOConfig>;
  structuredData?: Record<string, any>;
}

/**
 * Component to manage SEO and structured data
 * Usage: <MetaHead config={{ title: "Custom Title" }} />
 */
export const MetaHead: React.FC<MetaHeadProps> = ({
  config,
  structuredData,
}) => {
  useSEO(config);

  useStructuredData(structuredData);

  return null;
};

/**
 * Preload critical resources for better performance
 */
export const ResourcePreload: React.FC<{
  resources: Array<{ href: string; as: string; type?: string }>;
}> = ({ resources }) => {
  React.useEffect(() => {
    resources.forEach((resource) => {
      const link = document.createElement("link");
      link.rel = "preload";
      link.href = resource.href;
      link.as = resource.as;
      if (resource.type) link.type = resource.type;
      document.head.appendChild(link);
    });
  }, [resources]);

  return null;
};
