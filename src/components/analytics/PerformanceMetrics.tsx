import React from "react";
import {
	Clock,
	CheckCircle,
	Star,
	TrendingUp,
	AlertCircle,
	Award,
} from "lucide-react";
import { useAnalytics } from "../../hooks/useAnalytics";
import { AnalyticsChart } from "./AnalyticsChart";
import { AnalyticsTimePeriod } from "../../types/analytics";
import "./PerformanceMetrics.css";

// ================== PERFORMANCE METRICS COMPONENT ==================

export const PerformanceMetrics: React.FC = () => {
	const { performanceData, loading, error, timePeriod, setTimePeriod } =
		useAnalytics();

	const timePeriodOptions = [
		{ value: "7d" as AnalyticsTimePeriod, label: "Last 7 Days" },
		{ value: "30d" as AnalyticsTimePeriod, label: "Last 30 Days" },
		{ value: "90d" as AnalyticsTimePeriod, label: "Last 3 Months" },
		{ value: "1y" as AnalyticsTimePeriod, label: "Last Year" },
	];

	const handleTimePeriodChange = (newPeriod: AnalyticsTimePeriod) => {
		setTimePeriod(newPeriod);
	};

	if (loading) {
		return (
			<div className="performance-metrics loading">
				<div className="loading-spinner"></div>
				<p>Loading performance metrics...</p>
			</div>
		);
	}

	if (error && error.performance) {
		return (
			<div className="performance-metrics error">
				<div className="error-icon">
					<AlertCircle size={48} />
				</div>
				<h3>Unable to Load Performance Data</h3>
				<p>{error.performance}</p>
			</div>
		);
	}

	if (!performanceData) {
		return (
			<div className="performance-metrics empty">
				<div className="empty-icon">📊</div>
				<h3>No Performance Data Available</h3>
				<p>
					Performance metrics will appear here once you start completing jobs.
				</p>
			</div>
		);
	}

	const {
		completionRate,
		averageResponseTime,
		qualityScore,
		onTimeRate,
		customerSatisfaction,
		totalJobs,
		completedJobs,
		cancelledJobs,
		responseTimeHistory,
		completionRateHistory,
		qualityScoreHistory,
		jobStatusBreakdown,
	} = performanceData;

	// Calculate trend indicators
	const getPerformanceTrend = (current: number, previous: number) => {
		if (previous === 0) return "neutral";
		const change = ((current - previous) / previous) * 100;
		return change > 2 ? "up" : change < -2 ? "down" : "neutral";
	};

	const formatResponseTime = (hours: number): string => {
		if (hours < 1) {
			return `${Math.round(hours * 60)}m`;
		} else if (hours < 24) {
			return `${hours.toFixed(1)}h`;
		} else {
			return `${(hours / 24).toFixed(1)}d`;
		}
	};

	const getPerformanceGrade = (
		score: number
	): { grade: string; color: string } => {
		if (score >= 95) return { grade: "A+", color: "#10b981" };
		if (score >= 90) return { grade: "A", color: "#10b981" };
		if (score >= 85) return { grade: "B+", color: "#22c55e" };
		if (score >= 80) return { grade: "B", color: "#84cc16" };
		if (score >= 75) return { grade: "C+", color: "#eab308" };
		if (score >= 70) return { grade: "C", color: "#f59e0b" };
		return { grade: "D", color: "#ef4444" };
	};

	return (
		<div className="performance-metrics">
			{/* Header */}
			<div className="analytics-header">
				<div className="header-content">
					<h2 className="analytics-title">
						<Award className="title-icon" size={28} />
						Performance Metrics
					</h2>
					<p className="analytics-subtitle">
						Track your job completion rates, response times, and quality scores
					</p>
				</div>

				<div className="time-period-selector">
					<label
						htmlFor="performance-time-period-select"
						className="visually-hidden">
						Select time period for performance analytics
					</label>
					<select
						id="performance-time-period-select"
						value={timePeriod}
						onChange={(e) =>
							handleTimePeriodChange(e.target.value as AnalyticsTimePeriod)
						}
						className="time-period-select"
						title="Select time period for performance analytics"
						aria-label="Select time period for performance analytics">
						{timePeriodOptions.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				</div>
			</div>

			{/* Key Performance Indicators */}
			<div className="performance-kpis">
				<div className="kpi-card completion-rate">
					<div className="kpi-header">
						<div className="kpi-icon">
							<CheckCircle size={24} />
						</div>
						<div className="kpi-trend">
							<TrendingUp
								size={16}
								className={`trend-${getPerformanceTrend(
									completionRate.current,
									completionRate.previous
								)}`}
							/>
						</div>
					</div>
					<div className="kpi-value">{completionRate.current.toFixed(1)}%</div>
					<div className="kpi-label">Completion Rate</div>
					<div className="kpi-change">
						{completionRate.change > 0 ? "+" : ""}
						{completionRate.change.toFixed(1)}% from last period
					</div>
				</div>

				<div className="kpi-card response-time">
					<div className="kpi-header">
						<div className="kpi-icon">
							<Clock size={24} />
						</div>
						<div className="kpi-trend">
							<TrendingUp
								size={16}
								className={`trend-${getPerformanceTrend(
									1 / averageResponseTime.current,
									1 / averageResponseTime.previous
								)}`}
							/>
						</div>
					</div>
					<div className="kpi-value">
						{formatResponseTime(averageResponseTime.current)}
					</div>
					<div className="kpi-label">Avg Response Time</div>
					<div className="kpi-change">
						{averageResponseTime.change < 0 ? "" : "+"}
						{averageResponseTime.change.toFixed(1)}h from last period
					</div>
				</div>

				<div className="kpi-card quality-score">
					<div className="kpi-header">
						<div className="kpi-icon">
							<Star size={24} />
						</div>
						<div className="kpi-trend">
							<TrendingUp
								size={16}
								className={`trend-${getPerformanceTrend(
									qualityScore.current,
									qualityScore.previous
								)}`}
							/>
						</div>
					</div>
					<div className="kpi-value">
						{qualityScore.current.toFixed(1)}
						<span
							className="quality-grade"
							data-grade={getPerformanceGrade(qualityScore.current).grade}
							data-color={getPerformanceGrade(qualityScore.current).color}>
							{getPerformanceGrade(qualityScore.current).grade}
						</span>
					</div>
					<div className="kpi-label">Quality Score</div>
					<div className="kpi-change">
						{qualityScore.change > 0 ? "+" : ""}
						{qualityScore.change.toFixed(1)} from last period
					</div>
				</div>

				<div className="kpi-card on-time-rate">
					<div className="kpi-header">
						<div className="kpi-icon">
							<CheckCircle size={24} />
						</div>
						<div className="kpi-trend">
							<TrendingUp
								size={16}
								className={`trend-${getPerformanceTrend(
									onTimeRate.current,
									onTimeRate.previous
								)}`}
							/>
						</div>
					</div>
					<div className="kpi-value">{onTimeRate.current.toFixed(1)}%</div>
					<div className="kpi-label">On-Time Rate</div>
					<div className="kpi-change">
						{onTimeRate.change > 0 ? "+" : ""}
						{onTimeRate.change.toFixed(1)}% from last period
					</div>
				</div>
			</div>

			{/* Performance Charts */}
			<div className="performance-charts">
				<div className="chart-section">
					<div className="chart-container">
						<AnalyticsChart
							data={completionRateHistory}
							type="LINE"
							title="Completion Rate Trend"
							height={300}
							width={600}
							color="#10b981"
							showGrid={true}
							showLabels={true}
						/>
					</div>
				</div>

				<div className="chart-section">
					<div className="chart-container">
						<AnalyticsChart
							data={responseTimeHistory}
							type="BAR"
							title="Response Time History"
							height={300}
							width={600}
							color="#3b82f6"
							showGrid={true}
							showLabels={true}
						/>
					</div>
				</div>

				<div className="chart-section">
					<div className="chart-container">
						<AnalyticsChart
							data={qualityScoreHistory}
							type="AREA"
							title="Quality Score Over Time"
							height={300}
							width={600}
							color="#8b5cf6"
							showGrid={true}
							showLabels={true}
						/>
					</div>
				</div>

				<div className="chart-section">
					<div className="chart-container">
						<AnalyticsChart
							data={jobStatusBreakdown}
							type="PIE"
							title="Job Status Breakdown"
							height={300}
							width={400}
							showLegend={true}
							showLabels={true}
						/>
					</div>
				</div>
			</div>

			{/* Performance Summary */}
			<div className="performance-summary">
				<div className="summary-card">
					<h3>Job Statistics</h3>
					<div className="job-stats">
						<div className="stat-item">
							<span className="stat-label">Total Jobs</span>
							<span className="stat-value">{totalJobs}</span>
						</div>
						<div className="stat-item">
							<span className="stat-label">Completed</span>
							<span className="stat-value completed">{completedJobs}</span>
						</div>
						<div className="stat-item">
							<span className="stat-label">Cancelled</span>
							<span className="stat-value cancelled">{cancelledJobs}</span>
						</div>
						<div className="stat-item">
							<span className="stat-label">Success Rate</span>
							<span className="stat-value success-rate">
								{((completedJobs / totalJobs) * 100).toFixed(1)}%
							</span>
						</div>
					</div>
				</div>

				<div className="summary-card">
					<h3>Customer Satisfaction</h3>
					<div className="satisfaction-score">
						<div className="score-circle">
							<div className="score-value">
								{customerSatisfaction.toFixed(1)}
							</div>
							<div className="score-max">/5.0</div>
						</div>
						<div className="score-stars">
							{[1, 2, 3, 4, 5].map((star) => (
								<Star
									key={star}
									size={20}
									className={
										star <= Math.round(customerSatisfaction)
											? "star-filled"
											: "star-empty"
									}
								/>
							))}
						</div>
						<div className="score-description">
							{customerSatisfaction >= 4.5
								? "Excellent"
								: customerSatisfaction >= 4.0
								? "Very Good"
								: customerSatisfaction >= 3.5
								? "Good"
								: customerSatisfaction >= 3.0
								? "Fair"
								: "Needs Improvement"}
						</div>
					</div>
				</div>

				<div className="summary-card">
					<h3>Performance Insights</h3>
					<div className="insights-list">
						{completionRate.current >= 95 && (
							<div className="insight positive">
								🎉 Excellent completion rate! Keep up the great work.
							</div>
						)}
						{averageResponseTime.current <= 2 && (
							<div className="insight positive">
								⚡ Outstanding response time! Customers appreciate quick
								responses.
							</div>
						)}
						{qualityScore.current >= 90 && (
							<div className="insight positive">
								⭐ High quality work! Your attention to detail shows.
							</div>
						)}
						{completionRate.current < 80 && (
							<div className="insight warning">
								📈 Consider improving completion rate to attract more customers.
							</div>
						)}
						{averageResponseTime.current > 24 && (
							<div className="insight warning">
								⏰ Try to respond to job requests more quickly to improve
								competitiveness.
							</div>
						)}
						{qualityScore.current < 80 && (
							<div className="insight warning">
								🔧 Focus on quality improvements to boost your reputation.
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default PerformanceMetrics;
