import {
  AnalyticsTimePeriod,
  AnalyticsDataPoint,
  EarningsAnalytics,
  PerformanceMetrics,
  MarketInsights,
  PlatformOverview,
  UserAnalytics,
  KPIMetrics,
  AnalyticsReport,
  AnalyticsFilters,
  DashboardWidget,
  ExportOptions,
  FinancialMetrics,
  JobPerformanceStats,
  DemandAnalytics,
  PlatformHealth,
  PredictiveAnalytics,
  CompetitiveAnalysis
} from '../types/analytics';

// ================== API CONFIGURATION ==================

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const getAuthToken = (): string | null => {
  try {
    return localStorage.getItem('upwork_mech_token');
  } catch {
    return null;
  }
};

// ================== CUSTOM ERROR CLASS ==================

export class AnalyticsServiceError extends Error {
  code: number;
  type: string;

  constructor(message: string, code: number = 500, type: string = 'ANALYTICS_ERROR') {
    super(message);
    this.name = 'AnalyticsServiceError';
    this.code = code;
    this.type = type;
  }
}

// ================== UTILITY FUNCTIONS ==================

const createTimeoutPromise = (timeout: number): Promise<never> => {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new AnalyticsServiceError('Request timeout', 408, 'TIMEOUT'));
    }, timeout);
  });
};

const generateMockDataPoint = (date: string, baseValue: number, variation: number = 0.2): AnalyticsDataPoint => ({
  date,
  value: Math.max(0, baseValue + (Math.random() - 0.5) * baseValue * variation)
});

const generateTimeSeriesData = (days: number, baseValue: number, trend: number = 0): AnalyticsDataPoint[] => {
  const data: AnalyticsDataPoint[] = [];
  const now = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const trendValue = baseValue + (trend * (days - i));
    data.push(generateMockDataPoint(date.toISOString().split('T')[0], trendValue));
  }
  
  return data;
};

// ================== MOCK DATA GENERATORS ==================

const generateMockEarningsAnalytics = (): EarningsAnalytics => ({
  totalEarnings: 15750.50,
  monthlyEarnings: 3250.00,
  weeklyEarnings: 750.00,
  dailyEarnings: 125.00,
  earningsGrowth: {
    monthly: 15.5,
    weekly: 8.2,
    yearly: 34.7
  },
  earningsBreakdown: {
    completedJobs: 14200.00,
    bonuses: 850.50,
    tips: 700.00,
    penalties: -50.00
  },
  earningsHistory: generateTimeSeriesData(30, 100, 2),
  projectedEarnings: {
    nextMonth: 3500.00,
    nextQuarter: 10200.00
  },
  paymentMethods: [
    { method: 'Bank Transfer', amount: 12500.00, percentage: 79.4 },
    { method: 'PayPal', amount: 2250.50, percentage: 14.3 },
    { method: 'Stripe', amount: 1000.00, percentage: 6.3 }
  ]
});

const generateMockPerformanceMetrics = (): PerformanceMetrics => ({
  completionRate: {
    current: 94.5,
    previous: 91.2,
    change: 3.3,
    changePercentage: 3.6
  },
  averageResponseTime: {
    current: 1.5, // in hours
    previous: 2.1,
    change: -0.6,
    changePercentage: -28.6
  },
  qualityScore: {
    current: 92.3,
    previous: 89.7,
    change: 2.6,
    changePercentage: 2.9
  },
  onTimeRate: {
    current: 89.3,
    previous: 85.8,
    change: 3.5,
    changePercentage: 4.1
  },
  customerSatisfaction: 4.7,
  repeatCustomerRate: 68.2,
  averageJobDuration: 4.5,
  onTimeDeliveryRate: 89.3,
  cancellationRate: 3.2,
  totalJobs: 245,
  completedJobs: 231,
  cancelledJobs: 8,
  responseTimeHistory: generateTimeSeriesData(30, 1.8, -0.01),
  completionRateHistory: generateTimeSeriesData(30, 92, 0.05),
  qualityScoreHistory: generateTimeSeriesData(30, 90, 0.1),
  satisfactionHistory: generateTimeSeriesData(30, 4.5, 0.01),
  jobStatusBreakdown: [
    { date: '2024-01-01', value: 231, label: 'Completed' },
    { date: '2024-01-01', value: 6, label: 'In Progress' },
    { date: '2024-01-01', value: 8, label: 'Cancelled' }
  ]
});

