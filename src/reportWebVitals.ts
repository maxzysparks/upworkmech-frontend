import { ReportHandler, Metric } from 'web-vitals';

// Extend the base Metric interface with additional properties
export interface WebVitalsMetric extends Metric {
  navigationType: string;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp?: string;
  userAgent?: string;
  connection?: {
    effectiveType: string;
    downlink: number;
    rtt: number;
  };
  viewport?: {
    width: number;
    height: number;
  };
  visibility?: string;
  market?: string;
  currency?: string;
}

// Custom metric interface for non-standard metrics
export interface CustomMetric {
  id: string;
  name: string;
  value: number;
  delta: number;
  entries: PerformanceEntry[];
  navigationType: string;
  rating: 'good' | 'needs-improvement' | 'poor';
  timestamp?: string;
  market?: string;
  [key: string]: any; // Allow additional properties
}

// Extend global types for analytics
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    ga?: (...args: any[]) => void;
  }
}

// Enhanced report handler with Nigerian market specific tracking
const reportWebVitals = (onPerfEntry?: ReportHandler): void => {
  if (onPerfEntry && typeof onPerfEntry === 'function') {
    // Dynamically import web-vitals to reduce bundle size
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      // Enhanced reporting function with additional context
      const enhancedReportHandler = (metric: Metric): void => {
        // Add Nigerian market specific context
        const enhancedMetric: WebVitalsMetric = {
          ...metric,
          navigationType: getNavigationType(),
          rating: rateMetric(metric.name, metric.value),
          // Add timestamp for Nigerian timezone (WAT)
          timestamp: new Date().toLocaleString('en-NG', {
            timeZone: 'Africa/Lagos',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
          // Add user agent info for device tracking
          userAgent: navigator.userAgent,
          // Add connection info if available
          connection: (navigator as any).connection ? {
            effectiveType: (navigator as any).connection.effectiveType,
            downlink: (navigator as any).connection.downlink,
            rtt: (navigator as any).connection.rtt,
          } : undefined,
          // Add viewport dimensions for responsive analysis
          viewport: {
            width: window.innerWidth,
            height: window.innerHeight,
          },
          // Add page visibility state
          visibility: document.visibilityState,
          // Nigerian market identifier
          market: 'Nigeria',
          currency: 'NGN',
        };

        // Log metrics in development for debugging
        if (process.env.NODE_ENV === 'development') {
          console.group(`🚗 UpworkMech Performance Metric: ${metric.name}`);
          console.log(`Value: ${metric.value.toFixed(2)}ms`);
          console.log(`Rating: ${enhancedMetric.rating}`);
          console.log(`Timestamp: ${enhancedMetric.timestamp}`);
          if (enhancedMetric.connection) {
            console.log(`Connection: ${enhancedMetric.connection.effectiveType}`);
          }
          if (enhancedMetric.viewport) {
            console.log(`Viewport: ${enhancedMetric.viewport.width}x${enhancedMetric.viewport.height}`);
          }
          console.groupEnd();
        }

        // Call the original handler with the base metric (ReportHandler expects Metric type)
        onPerfEntry(metric);

        // Send to analytics service with enhanced data
        sendToAnalytics(enhancedMetric);
      };

      // Collect all Core Web Vitals
      getCLS(enhancedReportHandler);
      getFID(enhancedReportHandler);
      getFCP(enhancedReportHandler);
      getLCP(enhancedReportHandler);
      getTTFB(enhancedReportHandler);
    }).catch((error) => {
      console.error('Failed to load web-vitals:', error);
    });
  }
};

// Helper function to get navigation type
const getNavigationType = (): string => {
  if ('performance' in window && 'navigation' in performance) {
    const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    return navEntry?.type || 'unknown';
  }
  return 'unknown';
};

// Analytics function - customize based on your analytics provider
const sendToAnalytics = (metric: WebVitalsMetric | CustomMetric): void => {
  // Example implementations for different analytics services:

  // Google Analytics 4 (gtag)
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', metric.name, {
      custom_map: { metric_value: 'value' },
      value: Math.round(metric.value),
      metric_rating: metric.rating,
      metric_delta: Math.round(metric.delta),
      market: 'Nigeria',
      currency: 'NGN',
      page_title: document.title,
      page_location: window.location.href,
    });
  }

  // Google Analytics Universal (ga)
  if (typeof window !== 'undefined' && window.ga) {
    window.ga('send', 'event', {
      eventCategory: 'Web Vitals',
      eventAction: metric.name,
      eventValue: Math.round(metric.value),
      eventLabel: metric.rating,
      nonInteraction: true,
    });
  }

  // Custom analytics endpoint
  if (process.env.REACT_APP_ANALYTICS_ENDPOINT) {
    fetch(process.env.REACT_APP_ANALYTICS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'web_vitals',
        metric,
        app: 'upworkmech-frontend',
        environment: process.env.NODE_ENV,
      }),
    }).catch((error) => {
      console.error('Failed to send analytics:', error);
    });
  }

  // Console logging for development
  if (process.env.NODE_ENV === 'development') {
    console.log(`📊 Web Vital sent to analytics: ${metric.name} = ${metric.value.toFixed(2)}ms`);
  }
};

