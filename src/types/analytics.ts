// ================== ANALYTICS & REPORTING SYSTEM TYPES ==================

/**
 * Time period filters for analytics
 */
export type AnalyticsTimePeriod = 
  | 'TODAY'
  | 'YESTERDAY'
  | 'LAST_7_DAYS'
  | 'LAST_30_DAYS'
  | 'LAST_3_MONTHS'
  | 'LAST_6_MONTHS'
  | 'LAST_YEAR'
  | 'ALL_TIME'
  | 'CUSTOM';

/**
 * Analytics data point interface
 */
export interface AnalyticsDataPoint {
  date: string;
  value: number;
  label?: string;
}

/**
 * Chart types for analytics visualization
 */
export type ChartType = 
  | 'LINE'
  | 'BAR'
  | 'PIE'
  | 'DOUGHNUT'
  | 'AREA'
  | 'SCATTER';

// ================== EARNINGS ANALYTICS ==================

/**
 * Earnings analytics for mechanics
 */
export interface EarningsAnalytics {
  totalEarnings: number;
  monthlyEarnings: number;
  weeklyEarnings: number;
  dailyEarnings: number;
  earningsGrowth: {
    monthly: number;
    weekly: number;
    yearly: number;
  };
  earningsBreakdown: {
    completedJobs: number;
    bonuses: number;
    tips: number;
    penalties: number;
  };
  earningsHistory: AnalyticsDataPoint[];
  projectedEarnings: {
    nextMonth: number;
    nextQuarter: number;
  };
  paymentMethods: {
    method: string;
    amount: number;
    percentage: number;
  }[];
}

/**
 * Financial metrics
 */
export interface FinancialMetrics {
  revenue: number;
  expenses: number;
  profit: number;
  profitMargin: number;
  averageJobValue: number;
  totalTransactions: number;
  refundRate: number;
  disputeRate: number;
}

// ================== PERFORMANCE METRICS ==================

/**
 * Metric with trend data
 */
export interface TrendMetric {
  current: number;
  previous: number;
  change: number;
  changePercentage: number;
}

/**
 * Performance metrics for mechanics
 */
export interface PerformanceMetrics {
  completionRate: TrendMetric;
  averageResponseTime: TrendMetric; // in hours
  qualityScore: TrendMetric;
  onTimeRate: TrendMetric;
  customerSatisfaction: number;
  repeatCustomerRate: number;
  averageJobDuration: number; // in hours
  onTimeDeliveryRate: number;
  cancellationRate: number;
  totalJobs: number;
  completedJobs: number;
  cancelledJobs: number;
  responseTimeHistory: AnalyticsDataPoint[];
  completionRateHistory: AnalyticsDataPoint[];
  qualityScoreHistory: AnalyticsDataPoint[];
  satisfactionHistory: AnalyticsDataPoint[];
  jobStatusBreakdown: AnalyticsDataPoint[];
}

/**
 * Job performance statistics
 */
export interface JobPerformanceStats {
  totalJobs: number;
  completedJobs: number;
  activeJobs: number;
  cancelledJobs: number;
  averageJobRating: number;
  jobsByCategory: {
    category: string;
    count: number;
    percentage: number;
  }[];
  jobsByComplexity: {
    complexity: 'SIMPLE' | 'MODERATE' | 'COMPLEX' | 'EXPERT';
    count: number;
    averagePrice: number;
  }[];
}

// ================== MARKET INSIGHTS ==================

/**
 * Market insights and pricing recommendations
 */
export interface MarketInsights {
  demandTrends: {
    category: string;
    demand: number;
    growth: number;
    seasonality: AnalyticsDataPoint[];
  }[];
  pricingRecommendations: {
    category: string;
    averagePrice: number;
    recommendedPrice: number;
    competitorPrice: number;
    priceRange: {
      min: number;
      max: number;
    };
  }[];
  popularServices: {
    service: string;
    demand: number;
    averagePrice: number;
    growth: number;
  }[];
  marketOpportunities: {
    category: string;
    opportunity: string;
    potential: number;
    difficulty: 'LOW' | 'MEDIUM' | 'HIGH';
  }[];
}

/**
 * Demand analytics
 */
export interface DemandAnalytics {
  currentDemand: number;
  demandForecast: AnalyticsDataPoint[];
  peakHours: {
    hour: number;
    demand: number;
  }[];
  seasonalTrends: {
    month: number;
    demand: number;
    yearOverYear: number;
  }[];
  geographicDemand: {
    location: string;
    demand: number;
    growth: number;
  }[];
}

