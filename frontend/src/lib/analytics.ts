/**
 * Analytics and Performance Tracking
 * Utilities for tracking page views, events, and performance metrics
 */

export interface AnalyticsEvent {
  category: string;
  action: string;
  label?: string;
  value?: number;
}

/**
 * Initialize Google Analytics
 * Add this to your index.html in the head tag:
 * <script async src="https://www.googletagmanager.com/gtag/js?id=YOUR_GA_ID"></script>
 */
export const initGoogleAnalytics = (measurementId: string) => {
  if (typeof window === "undefined") return;

  (window as any).dataLayer = (window as any).dataLayer || [];

  const gtag = (...args: any[]) => {
    (window as any).dataLayer.push(args);
  };

  gtag("js", new Date());
  gtag("config", measurementId);
};

/**
 * Track page view
 */
export const trackPageView = (path: string, title: string) => {
  if (typeof window === "undefined" || !("gtag" in window)) return;

  (window as any).gtag("event", "page_view", {
    page_path: path,
    page_title: title,
  });
};

/**
 * Track custom event
 */
export const trackEvent = (event: AnalyticsEvent) => {
  if (typeof window === "undefined" || !("gtag" in window)) return;

  (window as any).gtag("event", event.action, {
    event_category: event.category,
    event_label: event.label,
    value: event.value,
  });
};

/**
 * Report Web Vitals for performance monitoring
 */
export const reportWebVitals = () => {
  if (typeof window === "undefined") return;

  // Monitor Largest Contentful Paint (LCP)
  if ("PerformanceObserver" in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === "largest-contentful-paint") {
            trackEvent({
              category: "performance",
              action: "LCP",
              value: Math.round(entry.startTime),
            });
          }
        }
      });

      observer.observe({ entryTypes: ["largest-contentful-paint"] });
    } catch (e) {
      console.warn("PerformanceObserver error:", e);
    }
  }

  // Monitor First Input Delay (FID)
  if ("PerformanceObserver" in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          trackEvent({
            category: "performance",
            action: "FID",
            value: Math.round(entry.processingDuration),
          });
        }
      });

      observer.observe({ entryTypes: ["first-input"] });
    } catch (e) {
      console.warn("PerformanceObserver error:", e);
    }
  }
};

/**
 * Initialize analytics on page load
 */
export const initializeAnalytics = (measurementId: string) => {
  initGoogleAnalytics(measurementId);
  reportWebVitals();
};