// Performance observer for additional metrics
const observePerformance = (): void => {
  // Observe navigation timing
  if ('PerformanceObserver' in window) {
    try {
      // Navigation timing observer
      const navigationObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            
            // Calculate custom metrics using fetchStart instead of navigationStart
            const customMetrics = {
              domContentLoaded: navEntry.domContentLoadedEventEnd - navEntry.domContentLoadedEventStart,
              domComplete: navEntry.domComplete - navEntry.fetchStart,
              loadComplete: navEntry.loadEventEnd - navEntry.loadEventStart,
              serverResponseTime: navEntry.responseEnd - navEntry.requestStart,
              domProcessingTime: navEntry.domComplete - navEntry.responseEnd,
            };

            if (process.env.NODE_ENV === 'development') {
              console.group('📈 UpworkMech Custom Performance Metrics');
              console.log('DOM Content Loaded:', customMetrics.domContentLoaded.toFixed(2) + 'ms');
              console.log('DOM Complete:', customMetrics.domComplete.toFixed(2) + 'ms');
              console.log('Load Complete:', customMetrics.loadComplete.toFixed(2) + 'ms');
              console.log('Server Response Time:', customMetrics.serverResponseTime.toFixed(2) + 'ms');
              console.log('DOM Processing Time:', customMetrics.domProcessingTime.toFixed(2) + 'ms');
              console.groupEnd();
            }

            // Send custom metrics to analytics
            sendToAnalytics({
              id: 'custom-navigation-metrics',
              name: 'custom_navigation_metrics',
              value: customMetrics.domComplete,
              delta: 0,
              entries: [navEntry],
              navigationType: navEntry.type,
              rating: 'good',
              ...customMetrics,
              timestamp: new Date().toISOString(),
              market: 'Nigeria',
            } as CustomMetric);
          }
        }
      });

      navigationObserver.observe({ entryTypes: ['navigation'] });

      // Resource timing observer for large resources
      const resourceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const resourceEntry = entry as PerformanceResourceTiming;
          
          // Track slow resources (>1s)
          if (resourceEntry.duration > 1000) {
            if (process.env.NODE_ENV === 'development') {
              console.warn(`🐌 Slow resource detected: ${resourceEntry.name} (${resourceEntry.duration.toFixed(2)}ms)`);
            }

            sendToAnalytics({
              id: `slow-resource-${Date.now()}`,
              name: 'slow_resource',
              value: resourceEntry.duration,
              delta: 0,
              entries: [resourceEntry],
              navigationType: 'resource',
              rating: 'poor',
              resourceUrl: resourceEntry.name,
              duration: resourceEntry.duration,
              transferSize: resourceEntry.transferSize,
              timestamp: new Date().toISOString(),
              market: 'Nigeria',
            } as CustomMetric);
          }
        }
      });

      resourceObserver.observe({ entryTypes: ['resource'] });

    } catch (error) {
      console.error('Performance Observer setup failed:', error);
    }
  }
};

// Initialize performance monitoring
export const initializePerformanceMonitoring = (): void => {
  // Start observing performance
  observePerformance();

  // Log initialization in development
  if (process.env.NODE_ENV === 'development') {
    console.log('🚗 UpworkMech Performance Monitoring Initialized');
  }
};

// Performance thresholds for Nigerian market (considering network conditions)
export const PERFORMANCE_THRESHOLDS = {
  // Core Web Vitals thresholds (adjusted for emerging markets)
  LCP: {
    good: 2500,        // Slightly higher for Nigerian network conditions
    needsImprovement: 4000,
  },
  FID: {
    good: 100,
    needsImprovement: 300,
  },
  CLS: {
    good: 0.1,
    needsImprovement: 0.25,
  },
  FCP: {
    good: 1800,        // Adjusted for mobile-first Nigerian market
    needsImprovement: 3000,
  },
  TTFB: {
    good: 800,         // Considering server distances and CDN
    needsImprovement: 1800,
  },
} as const;

// Rate metric based on Nigerian market thresholds
export const rateMetric = (metricName: string, value: number): 'good' | 'needs-improvement' | 'poor' => {
  const thresholds = PERFORMANCE_THRESHOLDS[metricName as keyof typeof PERFORMANCE_THRESHOLDS];
  
  if (!thresholds) return 'good';
  
  if (value <= thresholds.good) return 'good';
  if (value <= thresholds.needsImprovement) return 'needs-improvement';
  return 'poor';
};

// Export the main function
export default reportWebVitals;

// Export types for external use
export type { ReportHandler, Metric };