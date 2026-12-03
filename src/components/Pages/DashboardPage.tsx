import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Auth";
import { SettingsModal } from "../ui/SettingsModal";
import { AnalyticsModal } from "../ui/AnalyticsModal";
import { SimpleChatWindow } from "../chat/SimpleChatWindow";
import WalletDashboard from "../payment/WalletDashboard";
import InvoiceManager from "../payment/InvoiceManager";
import VerificationDashboard from "../verification/VerificationDashboard";
import { Modal } from "../ui/Modal";
import { PostJobForm } from "../../pages/postJobForm";
import { AdminDashboard } from "./AdminDashboard";
import "./DashboardPage.css";

// Dashboard Page Component
export const DashboardPage: React.FC = () => {
	const { user } = useAuth();
	const navigate = useNavigate();
	const [showSettingsModal, setShowSettingsModal] = useState(false);
	const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
	const [showChat, setShowChat] = useState(false);
	const [showWallet, setShowWallet] = useState(false);
	const [showInvoices, setShowInvoices] = useState(false);
	const [showVerification, setShowVerification] = useState(false);
	const [showPostJobModal, setShowPostJobModal] = useState(false);

	if (!user) {
		return (
			<div className="page-container access-denied-container">
				<h1>Access Denied</h1>
				<p>Please log in to access your dashboard.</p>
			</div>
		);
	}

	const isClient = user.role === "CLIENT";
	const isAdmin = user.role === "ADMIN";

	// If admin user, render AdminDashboard with full page layout
	if (isAdmin) {
		return <AdminDashboard />;
	}

	// Quick action handlers
	const handlePostJob = () => {
		setShowPostJobModal(true);
	};

	const handleBrowseJobs = () => {
		navigate("/jobs");
	};

	const handleBrowseMechanics = () => {
		navigate("/mechanics");
	};

	const handleMyBids = () => {
		navigate("/my-bids");
	};

	const handleViewReports = () => {
		navigate("/reports");
	};

	const handleAnalytics = () => {
		setShowAnalyticsModal(true);
	};

	const handleMessages = () => {
		setShowChat(true);
	};

	const handleProfileSettings = () => {
		setShowSettingsModal(true);
	};

	const handleWalletDashboard = () => {
		navigate("/wallet");
	};

	const handleInvoiceManagement = () => {
		setShowInvoices(true);
	};

	const handleVerification = () => {
		setShowVerification(true);
	};

	const handleDisputes = () => {
		navigate("/disputes");
	};

	const handlePostJobSuccess = () => {
		setShowPostJobModal(false);
		// Refresh dashboard or show success message
		alert(
			"Job posted successfully! You'll start receiving applications from mechanics soon."
		);
	};

	return (
		<div className="page-container">
			<div className="dashboard-header">
				<h1 className="dashboard-title">
					{isClient ? "👤 Client Dashboard" : "🔧 Mechanic Dashboard"}
				</h1>
				<p className="dashboard-subtitle">
					Welcome back, {user.profile?.firstName || user.email}!
				</p>
			</div>

			{/* Quick Stats */}
			<div className="stats-grid">
				{isClient ? (
					<>
						<div className="stat-card blue">
							<div className="stat-number blue">5</div>
							<div className="stat-label blue">Active Jobs</div>
						</div>
						<div className="stat-card green">
							<div className="stat-number green">12</div>
							<div className="stat-label green">Completed Jobs</div>
						</div>
						<div className="stat-card yellow">
							<div className="stat-number yellow">3</div>
							<div className="stat-label yellow">Pending Reviews</div>
						</div>
						<div className="stat-card purple">
							<div className="stat-number purple">₦2.1M</div>
							<div className="stat-label purple">Total Spent</div>
						</div>
					</>
				) : (
					<>
						<div className="stat-card blue">
							<div className="stat-number blue">8</div>
							<div className="stat-label blue">Active Bids</div>
						</div>
						<div className="stat-card green">
							<div className="stat-number green">47</div>
							<div className="stat-label green">Jobs Completed</div>
						</div>
						<div className="stat-card yellow">
							<div className="stat-number yellow">4.8⭐</div>
							<div className="stat-label yellow">Average Rating</div>
						</div>
						<div className="stat-card purple">
							<div className="stat-number purple">₦485K</div>
							<div className="stat-label purple">This Month</div>
						</div>
					</>
				)}
			</div>

			{/* Recent Activity */}
			<div className="section">
				<h2 className="section-title">Recent Activity</h2>
				<div className="section-content">
					{isClient ? (
						<div className="activity-list">
							<div className="activity-item">
								<div className="activity-content">
									<h4 className="activity-title">Toyota Camry Engine Repair</h4>
									<p className="activity-description">
										3 new bids received • Posted 2 hours ago
									</p>
								</div>
								<span className="status-badge open">Open</span>
							</div>

							<div className="activity-item">
								<div className="activity-content">
									<h4 className="activity-title">Honda Accord Brake Service</h4>
									<p className="activity-description">
										Work completed • Awaiting your review
									</p>
								</div>
								<span className="status-badge review-needed">
									Review Needed
								</span>
							</div>

							<div className="activity-item">
								<div className="activity-content">
									<h4 className="activity-title">Mercedes AC Repair</h4>
									<p className="activity-description">
										Mechanic assigned • Work starts tomorrow
									</p>
								</div>
								<span className="status-badge scheduled">Scheduled</span>
							</div>
						</div>
					) : (
						<div className="activity-list">
							<div className="activity-item">
								<div className="activity-content">
									<h4 className="activity-title">
										BMW X5 Transmission Service
									</h4>
									<p className="activity-description">
										Your bid was accepted • Start work Monday
									</p>
								</div>
								<span className="status-badge won-bid">Won Bid</span>
							</div>

							<div className="activity-item">
								<div className="activity-content">
									<h4 className="activity-title">Lexus ES350 Brake Repair</h4>
									<p className="activity-description">
										Work completed • Payment received
									</p>
								</div>
								<span className="status-badge completed">Completed</span>
							</div>

							<div className="activity-item">
								<div className="activity-content">
									<h4 className="activity-title">Audi A4 Engine Diagnostics</h4>
									<p className="activity-description">
										New job posted • Place your bid now
									</p>
								</div>
								<span className="status-badge new-job">New Job</span>
							</div>
						</div>
					)}
				</div>
			</div>

			{/* Quick Actions */}
			<div className="section">
				<h2 className="section-title">Quick Actions</h2>
				<div className="actions-grid">
					{isClient ? (
						<>
							<button className="action-button blue" onClick={handlePostJob}>
								<span className="action-icon">📝</span>
								<span className="action-title">Post New Job</span>
								<span className="action-description">
									Create a new service request
								</span>
							</button>

							<button
								className="action-button green"
								onClick={handleBrowseMechanics}>
								<span className="action-icon">🔍</span>
								<span className="action-title">Browse Mechanics</span>
								<span className="action-description">
									Find verified professionals
								</span>
							</button>

							<button
								className="action-button orange"
								onClick={handleViewReports}>
								<span className="action-icon">📊</span>
								<span className="action-title">View Reports</span>
								<span className="action-description">
									Track spending and history
								</span>
							</button>

							<button className="action-button purple" onClick={handleMessages}>
								<span className="action-icon">💬</span>
								<span className="action-title">Messages</span>
								<span className="action-description">Chat with mechanics</span>
							</button>

							<button
								className="action-button emerald"
								onClick={handleWalletDashboard}>
								<span className="action-icon">💳</span>
								<span className="action-title">Wallet & Payments</span>
								<span className="action-description">
									Manage funds and payments
								</span>
							</button>

							<button
								className="action-button crimson"
								onClick={handleVerification}>
								<span className="action-icon">🛡️</span>
								<span className="action-title">Identity Verification</span>
								<span className="action-description">
									Verify documents and build trust
								</span>
							</button>

							<button className="action-button amber" onClick={handleDisputes}>
								<span className="action-icon">⚖️</span>
								<span className="action-title">Disputes</span>
								<span className="action-description">
									Manage and resolve service disputes
								</span>
							</button>
						</>
					) : (
						<>
							<button className="action-button blue" onClick={handleBrowseJobs}>
								<span className="action-icon">🔍</span>
								<span className="action-title">Browse Jobs</span>
								<span className="action-description">
									Find new opportunities
								</span>
							</button>

							<button className="action-button green" onClick={handleMyBids}>
								<span className="action-icon">💰</span>
								<span className="action-title">My Bids</span>
								<span className="action-description">
									Manage active proposals
								</span>
							</button>

							<button
								className="action-button orange"
								onClick={handleProfileSettings}>
								<span className="action-icon">⚙️</span>
								<span className="action-title">Profile Settings</span>
								<span className="action-description">
									Update skills and rates
								</span>
							</button>

							<button
								className="action-button purple"
								onClick={handleAnalytics}>
								<span className="action-icon">📈</span>
								<span className="action-title">Analytics</span>
								<span className="action-description">
									Track performance metrics
								</span>
							</button>

							<button
								className="action-button emerald"
								onClick={handleWalletDashboard}>
								<span className="action-icon">💳</span>
								<span className="action-title">Wallet & Earnings</span>
								<span className="action-description">
									Manage earnings and payouts
								</span>
							</button>

							<button
								className="action-button purple"
								onClick={handleInvoiceManagement}>
								<span className="action-icon">📄</span>
								<span className="action-title">Invoice Management</span>
								<span className="action-description">
									Create and manage invoices
								</span>
							</button>

							<button
								className="action-button crimson"
								onClick={handleVerification}>
								<span className="action-icon">🛡️</span>
								<span className="action-title">Identity Verification</span>
								<span className="action-description">
									Verify profile and boost trust score
								</span>
							</button>

							<button className="action-button amber" onClick={handleDisputes}>
								<span className="action-icon">⚖️</span>
								<span className="action-title">Disputes</span>
								<span className="action-description">
									Handle dispute resolutions
								</span>
							</button>
						</>
					)}
				</div>
			</div>

			{/* Performance Chart Placeholder */}
			<div className="section">
				<h2 className="section-title">
					{isClient ? "Spending Overview" : "Earnings Overview"}
				</h2>
				<div className="chart-placeholder">
					<div className="chart-icon">📊</div>
					<h3 className="chart-title">Performance Chart</h3>
					<p className="chart-description">
						{isClient
							? "Monthly spending analytics"
							: "Monthly earnings analytics"}{" "}
						coming soon
					</p>
				</div>
			</div>

			{/* Recent Messages */}
			<div className="section">
				<h2 className="section-title">Recent Messages</h2>
				<div className="section-content">
					<div className="activity-list">
						<div className="message-item">
							<div className="message-avatar blue">
								{isClient ? "🔧" : "👤"}
							</div>
							<div className="message-content">
								<h4 className="message-sender">
									{isClient ? "Adebayo Olumide" : "Sarah Johnson"}
								</h4>
								<p className="message-text">
									{isClient
										? "Thanks for choosing me for your Toyota repair. I'll start work tomorrow morning."
										: "When can you start work on my Honda Civic? The AC issue is urgent."}
								</p>
							</div>
							<div className="message-time">2h ago</div>
						</div>

						<div className="message-item">
							<div className="message-avatar green">
								{isClient ? "🔧" : "👤"}
							</div>
							<div className="message-content">
								<h4 className="message-sender">
									{isClient ? "Fatima Mohammed" : "Mike Chen"}
								</h4>
								<p className="message-text">
									{isClient
										? "Your Mercedes AC repair is complete. Please review the work when convenient."
										: "I'm interested in bidding on your BMW maintenance job. Can we discuss the details?"}
								</p>
							</div>
							<div className="message-time">5h ago</div>
						</div>

						<div className="centered-div">
							<button className="view-all-button" onClick={handleMessages}>
								View All Messages
							</button>
						</div>
					</div>
				</div>
			</div>

			{/* Settings Modal */}
			{showSettingsModal && (
				<SettingsModal
					isOpen={showSettingsModal}
					onClose={() => setShowSettingsModal(false)}
				/>
			)}

			{/* Analytics Modal */}
			{showAnalyticsModal && (
				<AnalyticsModal
					isOpen={showAnalyticsModal}
					onClose={() => setShowAnalyticsModal(false)}
				/>
			)}

			{/* Chat Window */}
			{showChat && (
				<SimpleChatWindow
					isOpen={showChat}
					onClose={() => setShowChat(false)}
				/>
			)}

			{/* Wallet Dashboard Modal */}
			{showWallet && (
				<div className="modal-overlay" onClick={() => setShowWallet(false)}>
					<div
						className="modal-content wallet-modal"
						onClick={(e) => e.stopPropagation()}>
						<div className="modal-header">
							<h2>Wallet & Payment Management</h2>
							<button
								className="modal-close-btn"
								onClick={() => setShowWallet(false)}
								aria-label="Close wallet">
								×
							</button>
						</div>
						<WalletDashboard />
					</div>
				</div>
			)}

			{/* Invoice Management Modal */}
			{showInvoices && (
				<div className="modal-overlay" onClick={() => setShowInvoices(false)}>
					<div
						className="modal-content invoice-modal"
						onClick={(e) => e.stopPropagation()}>
						<div className="modal-header">
							<h2>Invoice Management</h2>
							<button
								className="modal-close-btn"
								onClick={() => setShowInvoices(false)}
								aria-label="Close invoice manager">
								×
							</button>
						</div>
						<InvoiceManager
							mechanicId={user?.id}
							onInvoiceCreated={(invoice) => {
								console.log("Invoice created:", invoice);
								// Additional handling if needed
							}}
							onInvoicePaid={(invoiceId) => {
								console.log("Invoice paid:", invoiceId);
								// Additional handling if needed
							}}
						/>
					</div>
				</div>
			)}

			{showVerification && (
				<div
					className="modal-overlay"
					onClick={() => setShowVerification(false)}>
					<div
						className="modal-content verification-modal"
						onClick={(e) => e.stopPropagation()}>
						<div className="modal-header">
							<h2>🛡️ Identity Verification & Trust System</h2>
							<button
								className="modal-close-btn"
								onClick={() => setShowVerification(false)}
								aria-label="Close verification dashboard">
								×
							</button>
						</div>
						<VerificationDashboard />
					</div>
				</div>
			)}

			{/* Post Job Modal */}
			{showPostJobModal && (
				<Modal
					isOpen={showPostJobModal}
					onClose={() => setShowPostJobModal(false)}
					title="Post a New Job"
					size="lg"
					position="center">
					<PostJobForm
						onClose={() => setShowPostJobModal(false)}
						onSuccess={handlePostJobSuccess}
					/>
				</Modal>
			)}
		</div>
	);
};
