import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/Auth";
import "./ReportsPage.css";

interface JobStats {
	totalJobs: number;
	completedJobs: number;
	activeJobs: number;
	cancelledJobs: number;
	totalSpent: number;
	averageJobCost: number;
	averageCompletionTime: number;
}

interface SpendingData {
	month: string;
	amount: number;
	jobs: number;
}

interface TopMechanic {
	id: string;
	name: string;
	avatar: string;
	jobsCompleted: number;
	totalEarned: number;
	averageRating: number;
	specialties: string[];
}

const ReportsPage: React.FC = () => {
	const { user } = useAuth();
	const navigate = useNavigate();
	const [loading, setLoading] = useState(true);
	const [activeTab, setActiveTab] = useState<
		"overview" | "spending" | "mechanics" | "jobs"
	>("overview");
	const [jobStats, setJobStats] = useState<JobStats | null>(null);
	const [spendingData, setSpendingData] = useState<SpendingData[]>([]);
	const [topMechanics, setTopMechanics] = useState<TopMechanic[]>([]);

	// Mock data - replace with actual API calls
	useEffect(() => {
		const mockJobStats: JobStats = {
			totalJobs: 23,
			completedJobs: 18,
			activeJobs: 3,
			cancelledJobs: 2,
			totalSpent: 1250000,
			averageJobCost: 54348,
			averageCompletionTime: 4.2,
		};

		const mockSpendingData: SpendingData[] = [
			{ month: "Jan", amount: 120000, jobs: 3 },
			{ month: "Feb", amount: 95000, jobs: 2 },
			{ month: "Mar", amount: 180000, jobs: 4 },
			{ month: "Apr", amount: 210000, jobs: 5 },
			{ month: "May", amount: 155000, jobs: 3 },
			{ month: "Jun", amount: 240000, jobs: 6 },
		];

		const mockTopMechanics: TopMechanic[] = [
			{
				id: "1",
				name: "Adebayo Olumide",
				avatar: "👨‍🔧",
				jobsCompleted: 5,
				totalEarned: 285000,
				averageRating: 4.9,
				specialties: ["Engine Repair", "Transmission"],
			},
			{
				id: "2",
				name: "Fatima Mohammed",
				avatar: "👩‍🔧",
				jobsCompleted: 4,
				totalEarned: 220000,
				averageRating: 4.8,
				specialties: ["Electrical", "AC Repair"],
			},
			{
				id: "3",
				name: "Chinedu Okafor",
				avatar: "👨‍🔧",
				jobsCompleted: 3,
				totalEarned: 185000,
				averageRating: 4.7,
				specialties: ["Body Work", "Paint"],
			},
		];

		// Simulate API loading
		setTimeout(() => {
			setJobStats(mockJobStats);
			setSpendingData(mockSpendingData);
			setTopMechanics(mockTopMechanics);
			setLoading(false);
		}, 1000);
	}, []);

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	const getCompletionRate = () => {
		if (!jobStats) return 0;
		return Math.round((jobStats.completedJobs / jobStats.totalJobs) * 100);
	};

	if (!user || user.role !== "CLIENT") {
		return (
			<div className="page-container access-denied">
				<h1>Access Denied</h1>
				<p>This page is only available for clients.</p>
			</div>
		);
	}

	if (loading) {
		return (
			<div className="page-container">
				<div className="loading-container">
					<div className="loading-spinner"></div>
					<p>Loading your reports...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="page-container">
			<div className="page-header">
				<div className="page-header-top">
					<button
						className="back-button"
						onClick={() => navigate("/dashboard")}
						title="Back to Dashboard">
						← Back to Dashboard
					</button>
				</div>
				<h1 className="page-title">📊 Reports & Analytics</h1>
				<p className="page-subtitle">
					Track your spending, job history, and performance metrics
				</p>
			</div>

			{/* Tab Navigation */}
			<div className="reports-tabs">
				<button
					className={`tab-button ${activeTab === "overview" ? "active" : ""}`}
					onClick={() => setActiveTab("overview")}>
					📊 Overview
				</button>
				<button
					className={`tab-button ${activeTab === "spending" ? "active" : ""}`}
					onClick={() => setActiveTab("spending")}>
					💰 Spending
				</button>
				<button
					className={`tab-button ${activeTab === "mechanics" ? "active" : ""}`}
					onClick={() => setActiveTab("mechanics")}>
					🔧 Top Mechanics
				</button>
				<button
					className={`tab-button ${activeTab === "jobs" ? "active" : ""}`}
					onClick={() => setActiveTab("jobs")}>
					📋 Job History
				</button>
			</div>

			{/* Tab Content */}
			<div className="tab-content">
				{activeTab === "overview" && jobStats && (
					<div className="overview-section">
						{/* Key Metrics */}
						<div className="metrics-grid">
							<div className="metric-card primary">
								<div className="metric-icon">📋</div>
								<div className="metric-info">
									<div className="metric-number">{jobStats.totalJobs}</div>
									<div className="metric-label">Total Jobs</div>
								</div>
							</div>
							<div className="metric-card success">
								<div className="metric-icon">✅</div>
								<div className="metric-info">
									<div className="metric-number">{jobStats.completedJobs}</div>
									<div className="metric-label">Completed</div>
								</div>
							</div>
							<div className="metric-card warning">
								<div className="metric-icon">⏳</div>
								<div className="metric-info">
									<div className="metric-number">{jobStats.activeJobs}</div>
									<div className="metric-label">Active</div>
								</div>
							</div>
							<div className="metric-card info">
								<div className="metric-icon">💰</div>
								<div className="metric-info">
									<div className="metric-number">
										{formatCurrency(jobStats.totalSpent)}
									</div>
									<div className="metric-label">Total Spent</div>
								</div>
							</div>
						</div>

						{/* Additional Metrics */}
						<div className="detailed-metrics">
							<div className="metric-row">
								<div className="metric-item">
									<span className="metric-label">Completion Rate:</span>
									<span className="metric-value">{getCompletionRate()}%</span>
								</div>
								<div className="metric-item">
									<span className="metric-label">Average Job Cost:</span>
									<span className="metric-value">
										{formatCurrency(jobStats.averageJobCost)}
									</span>
								</div>
								<div className="metric-item">
									<span className="metric-label">Average Completion Time:</span>
									<span className="metric-value">
										{jobStats.averageCompletionTime} days
									</span>
								</div>
							</div>
						</div>

						{/* Quick Charts Placeholder */}
						<div className="charts-section">
							<div className="chart-card">
								<h3>Monthly Spending Trend</h3>
								<div className="chart-placeholder">
									<div className="chart-bars">
										{spendingData.map((data, index) => {
											const maxAmount = Math.max(
												...spendingData.map((d) => d.amount)
											);
											const heightPercent = Math.round(
												(data.amount / maxAmount) * 100
											);

											return (
												<div key={index} className="chart-bar">
													<div
														className={`bar bar-height-${Math.min(
															Math.max(Math.round(heightPercent / 10) * 10, 10),
															100
														)}`}></div>
													<span className="bar-label">{data.month}</span>
												</div>
											);
										})}
									</div>
									<p className="chart-description">
										Your spending pattern over the last 6 months
									</p>
								</div>
							</div>
						</div>
					</div>
				)}

				{activeTab === "spending" && (
					<div className="spending-section">
						<div className="spending-summary">
							<h3>💰 Spending Summary</h3>
							<div className="spending-cards">
								<div className="spending-card">
									<div className="spending-amount">
										{formatCurrency(jobStats?.totalSpent || 0)}
									</div>
									<div className="spending-label">Total Spent</div>
								</div>
								<div className="spending-card">
									<div className="spending-amount">
										{formatCurrency(jobStats?.averageJobCost || 0)}
									</div>
									<div className="spending-label">Average per Job</div>
								</div>
								<div className="spending-card">
									<div className="spending-amount">
										{formatCurrency(
											spendingData.length > 0
												? spendingData[spendingData.length - 1].amount
												: 0
										)}
									</div>
									<div className="spending-label">This Month</div>
								</div>
							</div>
						</div>

						<div className="spending-breakdown">
							<h3>📈 Monthly Breakdown</h3>
							<div className="spending-list">
								{spendingData.map((data, index) => (
									<div key={index} className="spending-item">
										<div className="spending-month">{data.month} 2025</div>
										<div className="spending-details">
											<span className="amount">
												{formatCurrency(data.amount)}
											</span>
											<span className="jobs">{data.jobs} jobs</span>
										</div>
									</div>
								))}
							</div>
						</div>
					</div>
				)}

				{activeTab === "mechanics" && (
					<div className="mechanics-section">
						<h3>🔧 Your Top Mechanics</h3>
						<div className="mechanics-list">
							{topMechanics.map((mechanic, index) => (
								<div key={mechanic.id} className="mechanic-card">
									<div className="mechanic-rank">#{index + 1}</div>
									<div className="mechanic-avatar">{mechanic.avatar}</div>
									<div className="mechanic-info">
										<h4 className="mechanic-name">{mechanic.name}</h4>
										<div className="mechanic-stats">
											<span>⭐ {mechanic.averageRating}</span>
											<span>📋 {mechanic.jobsCompleted} jobs</span>
											<span>💰 {formatCurrency(mechanic.totalEarned)}</span>
										</div>
										<div className="mechanic-specialties">
											{mechanic.specialties.map((specialty, idx) => (
												<span key={idx} className="specialty-tag">
													{specialty}
												</span>
											))}
										</div>
									</div>
									<button className="contact-mechanic-btn">💬 Contact</button>
								</div>
							))}
						</div>
					</div>
				)}

				{activeTab === "jobs" && (
					<div className="jobs-section">
						<h3>📋 Recent Job History</h3>
						<div className="jobs-list">
							<div className="job-item completed">
								<div className="job-info">
									<h4>Toyota Camry Engine Repair</h4>
									<p>Completed by Adebayo Olumide • Dec 28, 2024</p>
								</div>
								<div className="job-amount">{formatCurrency(85000)}</div>
							</div>
							<div className="job-item completed">
								<div className="job-info">
									<h4>Honda Accord Brake Service</h4>
									<p>Completed by Fatima Mohammed • Dec 20, 2024</p>
								</div>
								<div className="job-amount">{formatCurrency(45000)}</div>
							</div>
							<div className="job-item active">
								<div className="job-info">
									<h4>BMW X5 Transmission Service</h4>
									<p>In progress with Chinedu Okafor • Started Dec 30, 2024</p>
								</div>
								<div className="job-amount">{formatCurrency(150000)}</div>
							</div>
						</div>
						<div className="view-all-jobs">
							<button
								className="view-all-btn"
								onClick={() => (window.location.href = "/jobs")}>
								View All Jobs
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default ReportsPage;
