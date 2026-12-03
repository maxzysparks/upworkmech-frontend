import React, { useEffect } from "react";
import { useAnalytics } from "../../hooks/useAnalytics";
import { useAuth } from "../Auth";
import { AnalyticsChart } from "./AnalyticsChart";
import { AnalyticsTimePeriod } from "../../types/analytics";
import {
	DollarSign,
	TrendingUp,
	Calendar,
	CreditCard,
	Wallet,
	Target,
	Award,
	AlertTriangle,
} from "lucide-react";
import "./EarningsAnalytics.css";

// ================== INTERFACES ==================

interface EarningsAnalyticsProps {
	userId?: string;
	className?: string;
}

interface MetricCardProps {
	title: string;
	value: string | number;
	change?: number;
	trend?: "UP" | "DOWN" | "STABLE";
	icon: React.ReactNode;
	color?: string;
	loading?: boolean;
}

// ================== UTILITY FUNCTIONS ==================

const formatCurrency = (amount: number): string => {
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: 2,
	}).format(amount);
};

const formatPercentage = (value: number): string => {
	const sign = value > 0 ? "+" : "";
	return `${sign}${value.toFixed(1)}%`;
};

const getTrendIcon = (trend?: "UP" | "DOWN" | "STABLE") => {
	switch (trend) {
		case "UP":
			return <TrendingUp size={16} className="trend-up" />;
		case "DOWN":
			return (
				<TrendingUp
					size={16}
					className="trend-down"
					style={{
						// Transform required to flip icon - inline styles necessary for dynamic transforms
						transform: "scaleY(-1)",
					}}
				/>
			);
		default:
			return null;
	}
};

// ================== METRIC CARD COMPONENT ==================

const MetricCard: React.FC<MetricCardProps> = ({
	title,
	value,
	change,
	trend,
	icon,
	color = "#3b82f6",
	loading = false,
}) => {
	if (loading) {
		return (
			<div className="metric-card loading">
				<div className="metric-header">
					<div className="metric-icon skeleton"></div>
					<div className="metric-title skeleton"></div>
				</div>
				<div className="metric-value skeleton"></div>
				<div className="metric-change skeleton"></div>
			</div>
		);
	}

	return (
		<div className="metric-card">
			<div className="metric-header">
				<div
					className={`metric-icon ${
						color === "#10b981"
							? "green"
							: color === "#3b82f6"
							? "blue"
							: color === "#8b5cf6"
							? "purple"
							: color === "#f59e0b"
							? "orange"
							: "default"
					}`}>
					{icon}
				</div>
				<h4 className="metric-title">{title}</h4>
			</div>
			<div className="metric-value">
				{typeof value === "number" ? formatCurrency(value) : value}
			</div>
			{change !== undefined && (
				<div className={`metric-change ${trend?.toLowerCase()}`}>
					{getTrendIcon(trend)}
					<span>{formatPercentage(change)}</span>
					<span className="change-period">vs last month</span>
				</div>
			)}
		</div>
	);
};

// ================== PAYMENT BAR COMPONENT ==================

const PaymentBar: React.FC<{ percentage: number }> = ({ percentage }) => {
	const barRef = React.useRef<HTMLDivElement>(null);

	React.useEffect(() => {
		if (barRef.current) {
			barRef.current.style.width = `${percentage}%`;
		}
	}, [percentage]);

	return (
		<div className="payment-bar">
			<div className="payment-bar-fill" ref={barRef}></div>
		</div>
	);
};

// ================== MAIN COMPONENT ==================