// ================== ADMIN DASHBOARD ==================

/**
 * Platform overview statistics for admin
 */
export interface PlatformOverview {
  totalUsers: number;
  totalMechanics: number;
  totalClients: number;
  activeJobs: number;
  completedJobs: number;
  totalRevenue: number;
  monthlyGowth: number;
  userGrowth: AnalyticsDataPoint[];
  revenueGrowth: AnalyticsDataPoint[];
  jobsGrowth: AnalyticsDataPoint[];
}

/**
 * User analytics for admin
 */
export interface UserAnalytics {
  userRegistrations: AnalyticsDataPoint[];
  userEngagement: {
    dailyActiveUsers: number;
    weeklyActiveUsers: number;
    monthlyActiveUsers: number;
  };
  userRetention: {
    day1: number;
    day7: number;
    day30: number;
  };
  userSegments: {
    segment: string;
    count: number;
    percentage: number;
  }[];
  churnRate: number;
  averageSessionDuration: number;
}

/**
 * Platform health metrics
 */
export interface PlatformHealth {
  systemUptime: number;
  averageResponseTime: number;
  errorRate: number;
  supportTickets: {
    open: number;
    resolved: number;
    averageResolutionTime: number;
  };
  securityMetrics: {
    failedLogins: number;
    suspiciousActivity: number;
    blockedAttempts: number;
  };
}

// ================== BUSINESS INTELLIGENCE ==================

/**
 * Key Performance Indicators
 */
export interface KPIMetrics {
  customerAcquisitionCost: number;
  customerLifetimeValue: number;
  monthlyRecurringRevenue: number;
  churnRate: number;
  netPromoterScore: number;
  conversionRate: number;
  averageOrderValue: number;
  marketShare: number;
}

/**
 * Predictive analytics
 */
export interface PredictiveAnalytics {
  demandForecast: AnalyticsDataPoint[];
  revenueForecast: AnalyticsDataPoint[];
  userGrowthForecast: AnalyticsDataPoint[];
  seasonalPredictions: {
    period: string;
    prediction: number;
    confidence: number;
  }[];
  riskAssessment: {
    category: string;
    risk: 'LOW' | 'MEDIUM' | 'HIGH';
    impact: number;
    probability: number;
  }[];
}

/**
 * Competitive analysis
 */
export interface CompetitiveAnalysis {
  marketPosition: number;
  competitorComparison: {
    competitor: string;
    ourPrice: number;
    theirPrice: number;
    ourRating: number;
    theirRating: number;
  }[];
  marketShare: number;
  strengthsWeaknesses: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
}

// ================== REPORT INTERFACES ==================

/**
 * Analytics report configuration
 */
export interface AnalyticsReport {
  id: string;
  name: string;
  type: 'EARNINGS' | 'PERFORMANCE' | 'MARKET' | 'ADMIN' | 'CUSTOM';
  timePeriod: AnalyticsTimePeriod;
  customDateRange?: {
    startDate: string;
    endDate: string;
  };
  filters: Record<string, any>;
  charts: {
    type: ChartType;
    data: AnalyticsDataPoint[];
    title: string;
    description?: string;
  }[];
  summary: {
    title: string;
    value: string | number;
    change?: number;
    trend?: 'UP' | 'DOWN' | 'STABLE';
  }[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Dashboard widget configuration
 */
export interface DashboardWidget {
  id: string;
  type: 'CHART' | 'METRIC' | 'TABLE' | 'HEATMAP';
  title: string;
  size: 'SMALL' | 'MEDIUM' | 'LARGE' | 'FULL';
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  config: Record<string, any>;
  data: any;
  refreshInterval?: number; // in seconds
}

/**
 * Analytics filters
 */
export interface AnalyticsFilters {
  timePeriod: AnalyticsTimePeriod;
  customDateRange?: {
    startDate: string;
    endDate: string;
  };
  category?: string;
  location?: string;
  userType?: 'CLIENT' | 'MECHANIC' | 'ALL';
  jobStatus?: string;
  priceRange?: {
    min: number;
    max: number;
  };
}

/**
 * Export options for reports
 */
export interface ExportOptions {
  format: 'PDF' | 'EXCEL' | 'CSV' | 'JSON';
  includeCharts: boolean;
  includeRawData: boolean;
  customTitle?: string;
  filters?: AnalyticsFilters;
}
