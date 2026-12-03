import React from "react";
import {
	TrendingUp,
	TrendingDown,
	DollarSign,
	Users,
	BarChart3,
	AlertCircle,
} from "lucide-react";
import { AnalyticsChart } from "./AnalyticsChart";
import { useAnalytics } from "../../hooks/useAnalytics";
import { AnalyticsTimePeriod } from "../../types/analytics";
import "./MarketInsights.css";

// ================== INTERFACES ==================

interface PricingCardProps {
	category: string;
	recommendedPrice: number;
	averagePrice: number;
	competitorPrice: number;
	priceRange: { min: number; max: number };
}

interface DemandTrendProps {
	category: string;
	demand: number;
	growth: number;
	seasonality: Array<{ date: string; value: number; label?: string }>;
}

// ================== UTILITY FUNCTIONS ==================

const formatCurrency = (amount: number): string => {
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: 0,
		maximumFractionDigits: 0,
	}).format(amount);
};

const formatPercentage = (value: number): string => {
	return `${value.toFixed(1)}%`;
};

const getDemandLevel = (demand: number): { level: string; color: string } => {
	if (demand >= 80) return { level: "High", color: "#10b981" };
	if (demand >= 60) return { level: "Medium", color: "#f59e0b" };
	if (demand >= 40) return { level: "Low", color: "#ef4444" };
	return { level: "Very Low", color: "#6b7280" };
};

const getTrendIcon = (growth: number) => {
	if (growth > 5) {
		return <TrendingUp size={16} className="trend-up" />;
	} else if (growth < -5) {
		return <TrendingDown size={16} className="trend-down" />;
	}
	return null;
};

// ================== PRICING RECOMMENDATION CARD ==================

