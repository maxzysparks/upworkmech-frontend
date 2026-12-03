import React, { useState, useEffect, useCallback } from "react";
import { useDispute } from "../../hooks/useDispute";
import { Dispute, EvidenceType } from "../../types/dispute";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { Modal } from "../ui/Modal";
import "./DisputeDetails.css";

interface DisputeDetailsProps {
	dispute: Dispute | null;
	isOpen: boolean;
	onClose: () => void;
	onUpdate?: (dispute: Dispute) => void;
}

export const DisputeDetails: React.FC<DisputeDetailsProps> = ({
	dispute,
	isOpen,
	onClose,
	onUpdate,
}) => {
	const {
		disputeEvidence,
		disputeMessages,
		loading,
		error,
		getDisputeEvidence,
		getDisputeMessages,
		uploadEvidence,
		sendDisputeMessage,
		markMessagesAsRead,
		requestMediation,
		escalateDispute,
		clearError,
	} = useDispute();

	// Local state
	const [activeTab, setActiveTab] = useState<
		"overview" | "evidence" | "messages" | "timeline"
	>("overview");
	const [newMessage, setNewMessage] = useState("");
	const [showEvidenceUpload, setShowEvidenceUpload] = useState(false);
	const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
	const [evidenceTitle, setEvidenceTitle] = useState("");
	const [evidenceDescription, setEvidenceDescription] = useState("");
	const [evidenceType, setEvidenceType] = useState<EvidenceType>("IMAGE");
	const [showEscalateForm, setShowEscalateForm] = useState(false);
	const [escalationReason, setEscalationReason] = useState("");

	// Load dispute data when dispute changes
	useEffect(() => {
		if (dispute?.id) {
			getDisputeEvidence(dispute.id);
			getDisputeMessages(dispute.id);
		}
	}, [dispute?.id, getDisputeEvidence, getDisputeMessages]);

	// Mark messages as read when opening
	useEffect(() => {
		if (dispute?.id && disputeMessages.length > 0) {
			const unreadMessages = disputeMessages
				.filter((msg) => !msg.isRead)
				.map((msg) => msg.id);

			if (unreadMessages.length > 0) {
				markMessagesAsRead(dispute.id, unreadMessages);
			}
		}
	}, [dispute?.id, disputeMessages, markMessagesAsRead]);

	const formatDate = useCallback((dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-NG", {
			year: "numeric",
			month: "long",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	}, []);

	const formatCurrency = useCallback((amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	}, []);

	const handleSendMessage = useCallback(async () => {
		if (!dispute?.id || !newMessage.trim()) return;

		const message = await sendDisputeMessage(dispute.id, newMessage.trim());
		if (message) {
			setNewMessage("");
		}
	}, [dispute?.id, newMessage, sendDisputeMessage]);

	const handleUploadEvidence = useCallback(async () => {
		if (!dispute?.id || !evidenceFile || !evidenceTitle.trim()) return;

		const evidence = await uploadEvidence(
			dispute.id,
			evidenceFile,
			evidenceType,
			evidenceTitle.trim(),
			evidenceDescription.trim() || undefined
		);

		if (evidence) {
			setShowEvidenceUpload(false);
			setEvidenceFile(null);
			setEvidenceTitle("");
			setEvidenceDescription("");
			setEvidenceType("IMAGE");
		}
	}, [
		dispute?.id,
		evidenceFile,
		evidenceType,
		evidenceTitle,
		evidenceDescription,
		uploadEvidence,
	]);

	const handleRequestMediation = useCallback(async () => {
		if (!dispute?.id) return;

		const session = await requestMediation(dispute.id);
		if (session) {
			alert(
				"Mediation has been requested. You will be notified when a mediator is assigned."
			);
		}
	}, [dispute?.id, requestMediation]);

	const handleEscalate = useCallback(async () => {
		if (!dispute?.id || !escalationReason.trim()) return;

		const success = await escalateDispute(dispute.id, escalationReason.trim());
		if (success) {
			setShowEscalateForm(false);
			setEscalationReason("");
			alert("Dispute has been escalated to admin review.");
		}
	}, [dispute?.id, escalationReason, escalateDispute]);

	const getStatusColor = (status: string) => {
		const statusClass = status.toLowerCase().replace("_", "-");
		return `status-${statusClass}`;
	};

	const getPriorityColor = (priority: string) => {
		return `priority-${priority.toLowerCase()}`;
	};

	const renderOverview = () => (
		<div className="dispute-overview">
			<div className="dispute-info-grid">
				<div className="info-section">
					<h4>📋 Dispute Information</h4>
					<div className="info-items">
						<div className="info-item">
							<span className="label">Case Number:</span>
							<span className="value">{dispute?.caseNumber}</span>
						</div>
						<div className="info-item">
							<span className="label">Type:</span>
							<span className="value">{dispute?.type.replace("_", " ")}</span>
						</div>
						<div className="info-item">
							<span className="label">Priority:</span>
							<span
								className={`value badge ${getPriorityColor(
									dispute?.priority || ""
								)}`}>
								{dispute?.priority}
							</span>
						</div>
						<div className="info-item">
							<span className="label">Status:</span>
							<span
								className={`value badge ${getStatusColor(
									dispute?.status || ""
								)}`}>
								{dispute?.status.replace("_", " ")}
							</span>
						</div>
						<div className="info-item">
							<span className="label">Created:</span>
							<span className="value">
								{dispute?.createdAt && formatDate(dispute.createdAt)}
							</span>
						</div>
						{dispute?.resolvedAt && (
							<div className="info-item">
								<span className="label">Resolved:</span>
								<span className="value">{formatDate(dispute.resolvedAt)}</span>
							</div>
						)}
					</div>
				</div>

				<div className="info-section">
					<h4>💰 Financial Details</h4>
					<div className="info-items">
						{dispute?.disputedAmount && dispute.disputedAmount > 0 && (
							<div className="info-item">
								<span className="label">Disputed Amount:</span>
								<span className="value">
									{formatCurrency(dispute.disputedAmount)}
								</span>
							</div>
						)}
						<div className="info-item">
							<span className="label">Requested Resolution:</span>
							<span className="value">
								{dispute?.requestedResolution.replace("_", " ")}
							</span>
						</div>
						{dispute?.resolutionAmount && (
							<div className="info-item">
								<span className="label">Resolution Amount:</span>
								<span className="value">
									{formatCurrency(dispute.resolutionAmount)}
								</span>
							</div>
						)}
					</div>
				</div>
			</div>

			<div className="dispute-description-section">
				<h4>📝 Description</h4>
				<div className="description-content">{dispute?.description}</div>
			</div>

			{dispute?.resolutionSummary && (
				<div className="resolution-section">
					<h4>✅ Resolution Summary</h4>
					<div className="resolution-content">{dispute.resolutionSummary}</div>
				</div>
			)}

			<div className="dispute-actions-section">
				<h4>⚡ Available Actions</h4>
				<div className="action-buttons">
					{dispute?.status === "UNDER_REVIEW" && (
						<Button
							onClick={handleRequestMediation}
							variant="secondary"
							disabled={loading}>
							🤝 Request Mediation
						</Button>
					)}

					{!dispute?.isEscalated &&
						["PENDING", "UNDER_REVIEW", "MEDIATION_REQUIRED"].includes(
							dispute?.status || ""
						) && (
							<Button
								onClick={() => setShowEscalateForm(true)}
								variant="outline"
								disabled={loading}>
								⚠️ Escalate to Admin
							</Button>
						)}

					<Button
						onClick={() => setShowEvidenceUpload(true)}
						variant="primary"
						disabled={loading}>
						📎 Upload Evidence
					</Button>
				</div>
			</div>
		</div>
	);

	const renderEvidence = () => (
		<div className="dispute-evidence">
			<div className="evidence-header">
				<h4>📎 Evidence ({disputeEvidence.length})</h4>
				<Button
					onClick={() => setShowEvidenceUpload(true)}
					variant="primary"
					size="sm"
					disabled={loading}>
					Upload Evidence
				</Button>
			</div>

			{disputeEvidence.length === 0 ? (
				<div className="no-evidence">
					<div className="empty-icon">📄</div>
					<p>No evidence uploaded yet</p>
					<Button
						onClick={() => setShowEvidenceUpload(true)}
						variant="primary"
						disabled={loading}>
						Upload First Evidence
					</Button>
				</div>
			) : (
				<div className="evidence-grid">
					{disputeEvidence.map((evidence) => (
						<div key={evidence.id} className="evidence-card">
							<div className="evidence-type">
								{evidence.type === "IMAGE" && "🖼️"}
								{evidence.type === "VIDEO" && "🎥"}
								{evidence.type === "DOCUMENT" && "📄"}
								{evidence.type === "SCREENSHOT" && "📱"}
								{evidence.type === "INVOICE" && "🧾"}
								{evidence.type === "CONTRACT" && "📋"}
								{evidence.type === "COMMUNICATION_LOG" && "💬"}
								{evidence.type === "AUDIO" && "🎵"}
							</div>

							<div className="evidence-info">
								<h5>{evidence.title}</h5>
								<p className="evidence-description">{evidence.description}</p>
								<div className="evidence-meta">
									<span className="file-name">{evidence.fileName}</span>
									<span className="file-size">
										{(evidence.fileSize / 1024).toFixed(1)} KB
									</span>
									<span className="upload-date">
										{formatDate(evidence.uploadedAt)}
									</span>
								</div>
							</div>

							<div className="evidence-actions">
								<Button
									onClick={() => window.open(evidence.url, "_blank")}
									variant="secondary"
									size="sm">
									View
								</Button>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);

	const renderMessages = () => (
		<div className="dispute-messages">
			<div className="messages-header">
				<h4>💬 Messages ({disputeMessages.length})</h4>
			</div>

			<div className="messages-container">
				{disputeMessages.length === 0 ? (
					<div className="no-messages">
						<div className="empty-icon">💬</div>
						<p>No messages yet. Start the conversation!</p>
					</div>
				) : (
					<div className="messages-list">
						{disputeMessages.map((message) => (
							<div
								key={message.id}
								className={`message ${(
									message.senderRole || "unknown"
								).toLowerCase()}`}>
								<div className="message-header">
									<span className="sender-role">
										{message.senderRole === "COMPLAINANT" && "👤 You"}
										{message.senderRole === "RESPONDENT" && "👨‍🔧 Mechanic"}
										{message.senderRole === "MEDIATOR" && "⚖️ Mediator"}
										{message.senderRole === "ADMIN" && "👨‍💼 Admin"}
										{!message.senderRole && "❓ Unknown"}
									</span>
									<span className="message-time">
										{formatDate(message.sentAt)}
									</span>
								</div>
								<div className="message-content">{message.content}</div>
								{message.isImportant && (
									<div className="message-important">⭐ Important</div>
								)}
							</div>
						))}
					</div>
				)}
			</div>

			<div className="message-input-section">
				<div className="message-input-container">
					<textarea
						placeholder="Type your message..."
						value={newMessage}
						onChange={(e) => setNewMessage(e.target.value)}
						rows={3}
						className="message-input"
						disabled={loading}
					/>
					<Button
						onClick={handleSendMessage}
						variant="primary"
						disabled={loading || !newMessage.trim()}
						className="send-button">
						Send
					</Button>
				</div>
			</div>
		</div>
	);

	const renderTimeline = () => (
		<div className="dispute-timeline">
			<h4>⏰ Timeline</h4>
			<div className="timeline-list">
				{dispute?.timeline?.map((event) => (
					<div key={event.id} className="timeline-event">
						<div className="timeline-marker"></div>
						<div className="timeline-content">
							<div className="timeline-header">
								<span className="timeline-title">{event.title}</span>
								<span className="timeline-time">
									{formatDate(event.occurredAt)}
								</span>
							</div>
							<div className="timeline-description">{event.description}</div>
							{event.actorRole && (
								<div className="timeline-actor">
									by {event.actorRole.toLowerCase().replace("_", " ")}
								</div>
							)}
						</div>
					</div>
				)) || (
					<div className="no-timeline">
						<p>Timeline events will appear here as the dispute progresses.</p>
					</div>
				)}
			</div>
		</div>
	);

	if (!dispute) return null;

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title={`Dispute: ${dispute.title}`}
			size="xl"
			className="dispute-details-modal"
			contentClassName="dispute-details-content"
			preventScroll={true}>
			<div className="dispute-details">
				{error && (
					<div className="error-message">
						{error}
						<button onClick={clearError} className="close-error">
							×
						</button>
					</div>
				)}

				<div className="dispute-tabs">
					<button
						className={`tab ${activeTab === "overview" ? "active" : ""}`}
						onClick={() => setActiveTab("overview")}>
						📋 Overview
					</button>
					<button
						className={`tab ${activeTab === "evidence" ? "active" : ""}`}
						onClick={() => setActiveTab("evidence")}>
						📎 Evidence ({disputeEvidence.length})
					</button>
					<button
						className={`tab ${activeTab === "messages" ? "active" : ""}`}
						onClick={() => setActiveTab("messages")}>
						💬 Messages ({disputeMessages.length})
					</button>
					<button
						className={`tab ${activeTab === "timeline" ? "active" : ""}`}
						onClick={() => setActiveTab("timeline")}>
						⏰ Timeline
					</button>
				</div>

				<div className="tab-content">
					{activeTab === "overview" && renderOverview()}
					{activeTab === "evidence" && renderEvidence()}
					{activeTab === "messages" && renderMessages()}
					{activeTab === "timeline" && renderTimeline()}
				</div>

				{/* Evidence Upload Modal */}
				<Modal
					isOpen={showEvidenceUpload}
					onClose={() => setShowEvidenceUpload(false)}
					title="Upload Evidence"
					size="md">
					<div className="evidence-upload-form">
						<div className="form-field">
							<Input
								label="Evidence Title *"
								placeholder="Brief description of the evidence"
								value={evidenceTitle}
								onChange={(e) => setEvidenceTitle(e.target.value)}
							/>
						</div>

						<div className="form-field">
							<label>Evidence Type *</label>
							<select
								value={evidenceType}
								onChange={(e) =>
									setEvidenceType(e.target.value as EvidenceType)
								}
								className="evidence-type-select"
								aria-label="Select evidence type">
								<option value="IMAGE">Photo/Image</option>
								<option value="VIDEO">Video</option>
								<option value="DOCUMENT">Document</option>
								<option value="SCREENSHOT">Screenshot</option>
								<option value="INVOICE">Invoice/Receipt</option>
								<option value="CONTRACT">Contract</option>
								<option value="COMMUNICATION_LOG">Communication Log</option>
								<option value="AUDIO">Audio Recording</option>
							</select>
						</div>

						<div className="form-field">
							<label>File *</label>
							<input
								type="file"
								accept="image/*,video/*,.pdf,.doc,.docx,.txt,.mp3,.wav"
								onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
								className="file-input"
								aria-label="Select evidence file"
							/>
						</div>

						<div className="form-field">
							<label>Description</label>
							<textarea
								placeholder="Detailed description of what this evidence shows..."
								value={evidenceDescription}
								onChange={(e) => setEvidenceDescription(e.target.value)}
								rows={3}
								className="evidence-description-textarea"
							/>
						</div>

						<div className="modal-actions">
							<Button
								onClick={() => setShowEvidenceUpload(false)}
								variant="secondary"
								disabled={loading}>
								Cancel
							</Button>
							<Button
								onClick={handleUploadEvidence}
								variant="primary"
								disabled={loading || !evidenceFile || !evidenceTitle.trim()}>
								{loading ? "Uploading..." : "Upload Evidence"}
							</Button>
						</div>
					</div>
				</Modal>

				{/* Escalate Dispute Modal */}
				<Modal
					isOpen={showEscalateForm}
					onClose={() => setShowEscalateForm(false)}
					title="Escalate Dispute"
					size="md">
					<div className="escalate-form">
						<p>
							Escalating this dispute will bring it to admin attention for
							priority review. Please provide a reason for escalation.
						</p>

						<div className="form-field">
							<label>Escalation Reason *</label>
							<textarea
								placeholder="Explain why this dispute needs immediate admin attention..."
								value={escalationReason}
								onChange={(e) => setEscalationReason(e.target.value)}
								rows={4}
								className="escalation-textarea"
							/>
						</div>

						<div className="modal-actions">
							<Button
								onClick={() => setShowEscalateForm(false)}
								variant="secondary"
								disabled={loading}>
								Cancel
							</Button>
							<Button
								onClick={handleEscalate}
								variant="outline"
								disabled={loading || !escalationReason.trim()}>
								{loading ? "Escalating..." : "Escalate Dispute"}
							</Button>
						</div>
					</div>
				</Modal>
			</div>
		</Modal>
	);
};

export default DisputeDetails;