const generateMockMarketInsights = (): MarketInsights => ({
  demandTrends: [
    {
      category: 'Engine Repair',
      demand: 85,
      growth: 12.3,
      seasonality: generateTimeSeriesData(12, 80, 1)
    },
    {
      category: 'Brake Service',
      demand: 72,
      growth: 8.7,
      seasonality: generateTimeSeriesData(12, 70, 0.5)
    },
    {
      category: 'Oil Change',
      demand: 95,
      growth: 3.2,
      seasonality: generateTimeSeriesData(12, 90, 0.2)
    }
  ],
  pricingRecommendations: [
    {
      category: 'Engine Repair',
      averagePrice: 450,
      recommendedPrice: 480,
      competitorPrice: 465,
      priceRange: { min: 350, max: 600 }
    },
    {
      category: 'Brake Service',
      averagePrice: 180,
      recommendedPrice: 195,
      competitorPrice: 175,
      priceRange: { min: 120, max: 250 }
    }
  ],
  popularServices: [
    { service: 'Oil Change', demand: 95, averagePrice: 45, growth: 5.2 },
    { service: 'Brake Inspection', demand: 78, averagePrice: 85, growth: 8.7 },
    { service: 'Engine Diagnostics', demand: 65, averagePrice: 120, growth: 15.3 }
  ],
  marketOpportunities: [
    {
      category: 'Electric Vehicle Service',
      opportunity: 'Growing EV market needs specialized mechanics',
      potential: 85,
      difficulty: 'MEDIUM'
    },
    {
      category: 'Mobile Service',
      opportunity: 'On-site repairs gaining popularity',
      potential: 92,
      difficulty: 'LOW'
    }
  ]
});

const generateMockPlatformOverview = (): PlatformOverview => ({
  totalUsers: 15420,
  totalMechanics: 3850,
  totalClients: 11570,
  activeJobs: 1247,
  completedJobs: 28530,
  totalRevenue: 2847500.00,
  monthlyGowth: 18.5,
  userGrowth: generateTimeSeriesData(90, 150, 5),
  revenueGrowth: generateTimeSeriesData(90, 85000, 2000),
  jobsGrowth: generateTimeSeriesData(90, 850, 15)
});

// ================== ANALYTICS SERVICE CLASS ==================

class AnalyticsService {
  private readonly timeout = 10000;

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = getAuthToken();
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await Promise.race([
        fetch(`${API_BASE_URL}/${endpoint}`, defaultOptions),
        createTimeoutPromise(this.timeout)
      ]);

      if (!response.ok) {
        throw new AnalyticsServiceError(
          `Analytics API error: ${response.statusText}`,
          response.status,
          'API_ERROR'
        );
      }