const PricingCard: React.FC<PricingCardProps> = ({
	category,
	recommendedPrice,
	averagePrice,
	competitorPrice,
	priceRange,
}) => {
	const priceDifference = recommendedPrice - averagePrice;
	const priceDifferencePercentage = (priceDifference / averagePrice) * 100;

	// Calculate competitiveness based on price comparison
	const getCompetitiveness = (): "high" | "medium" | "low" => {
		if (recommendedPrice <= priceRange.min * 1.1) return "high";
		if (recommendedPrice <= priceRange.max * 0.9) return "medium";
		return "low";
	};

	const competitiveness = getCompetitiveness();

	return (
		<div className="pricing-card">
			<div className="pricing-header">
				<h4 className="pricing-category">{category}</h4>
				<div className="competitiveness-badge" data-level={competitiveness}>
					{competitiveness} competitiveness
				</div>
			</div>

			<div className="pricing-content">
				<div className="price-section">
					<div className="suggested-price">
						<label className="price-label">Recommended Price</label>
						<div className="price-value">
							{formatCurrency(recommendedPrice)}
						</div>
					</div>

					<div className="market-comparison">
						<div className="market-average">
							<span className="market-label">Market Average:</span>
							<span className="market-value">
								{formatCurrency(averagePrice)}
							</span>
						</div>
						<div
							className={`price-difference ${
								priceDifference >= 0 ? "higher" : "lower"
							}`}>
							{priceDifference >= 0 ? "+" : ""}
							{formatCurrency(Math.abs(priceDifference))}
							<span className="difference-percentage">
								({priceDifferencePercentage >= 0 ? "+" : ""}
								{priceDifferencePercentage.toFixed(1)}%)
							</span>
						</div>
					</div>
				</div>

				<div className="price-range-section">
					<div className="price-range">
						<span className="range-label">Price Range:</span>
						<span className="range-value">
							{formatCurrency(priceRange.min)} -{" "}
							{formatCurrency(priceRange.max)}
						</span>
					</div>
					<div className="competitor-price">
						<span className="competitor-label">Top Competitor:</span>
						<span className="competitor-value">
							{formatCurrency(competitorPrice)}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

// ================== DEMAND TREND COMPONENT ==================

const DemandTrend: React.FC<DemandTrendProps> = ({
	category,
	demand,
	growth,
	seasonality,
}) => {
	const demandInfo = getDemandLevel(demand);

	return (
		<div className="demand-trend-card">
			<div className="demand-header">
				<h4 className="demand-category">{category}</h4>
				<div className="demand-metrics">
					<div className="demand-score">
						<span className="score-value">{demand}</span>
						<span className="score-max">/100</span>
					</div>
					<div className="growth-indicator">
						{getTrendIcon(growth)}
						<span
							className={`growth-value ${
								growth >= 0 ? "positive" : "negative"
							}`}>
							{growth >= 0 ? "+" : ""}
							{growth.toFixed(1)}%
						</span>
					</div>
				</div>
			</div>

			<div className="demand-chart">
				<AnalyticsChart
					data={seasonality}
					type="LINE"
					title={`${category} Demand Trend`}
					height={200}
					width={400}
					color={demandInfo.color}
					showGrid={true}
					showLabels={false}
				/>
			</div>

			<div className="demand-footer">
				<span
					className="demand-status"
					data-level={demandInfo.level.toLowerCase()}>
					{demandInfo.level} Demand
				</span>
				<span className="trend-description">
					{growth > 10
						? "🚀 Rapidly growing"
						: growth > 5
						? "📈 Growing steadily"
						: growth > 0
						? "➡️ Stable growth"
						: growth > -5
						? "⚠️ Slight decline"
						: "📉 Declining"}
				</span>
			</div>
		</div>
	);
};

// ================== DEMAND BAR COMPONENT ==================

const DemandBar: React.FC<{ percentage: number; level: string }> = ({
	percentage,
	level,
}) => {
	const barRef = React.useRef<HTMLDivElement>(null);

	React.useEffect(() => {
		if (barRef.current) {
			barRef.current.style.width = `${percentage}%`;
		}
	}, [percentage]);

	return (
		<div className="demand-bar">
			<div
				className="demand-bar-fill"
				ref={barRef}
				data-level={level.toLowerCase()}
			/>
		</div>
	);
};

// ================== MAIN MARKET INSIGHTS COMPONENT ==================

export const MarketInsights: React.FC = () => {
	const { marketData, loading, error, timePeriod, setTimePeriod } =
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

	if (loading.market) {
		return (
			<div className="market-insights loading">
				<div className="loading-spinner">
					<div className="spinner"></div>
					<p>Loading market insights...</p>
				</div>
			</div>
		);
	}

	if (error?.market) {
		return (
			<div className="market-insights error">
				<div className="error-content">
					<AlertCircle size={48} className="error-icon" />
					<h3>Unable to Load Market Data</h3>
					<p>{error.market}</p>
					<button
						className="retry-button"
						onClick={() => window.location.reload()}>
						Retry
					</button>
				</div>
			</div>
		);
	}

	if (!marketData) {
		return (
			<div className="market-insights empty">
				<div className="empty-state">
					<div className="empty-icon">📊</div>
					<div className="empty-text">No market data available</div>
				</div>
			</div>
		);
	}

	return (
		<div className="market-insights">
			{/* Header */}
			<div className="market-header">
				<div className="header-content">
					<h2 className="market-title">
						<BarChart3 className="title-icon" />
						Market Insights
					</h2>
					<p className="market-subtitle">
						Get data-driven pricing recommendations and demand analytics
					</p>
				</div>

				<div className="time-period-selector">
					<label
						htmlFor="market-time-period-select"
						className="visually-hidden">
						Select time period for market insights
					</label>
					<select
						id="market-time-period-select"
						value={timePeriod}
						onChange={(e) =>
							handleTimePeriodChange(e.target.value as AnalyticsTimePeriod)
						}
						className="time-period-select"
						title="Select time period for market insights"
						aria-label="Select time period for market insights">
						{timePeriodOptions.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				</div>
			</div>

			{/* Market Overview */}
			<div className="market-overview">
				<div className="overview-card">
					<div className="overview-icon">
						<DollarSign size={24} />
					</div>
					<div className="overview-content">
						<div className="overview-value">
							{formatCurrency(
								marketData.pricingRecommendations.reduce(
									(avg, rec) => avg + rec.averagePrice,
									0
								) / marketData.pricingRecommendations.length
							)}
						</div>
						<div className="overview-label">Average Market Price</div>
					</div>
				</div>

				<div className="overview-card">
					<div className="overview-icon">
						<Users size={24} />
					</div>
					<div className="overview-content">
						<div className="overview-value">
							{marketData.popularServices.length}
						</div>
						<div className="overview-label">Popular Services</div>
					</div>
				</div>

				<div className="overview-card">
					<div className="overview-icon">
						<TrendingUp size={24} />
					</div>
					<div className="overview-content">
						<div className="overview-value">
							{formatPercentage(
								marketData.popularServices.reduce(
									(avg, service) => avg + service.growth,
									0
								) / marketData.popularServices.length
							)}
						</div>
						<div className="overview-label">Average Growth</div>
					</div>
				</div>
			</div>

			{/* Pricing Recommendations */}
			<div className="pricing-section">
				<h3 className="section-title">Pricing Recommendations</h3>
				<p className="section-description">
					Optimize your pricing based on market demand and competition
				</p>

				<div className="pricing-grid">
					{marketData.pricingRecommendations.map((rec) => (
						<PricingCard
							key={rec.category}
							category={rec.category}
							recommendedPrice={rec.recommendedPrice}
							averagePrice={rec.averagePrice}
							competitorPrice={rec.competitorPrice}
							priceRange={rec.priceRange}
						/>
					))}
				</div>
			</div>

			{/* Demand Trends */}
			<div className="demand-section">
				<h3 className="section-title">Demand Trends</h3>
				<p className="section-description">
					Monitor market demand patterns to identify opportunities
				</p>

				<div className="demand-grid">
					{marketData.demandTrends.map((trend) => (
						<DemandTrend
							key={trend.category}
							category={trend.category}
							demand={trend.demand}
							growth={trend.growth}
							seasonality={trend.seasonality}
						/>
					))}
				</div>
			</div>

			{/* Popular Services */}
			<div className="services-section">
				<h3 className="section-title">Popular Services</h3>
				<p className="section-description">
					High-demand services with growth potential
				</p>

				<div className="services-grid">
					{marketData.popularServices.map((service) => (
						<div key={service.service} className="service-card">
							<div className="service-header">
								<h4 className="service-name">{service.service}</h4>
								<div className="service-trend">
									{getTrendIcon(service.growth)}
									<span
										className={`growth-value ${
											service.growth >= 0 ? "positive" : "negative"
										}`}>
										{service.growth >= 0 ? "+" : ""}
										{service.growth.toFixed(1)}%
									</span>
								</div>
							</div>

							<div className="service-metrics">
								<div className="metric">
									<span className="metric-label">Demand:</span>
									<span className="metric-value">{service.demand}/100</span>
								</div>
								<div className="metric">
									<span className="metric-label">Avg Price:</span>
									<span className="metric-value">
										{formatCurrency(service.averagePrice)}
									</span>
								</div>
							</div>

							<DemandBar
								percentage={service.demand}
								level={getDemandLevel(service.demand).level}
							/>
						</div>
					))}
				</div>
			</div>

			{/* Market Opportunities */}
			<div className="opportunities-section">
				<h3 className="section-title">Market Opportunities</h3>
				<div className="opportunities-list">
					{marketData.marketOpportunities.map((opportunity, index) => (
						<div key={index} className="opportunity-card">
							<div className="opportunity-icon">
								{opportunity.difficulty === "LOW"
									? "�"
									: opportunity.difficulty === "MEDIUM"
									? "�"
									: "🔴"}
							</div>
							<div className="opportunity-content">
								<h4 className="opportunity-title">{opportunity.category}</h4>
								<p className="opportunity-description">
									{opportunity.opportunity}
								</p>
								<div className="opportunity-details">
									<span className="opportunity-potential">
										Potential: {opportunity.potential}/100
									</span>
									<span
										className={`opportunity-difficulty ${opportunity.difficulty.toLowerCase()}`}>
										{opportunity.difficulty} difficulty
									</span>
								</div>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
};

export default MarketInsights;
