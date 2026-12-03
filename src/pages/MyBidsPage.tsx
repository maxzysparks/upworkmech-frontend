import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../components/Auth";
import "./MyBidsPage.css";

interface Bid {
	id: string;
	jobId: string;
	jobTitle: string;
	clientName: string;
	bidAmount: number;
	proposedTimeline: string;
	message: string;
	status: "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN";
	submittedAt: string;
	jobLocation: string;
	jobBudgetRange: {
		min: number;
		max: number;
	};
	jobUrgency: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
	clientAvatar?: string;
}

const MyBidsPage: React.FC = () => {
	const { user } = useAuth();
	const navigate = useNavigate();
	const [bids, setBids] = useState<Bid[]>([]);
	const [loading, setLoading] = useState(true);
	const [filter, setFilter] = useState<
		"all" | "pending" | "accepted" | "rejected"
	>("all");

	// Mock data - replace with actual API call
	useEffect(() => {
		const mockBids: Bid[] = [
			{
				id: "1",
				jobId: "job-1",
				jobTitle: "Toyota Camry Engine Repair",
				clientName: "Sarah Johnson",
				bidAmount: 85000,
				proposedTimeline: "3 days",
				message:
					"I have 10+ years experience with Toyota engines and can complete this repair efficiently.",
				status: "PENDING",
				submittedAt: "2025-01-01T10:00:00Z",
				jobLocation: "Lagos, Nigeria",
				jobBudgetRange: { min: 70000, max: 100000 },
				jobUrgency: "MEDIUM",
				clientAvatar: "👩",
			},
			{
				id: "2",
				jobId: "job-2",
				jobTitle: "BMW X5 Transmission Service",
				clientName: "Michael Chen",
				bidAmount: 150000,
				proposedTimeline: "5 days",
				message:
					"Specialist in BMW transmissions with certified tools and experience.",
				status: "ACCEPTED",
				submittedAt: "2024-12-28T14:30:00Z",
				jobLocation: "Abuja, Nigeria",
				jobBudgetRange: { min: 120000, max: 180000 },
				jobUrgency: "HIGH",
				clientAvatar: "👨",
			},
			{
				id: "3",
				jobId: "job-3",
				jobTitle: "Honda Accord Brake System",
				clientName: "Fatima Adebayo",
				bidAmount: 45000,
				proposedTimeline: "2 days",
				message: "Quick turnaround with quality brake components guaranteed.",
				status: "REJECTED",
				submittedAt: "2024-12-25T09:15:00Z",
				jobLocation: "Port Harcourt, Nigeria",
				jobBudgetRange: { min: 40000, max: 60000 },
				jobUrgency: "URGENT",
				clientAvatar: "👩",
			},
			{
				id: "4",
				jobId: "job-4",
				jobTitle: "Mercedes E-Class AC Repair",
				clientName: "Ahmed Ibrahim",
				bidAmount: 75000,
				proposedTimeline: "4 days",
				message: "Mercedes AC specialist with OEM parts and diagnostic tools.",
				status: "PENDING",
				submittedAt: "2024-12-30T16:45:00Z",
				jobLocation: "Kano, Nigeria",
				jobBudgetRange: { min: 60000, max: 90000 },
				jobUrgency: "LOW",
				clientAvatar: "👨",
			},
		];

		// Simulate API loading
		setTimeout(() => {
			setBids(mockBids);
			setLoading(false);
		}, 1000);
	}, []);

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			month: "short",
			day: "numeric",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "PENDING":
				return "status-pending";
			case "ACCEPTED":
				return "status-accepted";
			case "REJECTED":
				return "status-rejected";
			default:
				return "status-default";
		}
	};

	const getUrgencyColor = (urgency: string) => {
		switch (urgency) {
			case "URGENT":
				return "urgency-urgent";
			case "HIGH":
				return "urgency-high";
			case "MEDIUM":
				return "urgency-medium";
			case "LOW":
				return "urgency-low";
			default:
				return "urgency-default";
		}
	};

	const filteredBids = bids.filter((bid) => {
		if (filter === "all") return true;
		return bid.status.toLowerCase() === filter;
	});

	const handleWithdrawBid = (bidId: string) => {
		if (
			window.confirm(
				"Are you sure you want to withdraw this bid? This action cannot be undone."
			)
		) {
			setBids((prevBids) =>
				prevBids.map((bid) =>
					bid.id === bidId ? { ...bid, status: "WITHDRAWN" as const } : bid
				)
			);
		}
	};

	const handleContactClient = (bid: Bid) => {
		alert(`Contacting ${bid.clientName} about "${bid.jobTitle}"`);
	};

	if (!user || user.role !== "MECHANIC") {
		return (
			<div className="page-container access-denied">
				<h1>Access Denied</h1>
				<p>This page is only available for mechanics.</p>
			</div>
		);
	}

	if (loading) {
		return (
			<div className="page-container">
				<div className="loading-container">
					<div className="loading-spinner"></div>
					<p>Loading your bids...</p>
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
				<h1 className="page-title">💰 My Bids</h1>
				<p className="page-subtitle">Track and manage your job proposals</p>
			</div>

			{/* Stats Overview */}
			<div className="bids-stats">
				<div className="stat-card">
					<div className="stat-number">{bids.length}</div>
					<div className="stat-label">Total Bids</div>
				</div>
				<div className="stat-card">
					<div className="stat-number">
						{bids.filter((b) => b.status === "PENDING").length}
					</div>
					<div className="stat-label">Pending</div>
				</div>
				<div className="stat-card">
					<div className="stat-number">
						{bids.filter((b) => b.status === "ACCEPTED").length}
					</div>
					<div className="stat-label">Accepted</div>
				</div>
				<div className="stat-card">
					<div className="stat-number">
						{Math.round(
							(bids.filter((b) => b.status === "ACCEPTED").length /
								bids.length) *
								100
						) || 0}
						%
					</div>
					<div className="stat-label">Success Rate</div>
				</div>
			</div>

			{/* Filter Tabs */}
			<div className="filter-tabs">
				<button
					className={`filter-tab ${filter === "all" ? "active" : ""}`}
					onClick={() => setFilter("all")}>
					All Bids ({bids.length})
				</button>
				<button
					className={`filter-tab ${filter === "pending" ? "active" : ""}`}
					onClick={() => setFilter("pending")}>
					Pending ({bids.filter((b) => b.status === "PENDING").length})
				</button>
				<button
					className={`filter-tab ${filter === "accepted" ? "active" : ""}`}
					onClick={() => setFilter("accepted")}>
					Accepted ({bids.filter((b) => b.status === "ACCEPTED").length})
				</button>
				<button
					className={`filter-tab ${filter === "rejected" ? "active" : ""}`}
					onClick={() => setFilter("rejected")}>
					Rejected ({bids.filter((b) => b.status === "REJECTED").length})
				</button>
			</div>

			{/* Bids List */}
			<div className="bids-list">
				{filteredBids.map((bid) => (
					<div key={bid.id} className="bid-card">
						<div className="bid-header">
							<div className="job-info">
								<h3 className="job-title">{bid.jobTitle}</h3>
								<div className="job-meta">
									<span className="client-info">
										<span className="client-avatar">{bid.clientAvatar}</span>
										{bid.clientName}
									</span>
									<span className="job-location">📍 {bid.jobLocation}</span>
									<span
										className={`urgency-badge ${getUrgencyColor(
											bid.jobUrgency
										)}`}>
										{bid.jobUrgency}
									</span>
								</div>
							</div>
							<div className={`bid-status ${getStatusColor(bid.status)}`}>
								{bid.status}
							</div>
						</div>

						<div className="bid-details">
							<div className="bid-amount-section">
								<div className="bid-amount">
									<span className="label">Your Bid:</span>
									<span className="amount">
										{formatCurrency(bid.bidAmount)}
									</span>
								</div>
								<div className="budget-range">
									<span className="label">Client Budget:</span>
									<span className="range">
										{formatCurrency(bid.jobBudgetRange.min)} -{" "}
										{formatCurrency(bid.jobBudgetRange.max)}
									</span>
								</div>
								<div className="timeline">
									<span className="label">Timeline:</span>
									<span className="duration">{bid.proposedTimeline}</span>
								</div>
							</div>

							<div className="bid-message">
								<h4>Your Proposal:</h4>
								<p>{bid.message}</p>
							</div>

							<div className="bid-footer">
								<div className="bid-date">
									Submitted: {formatDate(bid.submittedAt)}
								</div>
								<div className="bid-actions">
									{bid.status === "ACCEPTED" && (
										<button
											className="action-btn primary"
											onClick={() => handleContactClient(bid)}>
											💬 Contact Client
										</button>
									)}
									{bid.status === "PENDING" && (
										<button
											className="action-btn danger"
											onClick={() => handleWithdrawBid(bid.id)}>
											🗑️ Withdraw Bid
										</button>
									)}
									<button
										className="action-btn secondary"
										onClick={() => window.open(`/jobs/${bid.jobId}`, "_blank")}>
										👁️ View Job
									</button>
								</div>
							</div>
						</div>
					</div>
				))}
			</div>

			{filteredBids.length === 0 && (
				<div className="no-bids">
					<div className="no-bids-icon">💰</div>
					<h3>No bids found</h3>
					<p>
						{filter === "all"
							? "You haven't submitted any bids yet. Start browsing jobs to place your first bid!"
							: `No ${filter} bids found. Try adjusting your filter.`}
					</p>
					<button
						className="browse-jobs-btn"
						onClick={() => (window.location.href = "/jobs")}>
						🔍 Browse Available Jobs
					</button>
				</div>
			)}
		</div>
	);
};

export default MyBidsPage;
