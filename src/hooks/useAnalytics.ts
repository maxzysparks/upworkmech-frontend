import { useState, useEffect, useCallback } from 'react';
import {
  AnalyticsTimePeriod,
  EarningsAnalytics,
  PerformanceMetrics,
  MarketInsights,
  PlatformOverview,
  UserAnalytics,
  KPIMetrics,
  AnalyticsReport,
  AnalyticsFilters,
  DashboardWidget,
  FinancialMetrics,
  JobPerformanceStats,
  DemandAnalytics,
  PlatformHealth,
  PredictiveAnalytics,
  CompetitiveAnalysis
} from '../types/analytics';
import analyticsService, { AnalyticsServiceError } from '../services/analyticsService';

// ================== HOOK STATE INTERFACE ==================

interface UseAnalyticsState {
  // Data states
  earningsAnalytics: EarningsAnalytics | null;
  performanceMetrics: PerformanceMetrics | null;
  marketInsights: MarketInsights | null;
  platformOverview: PlatformOverview | null;
  userAnalytics: UserAnalytics | null;
  kpiMetrics: KPIMetrics | null;
  financialMetrics: FinancialMetrics | null;
  jobPerformanceStats: JobPerformanceStats | null;
  demandAnalytics: DemandAnalytics | null;
  platformHealth: PlatformHealth | null;
  predictiveAnalytics: PredictiveAnalytics | null;
  competitiveAnalysis: CompetitiveAnalysis | null;
  
  // UI states
  loading: {
    earnings: boolean;
    performance: boolean;
    market: boolean;
    platform: boolean;
    users: boolean;
    kpi: boolean;
    financial: boolean;
    jobPerformance: boolean;
    demand: boolean;
    health: boolean;
    predictive: boolean;
    competitive: boolean;
  };
  
  error: {
    earnings: string | null;
    performance: string | null;
    market: string | null;
    platform: string | null;
    users: string | null;
    kpi: string | null;
    financial: string | null;
    jobPerformance: string | null;
    demand: string | null;
    health: string | null;
    predictive: string | null;
    competitive: string | null;
  };
  
  // Reports and widgets
  reports: AnalyticsReport[];
  widgets: DashboardWidget[];
  
  // Filters
  currentFilters: AnalyticsFilters;
  timePeriod: AnalyticsTimePeriod;
}

// ================== ANALYTICS HOOK ==================

