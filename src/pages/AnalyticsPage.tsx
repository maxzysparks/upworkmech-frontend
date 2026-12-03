import React, { useState } from "react";
import { useAuth } from "../components/Auth";
import { EarningsAnalytics } from "../components/analytics/EarningsAnalytics";
import { PerformanceMetrics } from "../components/analytics/PerformanceMetrics";
import { MarketInsights } from "../components/analytics/MarketInsights";
import { ReportsExport } from "../components/analytics/ReportsExport";
import {
	BarChart3,
	TrendingUp,
	DollarSign,
	Calendar,
	Download,
	RefreshCw,
	Settings,
} from "lucide-react";
import "./AnalyticsPage.css";

// ================== INTERFACES ==================

interface AnalyticsPageProps {
	className?: string;
}

// ================== MAIN COMPONENT ==================

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
	className = "",
}) => {
	const { user } = useAuth();
	const [activeTab, setActiveTab] = useState<
		"earnings" | "performance" | "market" | "reports"
	>("earnings");
	const [isRefreshing, setIsRefreshing] = useState(false);

	const handleRefresh = async () => {
		setIsRefreshing(true);
		// Simulate refresh delay
		await new Promise((resolve) => setTimeout(resolve, 1000));
		setIsRefreshing(false);
	};

	const handleExport = () => {
		// Export functionality would be implemented here
		console.log("Exporting analytics data...");
	};

	const tabs = [
		{
			id: "earnings" as const,
			label: "Earnings",
			icon: <DollarSign size={20} />,
			description: "Financial performance and income trends",
		},
		{
			id: "performance" as const,
			label: "Performance",
			icon: <TrendingUp size={20} />,
			description: "Job completion rates and quality metrics",
		},
		{
			id: "market" as const,
			label: "Market Insights",
			icon: <BarChart3 size={20} />,
			description: "Market trends and pricing analysis",
		},
		{
			id: "reports" as const,
			label: "Reports",
			icon: <Calendar size={20} />,
			description: "Custom reports and data exports",
		},
	];

	const isAdmin = user?.role === "ADMIN";
	const isMechanic = user?.role === "MECHANIC";
	const isClient = user?.role === "CLIENT";

	// Different tabs available based on user role
	const availableTabs = tabs.filter((tab) => {
		if (isAdmin) return true; // Admin sees all tabs
		if (isMechanic)
			return ["earnings", "performance", "market"].includes(tab.id);
		if (isClient) return ["market", "reports"].includes(tab.id);
		return false;
	});

	return (
		<div className={`analytics-page ${className}`}>
			{/* Page Header */}
			<div className="analytics-page-header">
				<div className="header-content">
					<div className="page-title-section">
						<div className="page-icon">
							<BarChart3 size={32} />
						</div>
						<div className="page-title-content">
							<h1 className="page-title">Analytics Dashboard</h1>
							<p className="page-subtitle">
								{isAdmin && "Platform-wide analytics and insights"}
								{isMechanic && "Track your performance and earnings"}
								{isClient && "Market insights and project analytics"}
							</p>
						</div>
					</div>

					<div className="header-actions">
						<button
							onClick={handleRefresh}
							className={`action-button refresh ${
								isRefreshing ? "loading" : ""
							}`}
							disabled={isRefreshing}
							title="Refresh data">
							<RefreshCw size={18} className={isRefreshing ? "spinning" : ""} />
							{isRefreshing ? "Refreshing..." : "Refresh"}
						</button>

						<button
							onClick={handleExport}
							className="action-button export"
							title="Export data">
							<Download size={18} />
							Export
						</button>

						<button
							className="action-button settings"
							title="Analytics settings">
							<Settings size={18} />
						</button>
					</div>
				</div>

				{/* Tab Navigation */}
				<div className="analytics-tabs">
					{availableTabs.map((tab) => (
						<button
							key={tab.id}
							onClick={() => setActiveTab(tab.id)}
							className={`analytics-tab ${
								activeTab === tab.id ? "active" : ""
							}`}
							title={tab.description}>
							<div className="tab-icon">{tab.icon}</div>
							<div className="tab-content">
								<span className="tab-label">{tab.label}</span>
								<span className="tab-description">{tab.description}</span>
							</div>
						</button>
					))}
				</div>
			</div>

			{/* Tab Content */}
			<div className="analytics-content">
				{activeTab === "earnings" && (
					<div
						className="tab-panel"
						role="tabpanel"
						aria-labelledby="earnings-tab">
						<EarningsAnalytics
							userId={user?.id}
							className="analytics-section"
						/>
					</div>
				)}

				{activeTab === "performance" && (
					<div
						className="tab-panel"
						role="tabpanel"
						aria-labelledby="performance-tab">
						<PerformanceMetrics />
					</div>
				)}

				{activeTab === "market" && (
					<div
						className="tab-panel"
						role="tabpanel"
						aria-labelledby="market-tab">
						<MarketInsights />
					</div>
				)}

				{activeTab === "reports" && (
					<div
						className="tab-panel"
						role="tabpanel"
						aria-labelledby="reports-tab">
						<ReportsExport />
					</div>
				)}
			</div>
		</div>
	);
};

export default AnalyticsPage;