      return await response.json();
    } catch (error) {
      console.warn(`Analytics API unavailable, using mock data: ${error}`);
      throw error;
    }
  }

  // ================== EARNINGS ANALYTICS ==================

  async getEarningsAnalytics(
    userId: string,
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ): Promise<EarningsAnalytics> {
    try {
      return await this.makeRequest<EarningsAnalytics>(
        `analytics/earnings/${userId}?period=${timePeriod}`
      );
    } catch (error) {
      console.warn('Using mock earnings analytics data');
      return generateMockEarningsAnalytics();
    }
  }

  async getFinancialMetrics(
    userId: string,
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ): Promise<FinancialMetrics> {
    try {
      return await this.makeRequest<FinancialMetrics>(
        `analytics/financial/${userId}?period=${timePeriod}`
      );
    } catch (error) {
      console.warn('Using mock financial metrics data');
      return {
        revenue: 15750.50,
        expenses: 2100.00,
        profit: 13650.50,
        profitMargin: 86.7,
        averageJobValue: 285.50,
        totalTransactions: 55,
        refundRate: 2.1,
        disputeRate: 0.8
      };
    }
  }

  // ================== PERFORMANCE METRICS ==================

  async getPerformanceMetrics(
    userId: string,
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ): Promise<PerformanceMetrics> {
    try {
      return await this.makeRequest<PerformanceMetrics>(
        `analytics/performance/${userId}?period=${timePeriod}`
      );
    } catch (error) {
      console.warn('Using mock performance metrics data');
      return generateMockPerformanceMetrics();
    }
  }

  async getJobPerformanceStats(
    userId: string,
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ): Promise<JobPerformanceStats> {
    try {
      return await this.makeRequest<JobPerformanceStats>(
        `analytics/job-performance/${userId}?period=${timePeriod}`
      );
    } catch (error) {
      console.warn('Using mock job performance stats data');
      return {
        totalJobs: 55,
        completedJobs: 52,
        activeJobs: 3,
        cancelledJobs: 2,
        averageJobRating: 4.7,
        jobsByCategory: [
          { category: 'Engine Repair', count: 18, percentage: 32.7 },
          { category: 'Brake Service', count: 15, percentage: 27.3 },
          { category: 'Oil Change', count: 12, percentage: 21.8 },
          { category: 'Transmission', count: 10, percentage: 18.2 }
        ],
        jobsByComplexity: [
          { complexity: 'SIMPLE', count: 20, averagePrice: 85 },
          { complexity: 'MODERATE', count: 22, averagePrice: 245 },
          { complexity: 'COMPLEX', count: 10, averagePrice: 485 },
          { complexity: 'EXPERT', count: 3, averagePrice: 750 }
        ]
      };
    }
  }

  // ================== MARKET INSIGHTS ==================

  async getMarketInsights(
    filters?: AnalyticsFilters
  ): Promise<MarketInsights> {
    try {
      return await this.makeRequest<MarketInsights>(
        `analytics/market-insights`,
        {
          method: 'POST',
          body: JSON.stringify({ filters })
        }
      );
    } catch (error) {
      console.warn('Using mock market insights data');
      return generateMockMarketInsights();
    }
  }

  async getDemandAnalytics(
    category?: string,
    location?: string
  ): Promise<DemandAnalytics> {
    try {
      return await this.makeRequest<DemandAnalytics>(
        `analytics/demand?category=${category || ''}&location=${location || ''}`
      );
    } catch (error) {
      console.warn('Using mock demand analytics data');
      return {
        currentDemand: 78,
        demandForecast: generateTimeSeriesData(30, 75, 1),
        peakHours: [
          { hour: 9, demand: 85 },
          { hour: 14, demand: 92 },
          { hour: 17, demand: 88 }
        ],
        seasonalTrends: [
          { month: 1, demand: 65, yearOverYear: 8.5 },
          { month: 2, demand: 70, yearOverYear: 12.3 },
          { month: 3, demand: 80, yearOverYear: 15.7 }
        ],
        geographicDemand: [
          { location: 'Downtown', demand: 95, growth: 18.2 },
          { location: 'Suburbs', demand: 78, growth: 12.5 },
          { location: 'Industrial', demand: 85, growth: 22.1 }
        ]
      };
    }
  }

  // ================== ADMIN DASHBOARD ==================

  async getPlatformOverview(
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ): Promise<PlatformOverview> {
    try {
      return await this.makeRequest<PlatformOverview>(
        `analytics/platform-overview?period=${timePeriod}`
      );
    } catch (error) {
      console.warn('Using mock platform overview data');
      return generateMockPlatformOverview();
    }
  }

  async getUserAnalytics(
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ): Promise<UserAnalytics> {
    try {
      return await this.makeRequest<UserAnalytics>(
        `analytics/user-analytics?period=${timePeriod}`
      );
    } catch (error) {
      console.warn('Using mock user analytics data');
      return {
        userRegistrations: generateTimeSeriesData(30, 45, 2),
        userEngagement: {
          dailyActiveUsers: 2850,
          weeklyActiveUsers: 8420,
          monthlyActiveUsers: 12650
        },
        userRetention: {
          day1: 78.5,
          day7: 45.2,
          day30: 28.7
        },
        userSegments: [
          { segment: 'Active Mechanics', count: 2850, percentage: 18.5 },
          { segment: 'Regular Clients', count: 8420, percentage: 54.6 },
          { segment: 'New Users', count: 2150, percentage: 13.9 },
          { segment: 'Inactive', count: 2000, percentage: 13.0 }
        ],
        churnRate: 5.8,
        averageSessionDuration: 24.5
      };
    }
  }

  async getPlatformHealth(): Promise<PlatformHealth> {
    try {
      return await this.makeRequest<PlatformHealth>('analytics/platform-health');
    } catch (error) {
      console.warn('Using mock platform health data');
      return {
        systemUptime: 99.8,
        averageResponseTime: 125,
        errorRate: 0.02,
        supportTickets: {
          open: 23,
          resolved: 187,
          averageResolutionTime: 4.2
        },
        securityMetrics: {
          failedLogins: 45,
          suspiciousActivity: 3,
          blockedAttempts: 12
        }
      };
    }
  }

  // ================== BUSINESS INTELLIGENCE ==================

  async getKPIMetrics(
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ): Promise<KPIMetrics> {
    try {
      return await this.makeRequest<KPIMetrics>(
        `analytics/kpi-metrics?period=${timePeriod}`
      );
    } catch (error) {
      console.warn('Using mock KPI metrics data');
      return {
        customerAcquisitionCost: 45.50,
        customerLifetimeValue: 850.00,
        monthlyRecurringRevenue: 125000.00,
        churnRate: 5.8,
        netPromoterScore: 72,
        conversionRate: 8.5,
        averageOrderValue: 285.50,
        marketShare: 12.3
      };
    }
  }

  async getPredictiveAnalytics(): Promise<PredictiveAnalytics> {
    try {
      return await this.makeRequest<PredictiveAnalytics>('analytics/predictive');
    } catch (error) {
      console.warn('Using mock predictive analytics data');
      return {
        demandForecast: generateTimeSeriesData(90, 80, 0.5),
        revenueForecast: generateTimeSeriesData(90, 95000, 1500),
        userGrowthForecast: generateTimeSeriesData(90, 150, 3),
        seasonalPredictions: [
          { period: 'Summer', prediction: 125, confidence: 85 },
          { period: 'Fall', prediction: 95, confidence: 78 },
          { period: 'Winter', prediction: 78, confidence: 82 },
          { period: 'Spring', prediction: 110, confidence: 88 }
        ],
        riskAssessment: [
          { category: 'Market Competition', risk: 'MEDIUM', impact: 65, probability: 45 },
          { category: 'Economic Downturn', risk: 'LOW', impact: 85, probability: 25 },
          { category: 'Technology Disruption', risk: 'HIGH', impact: 90, probability: 70 }
        ]
      };
    }
  }

  async getCompetitiveAnalysis(): Promise<CompetitiveAnalysis> {
    try {
      return await this.makeRequest<CompetitiveAnalysis>('analytics/competitive');
    } catch (error) {
      console.warn('Using mock competitive analysis data');
      return {
        marketPosition: 3,
        competitorComparison: [
          { competitor: 'AutoFix Pro', ourPrice: 285, theirPrice: 295, ourRating: 4.7, theirRating: 4.5 },
          { competitor: 'Mechanic Direct', ourPrice: 285, theirPrice: 275, ourRating: 4.7, theirRating: 4.3 },
          { competitor: 'CarCare Connect', ourPrice: 285, theirPrice: 310, ourRating: 4.7, theirRating: 4.6 }
        ],
        marketShare: 12.3,
        strengthsWeaknesses: {
          strengths: ['High customer satisfaction', 'Competitive pricing', 'Fast response times'],
          weaknesses: ['Limited geographic coverage', 'Fewer specialized services'],
          opportunities: ['EV market growth', 'Mobile service expansion', 'Corporate partnerships'],
          threats: ['Established competitors', 'Economic uncertainty', 'Regulatory changes']
        }
      };
    }
  }

  // ================== REPORTS AND WIDGETS ==================

  async generateReport(
    type: 'EARNINGS' | 'PERFORMANCE' | 'MARKET' | 'ADMIN' | 'CUSTOM',
    filters: AnalyticsFilters,
    userId?: string
  ): Promise<AnalyticsReport> {
    try {
      return await this.makeRequest<AnalyticsReport>(
        'analytics/generate-report',
        {
          method: 'POST',
          body: JSON.stringify({ type, filters, userId })
        }
      );
    } catch (error) {
      console.warn('Using mock analytics report');
      return {
        id: `report_${Date.now()}`,
        name: `${type} Report`,
        type,
        timePeriod: filters.timePeriod,
        filters,
        charts: [
          {
            type: 'LINE',
            data: generateTimeSeriesData(30, 100, 2),
            title: 'Performance Trend',
            description: 'Monthly performance overview'
          }
        ],
        summary: [
          { title: 'Total Revenue', value: '$15,750.50', change: 15.5, trend: 'UP' },
          { title: 'Completion Rate', value: '94.5%', change: 2.3, trend: 'UP' },
          { title: 'Customer Satisfaction', value: '4.7/5', change: 0.1, trend: 'UP' }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    }
  }

  async getDashboardWidgets(
    dashboardType: 'MECHANIC' | 'CLIENT' | 'ADMIN'
  ): Promise<DashboardWidget[]> {
    try {
      return await this.makeRequest<DashboardWidget[]>(
        `analytics/dashboard-widgets?type=${dashboardType}`
      );
    } catch (error) {
      console.warn('Using mock dashboard widgets');
      return [
        {
          id: 'earnings_chart',
          type: 'CHART',
          title: 'Monthly Earnings',
          size: 'LARGE',
          position: { x: 0, y: 0, width: 8, height: 4 },
          config: { chartType: 'LINE' },
          data: generateTimeSeriesData(30, 100, 2),
          refreshInterval: 300
        },
        {
          id: 'performance_metric',
          type: 'METRIC',
          title: 'Completion Rate',
          size: 'SMALL',
          position: { x: 8, y: 0, width: 4, height: 2 },
          config: { format: 'percentage' },
          data: { value: 94.5, change: 2.3, trend: 'UP' }
        }
      ];
    }
  }

  async exportReport(
    reportId: string,
    options: ExportOptions
  ): Promise<Blob> {
    try {
      const response = await this.makeRequest<Blob>(
        `analytics/export-report/${reportId}`,
        {
          method: 'POST',
          body: JSON.stringify(options),
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      return response;
    } catch (error) {
      console.warn('Export functionality not available');
      throw new AnalyticsServiceError('Export functionality not available', 501, 'NOT_IMPLEMENTED');
    }
  }
}

// Export singleton instance
export const analyticsService = new AnalyticsService();
export default analyticsService;