export const useAnalytics = (userId?: string, userRole?: string) => {
  const [state, setState] = useState<UseAnalyticsState>({
    // Data states
    earningsAnalytics: null,
    performanceMetrics: null,
    marketInsights: null,
    platformOverview: null,
    userAnalytics: null,
    kpiMetrics: null,
    financialMetrics: null,
    jobPerformanceStats: null,
    demandAnalytics: null,
    platformHealth: null,
    predictiveAnalytics: null,
    competitiveAnalysis: null,
    
    // UI states
    loading: {
      earnings: false,
      performance: false,
      market: false,
      platform: false,
      users: false,
      kpi: false,
      financial: false,
      jobPerformance: false,
      demand: false,
      health: false,
      predictive: false,
      competitive: false,
    },
    
    error: {
      earnings: null,
      performance: null,
      market: null,
      platform: null,
      users: null,
      kpi: null,
      financial: null,
      jobPerformance: null,
      demand: null,
      health: null,
      predictive: null,
      competitive: null,
    },
    
    // Reports and widgets
    reports: [],
    widgets: [],
    
    // Filters
    currentFilters: {
      timePeriod: 'LAST_30_DAYS',
      userType: 'ALL'
    },
    timePeriod: 'LAST_30_DAYS',
  });

  // ================== UTILITY FUNCTIONS ==================

  const setLoading = useCallback((key: keyof UseAnalyticsState['loading'], value: boolean) => {
    setState(prev => ({
      ...prev,
      loading: { ...prev.loading, [key]: value }
    }));
  }, []);

  const setError = useCallback((key: keyof UseAnalyticsState['error'], value: string | null) => {
    setState(prev => ({
      ...prev,
      error: { ...prev.error, [key]: value }
    }));
  }, []);

  const handleError = useCallback((error: any, key: keyof UseAnalyticsState['error']) => {
    console.error(`Analytics ${key} error:`, error);
    
    let errorMessage = 'An unexpected error occurred';
    if (error instanceof AnalyticsServiceError) {
      errorMessage = error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    setError(key, errorMessage);
    setLoading(key, false);
  }, [setError, setLoading]);

  // ================== EARNINGS ANALYTICS ==================

  const fetchEarningsAnalytics = useCallback(async (
    targetUserId?: string,
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ) => {
    if (!targetUserId && !userId) return;
    
    setLoading('earnings', true);
    setError('earnings', null);
    
    try {
      const data = await analyticsService.getEarningsAnalytics(
        targetUserId || userId!,
        timePeriod
      );
      setState(prev => ({ ...prev, earningsAnalytics: data }));
    } catch (error) {
      handleError(error, 'earnings');
    } finally {
      setLoading('earnings', false);
    }
  }, [userId, setLoading, setError, handleError]);

  const fetchFinancialMetrics = useCallback(async (
    targetUserId?: string,
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ) => {
    if (!targetUserId && !userId) return;
    
    setLoading('financial', true);
    setError('financial', null);
    
    try {
      const data = await analyticsService.getFinancialMetrics(
        targetUserId || userId!,
        timePeriod
      );
      setState(prev => ({ ...prev, financialMetrics: data }));
    } catch (error) {
      handleError(error, 'financial');
    } finally {
      setLoading('financial', false);
    }
  }, [userId, setLoading, setError, handleError]);

  // ================== PERFORMANCE METRICS ==================

  const fetchPerformanceMetrics = useCallback(async (
    targetUserId?: string,
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ) => {
    if (!targetUserId && !userId) return;
    
    setLoading('performance', true);
    setError('performance', null);
    
    try {
      const data = await analyticsService.getPerformanceMetrics(
        targetUserId || userId!,
        timePeriod
      );
      setState(prev => ({ ...prev, performanceMetrics: data }));
    } catch (error) {
      handleError(error, 'performance');
    } finally {
      setLoading('performance', false);
    }
  }, [userId, setLoading, setError, handleError]);

  const fetchJobPerformanceStats = useCallback(async (
    targetUserId?: string,
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ) => {
    if (!targetUserId && !userId) return;
    
    setLoading('jobPerformance', true);
    setError('jobPerformance', null);
    
    try {
      const data = await analyticsService.getJobPerformanceStats(
        targetUserId || userId!,
        timePeriod
      );
      setState(prev => ({ ...prev, jobPerformanceStats: data }));
    } catch (error) {
      handleError(error, 'jobPerformance');
    } finally {
      setLoading('jobPerformance', false);
    }
  }, [userId, setLoading, setError, handleError]);

  // ================== MARKET INSIGHTS ==================

  const fetchMarketInsights = useCallback(async (filters?: AnalyticsFilters) => {
    setLoading('market', true);
    setError('market', null);
    
    try {
      const data = await analyticsService.getMarketInsights(filters);
      setState(prev => ({ ...prev, marketInsights: data }));
    } catch (error) {
      handleError(error, 'market');
    } finally {
      setLoading('market', false);
    }
  }, [setLoading, setError, handleError]);

  const fetchDemandAnalytics = useCallback(async (
    category?: string,
    location?: string
  ) => {
    setLoading('demand', true);
    setError('demand', null);
    
    try {
      const data = await analyticsService.getDemandAnalytics(category, location);
      setState(prev => ({ ...prev, demandAnalytics: data }));
    } catch (error) {
      handleError(error, 'demand');
    } finally {
      setLoading('demand', false);
    }
  }, [setLoading, setError, handleError]);

  // ================== ADMIN DASHBOARD ==================

  const fetchPlatformOverview = useCallback(async (
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ) => {
    setLoading('platform', true);
    setError('platform', null);
    
    try {
      const data = await analyticsService.getPlatformOverview(timePeriod);
      setState(prev => ({ ...prev, platformOverview: data }));
    } catch (error) {
      handleError(error, 'platform');
    } finally {
      setLoading('platform', false);
    }
  }, [setLoading, setError, handleError]);

  const fetchUserAnalytics = useCallback(async (
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ) => {
    setLoading('users', true);
    setError('users', null);
    
    try {
      const data = await analyticsService.getUserAnalytics(timePeriod);
      setState(prev => ({ ...prev, userAnalytics: data }));
    } catch (error) {
      handleError(error, 'users');
    } finally {
      setLoading('users', false);
    }
  }, [setLoading, setError, handleError]);

  const fetchPlatformHealth = useCallback(async () => {
    setLoading('health', true);
    setError('health', null);
    
    try {
      const data = await analyticsService.getPlatformHealth();
      setState(prev => ({ ...prev, platformHealth: data }));
    } catch (error) {
      handleError(error, 'health');
    } finally {
      setLoading('health', false);
    }
  }, [setLoading, setError, handleError]);

  // ================== BUSINESS INTELLIGENCE ==================

  const fetchKPIMetrics = useCallback(async (
    timePeriod: AnalyticsTimePeriod = 'LAST_30_DAYS'
  ) => {
    setLoading('kpi', true);
    setError('kpi', null);
    
    try {
      const data = await analyticsService.getKPIMetrics(timePeriod);
      setState(prev => ({ ...prev, kpiMetrics: data }));
    } catch (error) {
      handleError(error, 'kpi');
    } finally {
      setLoading('kpi', false);
    }
  }, [setLoading, setError, handleError]);

  const fetchPredictiveAnalytics = useCallback(async () => {
    setLoading('predictive', true);
    setError('predictive', null);
    
    try {
      const data = await analyticsService.getPredictiveAnalytics();
      setState(prev => ({ ...prev, predictiveAnalytics: data }));
    } catch (error) {
      handleError(error, 'predictive');
    } finally {
      setLoading('predictive', false);
    }
  }, [setLoading, setError, handleError]);

  const fetchCompetitiveAnalysis = useCallback(async () => {
    setLoading('competitive', true);
    setError('competitive', null);
    
    try {
      const data = await analyticsService.getCompetitiveAnalysis();
      setState(prev => ({ ...prev, competitiveAnalysis: data }));
    } catch (error) {
      handleError(error, 'competitive');
    } finally {
      setLoading('competitive', false);
    }
  }, [setLoading, setError, handleError]);

  // ================== REPORTS AND WIDGETS ==================

  const generateReport = useCallback(async (
    type: 'EARNINGS' | 'PERFORMANCE' | 'MARKET' | 'ADMIN' | 'CUSTOM',
    filters: AnalyticsFilters
  ) => {
    try {
      const report = await analyticsService.generateReport(type, filters, userId);
      setState(prev => ({
        ...prev,
        reports: [...prev.reports, report]
      }));
      return report;
    } catch (error) {
      console.error('Generate report error:', error);
      throw error;
    }
  }, [userId]);

  const fetchDashboardWidgets = useCallback(async (
    dashboardType: 'MECHANIC' | 'CLIENT' | 'ADMIN'
  ) => {
    try {
      const widgets = await analyticsService.getDashboardWidgets(dashboardType);
      setState(prev => ({ ...prev, widgets }));
      return widgets;
    } catch (error) {
      console.error('Fetch dashboard widgets error:', error);
      throw error;
    }
  }, []);

  // ================== FILTER MANAGEMENT ==================

  const updateFilters = useCallback((newFilters: Partial<AnalyticsFilters>) => {
    setState(prev => ({
      ...prev,
      currentFilters: { ...prev.currentFilters, ...newFilters }
    }));
  }, []);

  const updateTimePeriod = useCallback((timePeriod: AnalyticsTimePeriod) => {
    setState(prev => ({
      ...prev,
      timePeriod,
      currentFilters: { ...prev.currentFilters, timePeriod }
    }));
  }, []);

  // ================== SETTER FUNCTIONS ==================

  const setTimePeriod = useCallback((period: AnalyticsTimePeriod) => {
    setState(prev => ({
      ...prev,
      timePeriod: period,
      currentFilters: { ...prev.currentFilters, timePeriod: period }
    }));
  }, []);

  const setFilters = useCallback((filters: Partial<AnalyticsFilters>) => {
    setState(prev => ({
      ...prev,
      currentFilters: { ...prev.currentFilters, ...filters }
    }));
  }, []);

  // ================== REFRESH DATA ==================

  const refreshAllData = useCallback(async () => {
    if (userRole === 'ADMIN') {
      await Promise.allSettled([
        fetchPlatformOverview(state.timePeriod),
        fetchUserAnalytics(state.timePeriod),
        fetchKPIMetrics(state.timePeriod),
        fetchPlatformHealth(),
        fetchMarketInsights(state.currentFilters),
        fetchPredictiveAnalytics(),
        fetchCompetitiveAnalysis()
      ]);
    } else if (userRole === 'MECHANIC' && userId) {
      await Promise.allSettled([
        fetchEarningsAnalytics(userId, state.timePeriod),
        fetchPerformanceMetrics(userId, state.timePeriod),
        fetchFinancialMetrics(userId, state.timePeriod),
        fetchJobPerformanceStats(userId, state.timePeriod),
        fetchMarketInsights(state.currentFilters),
        fetchDemandAnalytics()
      ]);
    } else if (userRole === 'CLIENT' && userId) {
      await Promise.allSettled([
        fetchJobPerformanceStats(userId, state.timePeriod),
        fetchMarketInsights(state.currentFilters),
        fetchDemandAnalytics()
      ]);
    }
  }, [
    userRole,
    userId,
    state.timePeriod,
    state.currentFilters,
    fetchPlatformOverview,
    fetchUserAnalytics,
    fetchKPIMetrics,
    fetchPlatformHealth,
    fetchMarketInsights,
    fetchPredictiveAnalytics,
    fetchCompetitiveAnalysis,
    fetchEarningsAnalytics,
    fetchPerformanceMetrics,
    fetchFinancialMetrics,
    fetchJobPerformanceStats,
    fetchDemandAnalytics
  ]);

  // ================== CLEAR DATA ==================

  const clearError = useCallback((key: keyof UseAnalyticsState['error']) => {
    setError(key, null);
  }, [setError]);

  const clearAllErrors = useCallback(() => {
    setState(prev => ({
      ...prev,
      error: {
        earnings: null,
        performance: null,
        market: null,
        platform: null,
        users: null,
        kpi: null,
        financial: null,
        jobPerformance: null,
        demand: null,
        health: null,
        predictive: null,
        competitive: null,
      }
    }));
  }, []);

  // ================== INITIAL DATA LOAD ==================

  useEffect(() => {
    if (userId || userRole === 'ADMIN') {
      refreshAllData();
    }
  }, [refreshAllData, userId, userRole]);

  // ================== RETURN ANALYTICS HOOK ==================

  return {
    // Data
    ...state,
    
    // Data aliases for convenience
    earningsData: state.earningsAnalytics,
    performanceData: state.performanceMetrics,
    marketData: state.marketInsights,
    platformData: state.platformOverview,
    
    // Actions
    fetchEarningsAnalytics,
    fetchPerformanceMetrics,
    fetchMarketInsights,
    fetchPlatformOverview,
    fetchUserAnalytics,
    fetchKPIMetrics,
    fetchFinancialMetrics,
    fetchJobPerformanceStats,
    fetchDemandAnalytics,
    fetchPlatformHealth,
    fetchPredictiveAnalytics,
    fetchCompetitiveAnalysis,
    
    // Reports and widgets
    generateReport,
    fetchDashboardWidgets,
    
    // Filters
    updateFilters,
    updateTimePeriod,
    setTimePeriod,
    setFilters,
    
    // Utilities
    refreshAllData,
    clearError,
    clearAllErrors,
    
    // Computed values
    hasData: !!(
      state.earningsAnalytics ||
      state.performanceMetrics ||
      state.marketInsights ||
      state.platformOverview
    ),
    
    isLoading: Object.values(state.loading).some(loading => loading),
    hasErrors: Object.values(state.error).some(error => error !== null),
  };
};

export default useAnalytics;