export const EarningsAnalytics: React.FC<EarningsAnalyticsProps> = ({
	userId,
	className = "",
}) => {
	const { user } = useAuth();
	const {
		earningsAnalytics,
		financialMetrics,
		loading,
		error,
		fetchEarningsAnalytics,
		fetchFinancialMetrics,
		timePeriod,
		updateTimePeriod,
	} = useAnalytics(userId || user?.id, user?.role);

	// Fetch data on component mount and when timePeriod changes
	useEffect(() => {
		if (userId || user?.id) {
			fetchEarningsAnalytics(userId, timePeriod);
			fetchFinancialMetrics(userId, timePeriod);
		}
	}, [
		userId,
		user?.id,
		timePeriod,
		fetchEarningsAnalytics,
		fetchFinancialMetrics,
	]);

	const handleTimePeriodChange = (newPeriod: AnalyticsTimePeriod) => {
		updateTimePeriod(newPeriod);
	};

	const timePeriodOptions: { value: AnalyticsTimePeriod; label: string }[] = [
		{ value: "TODAY", label: "Today" },
		{ value: "YESTERDAY", label: "Yesterday" },
		{ value: "LAST_7_DAYS", label: "Last 7 days" },
		{ value: "LAST_30_DAYS", label: "Last 30 days" },
		{ value: "LAST_3_MONTHS", label: "Last 3 months" },
		{ value: "LAST_6_MONTHS", label: "Last 6 months" },
		{ value: "LAST_YEAR", label: "Last year" },
		{ value: "ALL_TIME", label: "All time" },
	];

	if (error.earnings) {
		return (
			<div className={`earnings-analytics error ${className}`}>
				<div className="error-state">
					<AlertTriangle size={48} className="error-icon" />
					<h3>Unable to load earnings data</h3>
					<p>{error.earnings}</p>
					<button
						onClick={() => fetchEarningsAnalytics(userId, timePeriod)}
						className="retry-button">
						Try Again
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className={`earnings-analytics ${className}`}>
			{/* Header */}
			<div className="analytics-header">
				<div className="header-content">
					<h2 className="analytics-title">
						<DollarSign size={24} />
						Earnings Analytics
					</h2>
					<p className="analytics-subtitle">
						Track your financial performance and income trends
					</p>
				</div>

				<div className="time-period-selector">
					<label htmlFor="time-period-select" className="visually-hidden">
						Select time period for analytics
					</label>
					<select
						id="time-period-select"
						value={timePeriod}
						onChange={(e) =>
							handleTimePeriodChange(e.target.value as AnalyticsTimePeriod)
						}
						className="time-period-select"
						title="Select time period for analytics"
						aria-label="Select time period for analytics">
						{timePeriodOptions.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				</div>
			</div>

			{/* Key Metrics Grid */}
			<div className="metrics-grid">
				<MetricCard
					title="Total Earnings"
					value={earningsAnalytics?.totalEarnings || 0}
					change={earningsAnalytics?.earningsGrowth.monthly}
					trend={
						earningsAnalytics?.earningsGrowth.monthly &&
						earningsAnalytics.earningsGrowth.monthly > 0
							? "UP"
							: "DOWN"
					}
					icon={<DollarSign size={20} />}
					color="#10b981"
					loading={loading.earnings}
				/>

				<MetricCard
					title="Monthly Earnings"
					value={earningsAnalytics?.monthlyEarnings || 0}
					change={earningsAnalytics?.earningsGrowth.monthly}
					trend={
						earningsAnalytics?.earningsGrowth.monthly &&
						earningsAnalytics.earningsGrowth.monthly > 0
							? "UP"
							: "DOWN"
					}
					icon={<Calendar size={20} />}
					color="#3b82f6"
					loading={loading.earnings}
				/>

				<MetricCard
					title="Weekly Earnings"
					value={earningsAnalytics?.weeklyEarnings || 0}
					change={earningsAnalytics?.earningsGrowth.weekly}
					trend={
						earningsAnalytics?.earningsGrowth.weekly &&
						earningsAnalytics.earningsGrowth.weekly > 0
							? "UP"
							: "DOWN"
					}
					icon={<TrendingUp size={20} />}
					color="#8b5cf6"
					loading={loading.earnings}
				/>

				<MetricCard
					title="Average Job Value"
					value={financialMetrics?.averageJobValue || 0}
					icon={<Target size={20} />}
					color="#f59e0b"
					loading={loading.financial}
				/>
			</div>

			{/* Earnings Chart */}
			<div className="chart-section">
				<div className="chart-header">
					<h3>Earnings Trend</h3>
					<p>Daily earnings over the selected period</p>
				</div>

				{loading.earnings ? (
					<div className="chart-skeleton">
						<div className="skeleton-chart"></div>
					</div>
				) : earningsAnalytics?.earningsHistory ? (
					<AnalyticsChart
						data={earningsAnalytics.earningsHistory}
						type="AREA"
						title=""
						height={350}
						color="#10b981"
						showGrid={true}
						showLabels={false}
					/>
				) : (
					<div className="no-data">
						<DollarSign size={48} className="no-data-icon" />
						<p>No earnings data available for the selected period</p>
					</div>
				)}
			</div>

			{/* Earnings Breakdown */}
			<div className="breakdown-section">
				<h3>Earnings Breakdown</h3>

				<div className="breakdown-grid">
					<div className="breakdown-card">
						<div className="breakdown-header">
							<Award size={20} className="breakdown-icon" />
							<h4>Completed Jobs</h4>
						</div>
						<div className="breakdown-value">
							{formatCurrency(
								earningsAnalytics?.earningsBreakdown.completedJobs || 0
							)}
						</div>
						<div className="breakdown-percentage">
							{earningsAnalytics?.totalEarnings
								? `${(
										(earningsAnalytics.earningsBreakdown.completedJobs /
											earningsAnalytics.totalEarnings) *
										100
								  ).toFixed(1)}%`
								: "0%"}{" "}
							of total
						</div>
					</div>

					<div className="breakdown-card">
						<div className="breakdown-header">
							<TrendingUp size={20} className="breakdown-icon" />
							<h4>Bonuses</h4>
						</div>
						<div className="breakdown-value">
							{formatCurrency(
								earningsAnalytics?.earningsBreakdown.bonuses || 0
							)}
						</div>
						<div className="breakdown-percentage">
							{earningsAnalytics?.totalEarnings
								? `${(
										(earningsAnalytics.earningsBreakdown.bonuses /
											earningsAnalytics.totalEarnings) *
										100
								  ).toFixed(1)}%`
								: "0%"}{" "}
							of total
						</div>
					</div>

					<div className="breakdown-card">
						<div className="breakdown-header">
							<Wallet size={20} className="breakdown-icon" />
							<h4>Tips</h4>
						</div>
						<div className="breakdown-value">
							{formatCurrency(earningsAnalytics?.earningsBreakdown.tips || 0)}
						</div>
						<div className="breakdown-percentage">
							{earningsAnalytics?.totalEarnings
								? `${(
										(earningsAnalytics.earningsBreakdown.tips /
											earningsAnalytics.totalEarnings) *
										100
								  ).toFixed(1)}%`
								: "0%"}{" "}
							of total
						</div>
					</div>
				</div>
			</div>

			{/* Payment Methods */}
			<div className="payment-methods-section">
				<h3>Payment Methods</h3>

				<div className="payment-methods-grid">
					{earningsAnalytics?.paymentMethods.map((method, index) => (
						<div key={index} className="payment-method-card">
							<div className="payment-method-header">
								<CreditCard size={20} className="payment-icon" />
								<h4>{method.method}</h4>
							</div>
							<div className="payment-amount">
								{formatCurrency(method.amount)}
							</div>
							<div className="payment-percentage">
								{method.percentage.toFixed(1)}% of total
							</div>
							<PaymentBar percentage={method.percentage} />
						</div>
					))}
				</div>
			</div>

			{/* Financial Summary */}
			{financialMetrics && (
				<div className="financial-summary">
					<h3>Financial Summary</h3>

					<div className="summary-grid">
						<div className="summary-item">
							<div className="summary-label">Revenue</div>
							<div className="summary-value positive">
								{formatCurrency(financialMetrics.revenue)}
							</div>
						</div>

						<div className="summary-item">
							<div className="summary-label">Expenses</div>
							<div className="summary-value negative">
								{formatCurrency(financialMetrics.expenses)}
							</div>
						</div>

						<div className="summary-item">
							<div className="summary-label">Profit</div>
							<div className="summary-value positive">
								{formatCurrency(financialMetrics.profit)}
							</div>
						</div>

						<div className="summary-item">
							<div className="summary-label">Profit Margin</div>
							<div className="summary-value">
								{financialMetrics.profitMargin.toFixed(1)}%
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Projections */}
			{earningsAnalytics?.projectedEarnings && (
				<div className="projections-section">
					<h3>Earnings Projections</h3>

					<div className="projections-grid">
						<div className="projection-card">
							<h4>Next Month</h4>
							<div className="projection-value">
								{formatCurrency(earningsAnalytics.projectedEarnings.nextMonth)}
							</div>
							<div className="projection-note">Based on current trends</div>
						</div>

						<div className="projection-card">
							<h4>Next Quarter</h4>
							<div className="projection-value">
								{formatCurrency(
									earningsAnalytics.projectedEarnings.nextQuarter
								)}
							</div>
							<div className="projection-note">Projected growth trajectory</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default EarningsAnalytics;
