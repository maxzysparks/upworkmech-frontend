import React, { useState } from "react";
import TaxManager from "../payment/TaxManager";
import CommissionManager from "../payment/CommissionManager";
import "./AdminDashboard.css";

interface AdminDashboardProps {
	className?: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
	className = "",
}) => {
	const [activeSection, setActiveSection] = useState<
		"overview" | "commissions" | "taxes" | "reports"
	>("overview");

	const renderSectionContent = () => {
		switch (activeSection) {
			case "overview":
				return (
					<div className="admin-overview">
						<div className="overview-stats">
							<div className="stat-card revenue">
								<h4>Total Platform Revenue</h4>
								<p className="stat-value">₦125,500,000</p>
								<span className="stat-change positive">
									+12.5% from last quarter
								</span>
							</div>
							<div className="stat-card commissions">
								<h4>Commission Earned</h4>
								<p className="stat-value">₦12,550,000</p>
								<span className="stat-change positive">
									+8.3% from last quarter
								</span>
							</div>
							<div className="stat-card taxes">
								<h4>Tax Collected</h4>
								<p className="stat-value">₦9,412,500</p>
								<span className="stat-change neutral">
									+7.5% VAT compliance
								</span>
							</div>
							<div className="stat-card transactions">
								<h4>Total Transactions</h4>
								<p className="stat-value">4,820</p>
								<span className="stat-change positive">
									+15.2% from last quarter
								</span>
							</div>
						</div>

						<div className="overview-charts">
							<div className="chart-section">
								<h3>Revenue Trends</h3>
								<div className="mock-chart">
									<div className="chart-bar q1">Q1</div>
									<div className="chart-bar q2">Q2</div>
									<div className="chart-bar q3">Q3</div>
									<div className="chart-bar q4">Q4</div>
								</div>
							</div>

							<div className="chart-section">
								<h3>Commission Breakdown</h3>
								<div className="commission-breakdown">
									<div className="breakdown-item">
										<span className="category">Automotive</span>
										<span className="percentage">35%</span>
										<div className="progress-bar">
											<div className="progress automotive"></div>
										</div>
									</div>
									<div className="breakdown-item">
										<span className="category">Electrical</span>
										<span className="percentage">25%</span>
										<div className="progress-bar">
											<div className="progress electrical"></div>
										</div>
									</div>
									<div className="breakdown-item">
										<span className="category">Plumbing</span>
										<span className="percentage">20%</span>
										<div className="progress-bar">
											<div className="progress plumbing"></div>
										</div>
									</div>
									<div className="breakdown-item">
										<span className="category">HVAC</span>
										<span className="percentage">15%</span>
										<div className="progress-bar">
											<div className="progress hvac"></div>
										</div>
									</div>
									<div className="breakdown-item">
										<span className="category">Other</span>
										<span className="percentage">5%</span>
										<div className="progress-bar">
											<div className="progress other"></div>
										</div>
									</div>
								</div>
							</div>
						</div>

						<div className="quick-actions">
							<h3>Quick Actions</h3>
							<div className="action-grid">
								<button
									className="action-button"
									onClick={() => setActiveSection("commissions")}>
									<div className="action-icon">💰</div>
									<span>Manage Commissions</span>
								</button>
								<button
									className="action-button"
									onClick={() => setActiveSection("taxes")}>
									<div className="action-icon">📊</div>
									<span>Tax Management</span>
								</button>
								<button
									className="action-button"
									onClick={() => setActiveSection("reports")}>
									<div className="action-icon">📈</div>
									<span>Generate Reports</span>
								</button>
								<button className="action-button">
									<div className="action-icon">⚙️</div>
									<span>Platform Settings</span>
								</button>
							</div>
						</div>

						<div className="recent-activity">
							<h3>Recent Activity</h3>
							<div className="activity-list">
								<div className="activity-item">
									<div className="activity-icon commission">💰</div>
									<div className="activity-content">
										<p>New commission rule created for HVAC category</p>
										<span className="activity-time">2 hours ago</span>
									</div>
								</div>
								<div className="activity-item">
									<div className="activity-icon tax">📊</div>
									<div className="activity-content">
										<p>Q3 tax report generated and submitted</p>
										<span className="activity-time">1 day ago</span>
									</div>
								</div>
								<div className="activity-item">
									<div className="activity-icon payment">💳</div>
									<div className="activity-content">
										<p>Large payment processed: ₦500,000</p>
										<span className="activity-time">2 days ago</span>
									</div>
								</div>
								<div className="activity-item">
									<div className="activity-icon config">⚙️</div>
									<div className="activity-content">
										<p>Platform fee updated to 10%</p>
										<span className="activity-time">3 days ago</span>
									</div>
								</div>
							</div>
						</div>
					</div>
				);

			case "commissions":
				return <CommissionManager className="embedded-component" />;

			case "taxes":
				return <TaxManager className="embedded-component" />;

			case "reports":
				return (
					<div className="admin-reports">
						<h3>Financial Reports</h3>
						<div className="reports-grid">
							<div className="report-card">
								<h4>Commission Report</h4>
								<p>
									Detailed breakdown of all commission earnings by category,
									tier, and time period.
								</p>
								<div className="report-actions">
									<label htmlFor="commission-period" className="sr-only">
										Select period for commission report
									</label>
									<select id="commission-period" className="period-select">
										<option value="2024-Q4">Q4 2024</option>
										<option value="2024-Q3">Q3 2024</option>
										<option value="2024-Q2">Q2 2024</option>
										<option value="2024-Q1">Q1 2024</option>
									</select>
									<button className="generate-btn">Generate Report</button>
								</div>
							</div>

							<div className="report-card">
								<h4>Tax Compliance Report</h4>
								<p>
									VAT, WHT, and income tax summary for Nigerian regulatory
									compliance.
								</p>
								<div className="report-actions">
									<label htmlFor="tax-period" className="sr-only">
										Select period for tax report
									</label>
									<select id="tax-period" className="period-select">
										<option value="2024-Q4">Q4 2024</option>
										<option value="2024-Q3">Q3 2024</option>
										<option value="2024-Q2">Q2 2024</option>
										<option value="2024-Q1">Q1 2024</option>
									</select>
									<button className="generate-btn">Generate Report</button>
								</div>
							</div>

							<div className="report-card">
								<h4>Revenue Analytics</h4>
								<p>
									Platform revenue trends, growth metrics, and financial
									forecasting.
								</p>
								<div className="report-actions">
									<label htmlFor="revenue-period" className="sr-only">
										Select period for revenue report
									</label>
									<select id="revenue-period" className="period-select">
										<option value="2024">Year 2024</option>
										<option value="2023">Year 2023</option>
										<option value="2022">Year 2022</option>
									</select>
									<button className="generate-btn">Generate Report</button>
								</div>
							</div>

							<div className="report-card">
								<h4>Payment Processing</h4>
								<p>
									Transaction volume, success rates, and processing fee
									analysis.
								</p>
								<div className="report-actions">
									<label htmlFor="payment-period" className="sr-only">
										Select period for payment report
									</label>
									<select id="payment-period" className="period-select">
										<option value="2024-12">December 2024</option>
										<option value="2024-11">November 2024</option>
										<option value="2024-10">October 2024</option>
									</select>
									<button className="generate-btn">Generate Report</button>
								</div>
							</div>

							<div className="report-card">
								<h4>User Analytics</h4>
								<p>
									Freelancer and client payment behavior, tier distribution, and
									activity metrics.
								</p>
								<div className="report-actions">
									<label htmlFor="user-period" className="sr-only">
										Select period for user analytics report
									</label>
									<select id="user-period" className="period-select">
										<option value="2024-Q4">Q4 2024</option>
										<option value="2024-Q3">Q3 2024</option>
										<option value="2024-Q2">Q2 2024</option>
									</select>
									<button className="generate-btn">Generate Report</button>
								</div>
							</div>

							<div className="report-card">
								<h4>Escrow & Disputes</h4>
								<p>
									Escrow fund status, dispute resolution metrics, and refund
									analysis.
								</p>
								<div className="report-actions">
									<label htmlFor="escrow-period" className="sr-only">
										Select period for escrow report
									</label>
									<select id="escrow-period" className="period-select">
										<option value="2024-Q4">Q4 2024</option>
										<option value="2024-Q3">Q3 2024</option>
									</select>
									<button className="generate-btn">Generate Report</button>
								</div>
							</div>
						</div>

						<div className="automated-reports">
							<h4>Automated Report Schedule</h4>
							<div className="schedule-list">
								<div className="schedule-item">
									<span className="schedule-name">
										Weekly Commission Summary
									</span>
									<span className="schedule-frequency">Every Monday</span>
									<button className="schedule-action">Edit</button>
								</div>
								<div className="schedule-item">
									<span className="schedule-name">Monthly Tax Report</span>
									<span className="schedule-frequency">1st of each month</span>
									<button className="schedule-action">Edit</button>
								</div>
								<div className="schedule-item">
									<span className="schedule-name">
										Quarterly Revenue Report
									</span>
									<span className="schedule-frequency">End of quarter</span>
									<button className="schedule-action">Edit</button>
								</div>
							</div>
							<button className="add-schedule-btn">Add New Schedule</button>
						</div>
					</div>
				);

			default:
				return null;
		}
	};

	return (
		<div className={`admin-dashboard ${className}`}>
			<div className="admin-dashboard-header">
				<h1>Admin Dashboard</h1>
				<p>Platform Financial Management & Analytics</p>
			</div>

			<div className="admin-dashboard-nav">
				<button
					className={`nav-button ${
						activeSection === "overview" ? "active" : ""
					}`}
					onClick={() => setActiveSection("overview")}>
					<span className="nav-icon">🏠</span>
					Overview
				</button>
				<button
					className={`nav-button ${
						activeSection === "commissions" ? "active" : ""
					}`}
					onClick={() => setActiveSection("commissions")}>
					<span className="nav-icon">💰</span>
					Commission Management
				</button>
				<button
					className={`nav-button ${activeSection === "taxes" ? "active" : ""}`}
					onClick={() => setActiveSection("taxes")}>
					<span className="nav-icon">📊</span>
					Tax Management
				</button>
				<button
					className={`nav-button ${
						activeSection === "reports" ? "active" : ""
					}`}
					onClick={() => setActiveSection("reports")}>
					<span className="nav-icon">📈</span>
					Reports & Analytics
				</button>
			</div>

			<div className="admin-dashboard-content">{renderSectionContent()}</div>
		</div>
	);
};

export default AdminDashboard;
