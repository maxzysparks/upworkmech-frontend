import React, { useState, useEffect, useCallback } from "react";
import { useDispute } from "../../hooks/useDispute";
import {
	Dispute,
	DisputeStatus,
	DisputeType,
	DisputePriority,
	DisputeFilters,
} from "../../types/dispute";
import Button from "../ui/Button";
import Input from "../ui/Input";
import DisputeFilingForm from "./DisputeFilingForm";
import "./DisputeList.css";

interface DisputeListProps {
	className?: string;
	showCreateButton?: boolean;
	onDisputeSelect?: (dispute: Dispute) => void;
}

export const DisputeList: React.FC<DisputeListProps> = ({
	className = "",
	showCreateButton = true,
	onDisputeSelect,
}) => {
	const { disputes, loading, error, getUserDisputes, clearError } =
		useDispute();

	// Local state
	const [showFilingForm, setShowFilingForm] = useState(false);
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState<DisputeStatus | "">("");
	const [typeFilter, setTypeFilter] = useState<DisputeType | "">("");
	const [priorityFilter, setPriorityFilter] = useState<DisputePriority | "">(
		""
	);
	const [filteredDisputes, setFilteredDisputes] = useState<Dispute[]>([]);

	const loadDisputes = useCallback(async () => {
		const filters: DisputeFilters = {};

		if (statusFilter) filters.status = [statusFilter];
		if (typeFilter) filters.type = [typeFilter];
		if (priorityFilter) filters.priority = [priorityFilter];

		await getUserDisputes(filters);
	}, [getUserDisputes, statusFilter, typeFilter, priorityFilter]);

	// Load disputes on mount
	useEffect(() => {
		loadDisputes();
	}, [loadDisputes]);

	// Filter disputes when disputes or filters change
	useEffect(() => {
		let filtered = [...disputes];

		// Search filter
		if (searchTerm.trim()) {
			const search = searchTerm.toLowerCase();
			filtered = filtered.filter(
				(dispute) =>
					dispute.title.toLowerCase().includes(search) ||
					dispute.description.toLowerCase().includes(search) ||
					dispute.caseNumber.toLowerCase().includes(search)
			);
		}

		// Status filter
		if (statusFilter) {
			filtered = filtered.filter((dispute) => dispute.status === statusFilter);
		}

		// Type filter
		if (typeFilter) {
			filtered = filtered.filter((dispute) => dispute.type === typeFilter);
		}

		// Priority filter
		if (priorityFilter) {
			filtered = filtered.filter(
				(dispute) => dispute.priority === priorityFilter
			);
		}

		// Sort by creation date (newest first)
		filtered.sort(
			(a, b) =>
				new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
		);

		setFilteredDisputes(filtered);
	}, [disputes, searchTerm, statusFilter, typeFilter, priorityFilter]);

	const clearFilters = useCallback(() => {
		setSearchTerm("");
		setStatusFilter("");
		setTypeFilter("");
		setPriorityFilter("");
	}, []);

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-NG", {
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	const getStatusBadge = (status: DisputeStatus) => (
		<span
			className={`status-badge status-${status
				.toLowerCase()
				.replace("_", "-")}`}>
			{status.replace("_", " ")}
		</span>
	);

	const getPriorityBadge = (priority: DisputePriority) => (
		<span className={`priority-badge priority-${priority.toLowerCase()}`}>
			{priority}
		</span>
	);

	const handleDisputeClick = (dispute: Dispute) => {
		onDisputeSelect?.(dispute);
	};

	const handleDisputeFiled = (disputeId: string) => {
		setShowFilingForm(false);
		loadDisputes(); // Refresh the list
	};

	const renderEmptyState = () => (
		<div className="disputes-empty">
			<div className="empty-icon">📋</div>
			<h3>No Disputes Found</h3>
			<p>
				{disputes.length === 0
					? "You haven't filed any disputes yet."
					: "No disputes match your current filters."}
			</p>
			{disputes.length === 0 && showCreateButton && (
				<Button
					onClick={() => setShowFilingForm(true)}
					variant="primary"
					className="create-dispute-btn">
					File Your First Dispute
				</Button>
			)}
		</div>
	);

	const renderFilters = () => (
		<div className="disputes-filters">
			<div className="search-field">
				<Input
					placeholder="Search disputes by title, case number, or description..."
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					className="search-input"
				/>
			</div>

			<div className="filter-selects">
				<select
					value={statusFilter}
					onChange={(e) => setStatusFilter(e.target.value as DisputeStatus)}
					className="filter-select"
					aria-label="Filter by status">
					<option value="">All Statuses</option>
					<option value="PENDING">Pending</option>
					<option value="UNDER_REVIEW">Under Review</option>
					<option value="MEDIATION_REQUIRED">Mediation Required</option>
					<option value="IN_MEDIATION">In Mediation</option>
					<option value="AWAITING_EVIDENCE">Awaiting Evidence</option>
					<option value="RESOLVED">Resolved</option>
					<option value="CLOSED">Closed</option>
					<option value="ESCALATED">Escalated</option>
				</select>

				<select
					value={typeFilter}
					onChange={(e) => setTypeFilter(e.target.value as DisputeType)}
					className="filter-select"
					aria-label="Filter by type">
					<option value="">All Types</option>
					<option value="PAYMENT_ISSUE">Payment Issue</option>
					<option value="QUALITY_OF_WORK">Quality of Work</option>
					<option value="SCOPE_DISAGREEMENT">Scope Disagreement</option>
					<option value="DEADLINE_MISSED">Deadline Missed</option>
					<option value="COMMUNICATION_BREAKDOWN">Communication Issues</option>
					<option value="REFUND_REQUEST">Refund Request</option>
					<option value="CANCELLATION_DISPUTE">Cancellation Dispute</option>
					<option value="OTHER">Other</option>
				</select>

				<select
					value={priorityFilter}
					onChange={(e) => setPriorityFilter(e.target.value as DisputePriority)}
					className="filter-select"
					aria-label="Filter by priority">
					<option value="">All Priorities</option>
					<option value="LOW">Low</option>
					<option value="MEDIUM">Medium</option>
					<option value="HIGH">High</option>
					<option value="URGENT">Urgent</option>
				</select>

				<Button
					onClick={clearFilters}
					variant="outline"
					size="sm"
					className="clear-filters-btn">
					Clear
				</Button>
			</div>
		</div>
	);

	return (
		<div className={`dispute-list ${className}`}>
			<div className="dispute-list-header">
				<div className="header-content">
					<h2>🔥 Dispute Management</h2>
					<p>Manage and track your dispute cases</p>
				</div>

				{showCreateButton && (
					<Button
						onClick={() => setShowFilingForm(true)}
						variant="primary"
						className="file-dispute-btn">
						📝 File New Dispute
					</Button>
				)}
			</div>

			{error && (
				<div className="error-message">
					{error}
					<button onClick={clearError} className="close-error">
						×
					</button>
				</div>
			)}

			{renderFilters()}

			<div className="disputes-stats">
				<div className="stat-item">
					<span className="stat-number">{disputes.length}</span>
					<span className="stat-label">Total Disputes</span>
				</div>
				<div className="stat-item">
					<span className="stat-number">
						{
							disputes.filter((d) =>
								["PENDING", "UNDER_REVIEW", "IN_MEDIATION"].includes(d.status)
							).length
						}
					</span>
					<span className="stat-label">Active</span>
				</div>
				<div className="stat-item">
					<span className="stat-number">
						{disputes.filter((d) => d.status === "RESOLVED").length}
					</span>
					<span className="stat-label">Resolved</span>
				</div>
			</div>

			{loading ? (
				<div className="disputes-loading">
					<div className="loading-spinner">⏳</div>
					<p>Loading disputes...</p>
				</div>
			) : filteredDisputes.length === 0 ? (
				renderEmptyState()
			) : (
				<div className="disputes-grid">
					{filteredDisputes.map((dispute) => (
						<div
							key={dispute.id}
							className="dispute-card"
							onClick={() => handleDisputeClick(dispute)}>
							<div className="dispute-header">
								<div className="dispute-meta">
									<span className="case-number">#{dispute.caseNumber}</span>
									<span className="dispute-date">
										{formatDate(dispute.createdAt)}
									</span>
								</div>
								<div className="dispute-badges">
									{getPriorityBadge(dispute.priority)}
									{getStatusBadge(dispute.status)}
								</div>
							</div>

							<div className="dispute-content">
								<h4 className="dispute-title">{dispute.title}</h4>
								<p className="dispute-description">
									{dispute.description.length > 120
										? `${dispute.description.substring(0, 120)}...`
										: dispute.description}
								</p>

								<div className="dispute-details">
									<div className="detail-item">
										<span className="detail-label">Type:</span>
										<span className="detail-value">
											{dispute.type.replace("_", " ")}
										</span>
									</div>

									{dispute.disputedAmount > 0 && (
										<div className="detail-item">
											<span className="detail-label">Amount:</span>
											<span className="detail-value">
												{formatCurrency(dispute.disputedAmount)}
											</span>
										</div>
									)}

									<div className="detail-item">
										<span className="detail-label">Resolution:</span>
										<span className="detail-value">
											{dispute.requestedResolution.replace("_", " ")}
										</span>
									</div>
								</div>

								<div className="dispute-footer">
									<div className="dispute-indicators">
										{dispute.evidence.length > 0 && (
											<span className="indicator">
												📎 {dispute.evidence.length} files
											</span>
										)}
										{dispute.messages.length > 0 && (
											<span className="indicator">
												💬 {dispute.messages.length} messages
											</span>
										)}
										{dispute.isEscalated && (
											<span className="indicator escalated">⚠️ Escalated</span>
										)}
									</div>

									<div className="dispute-actions">
										<Button
											onClick={(e) => {
												e.stopPropagation();
												handleDisputeClick(dispute);
											}}
											variant="primary"
											size="sm">
											View Details
										</Button>
									</div>
								</div>
							</div>
						</div>
					))}
				</div>
			)}

			{/* File Dispute Modal */}
			<DisputeFilingForm
				jobId="temp_job_id" // This should come from context or props
				isOpen={showFilingForm}
				onClose={() => setShowFilingForm(false)}
				onDisputeFiled={handleDisputeFiled}
			/>
		</div>
	);
};

export default DisputeList;
