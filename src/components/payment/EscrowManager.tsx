import React, { useState, useEffect } from "react";
import { useEscrow } from "../../hooks/useEscrow";
import { usePayment } from "../../hooks/usePayment";
import {
	EscrowAccount,
	PaymentMilestone,
	EscrowStatus,
} from "../../types/payment";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { Modal } from "../ui/Modal";
import "./EscrowManager.css";

interface EscrowManagerProps {
	jobId?: string;
	jobTitle?: string;
	jobBudget?: string;
	onEscrowCreated?: (escrow: EscrowAccount) => void;
	className?: string;
}

export const EscrowManager: React.FC<EscrowManagerProps> = ({
	jobId,
	jobTitle,
	jobBudget,
	onEscrowCreated,
	className = "",
}) => {
	const [showCreateModal, setShowCreateModal] = useState(false);
	const [showFundModal, setShowFundModal] = useState(false);
	const [showMilestoneModal, setShowMilestoneModal] = useState(false);
	const [selectedPaymentMethod, setSelectedPaymentMethod] =
		useState<string>("");
	const [escrowAmount, setEscrowAmount] = useState("");
	const [milestoneData, setMilestoneData] = useState({
		title: "",
		description: "",
		amount: "",
		percentage: "",
		dueDate: "",
		deliverables: [""],
	});

	const {
		loading: escrowLoading,
		error: escrowError,
		escrowAccount,
		milestones,
		createEscrowAccount,
		fundEscrowAccount,
		releaseEscrowFunds,
		getEscrowAccount,
		createMilestone,
		clearError: clearEscrowError,
	} = useEscrow();

	const { paymentMethods, loadPaymentMethods } = usePayment();

	useEffect(() => {
		loadPaymentMethods();
	}, [loadPaymentMethods]);

	// Auto-load escrow if jobId is provided
	useEffect(() => {
		if (jobId && !escrowAccount) {
			// In a real app, you'd have an endpoint to get escrow by jobId
			// For now, we'll just show the create option
		}
	}, [jobId, escrowAccount]);

	const handleCreateEscrow = async () => {
		if (!jobId || !escrowAmount) return;

		const amount = parseFloat(escrowAmount);
		const account = await createEscrowAccount(jobId, amount);

		if (account) {
			setShowCreateModal(false);
			setEscrowAmount("");
			onEscrowCreated?.(account);
		}
	};

	const handleFundEscrow = async () => {
		if (!escrowAccount?.id || !selectedPaymentMethod) return;

		const success = await fundEscrowAccount(
			escrowAccount.id,
			selectedPaymentMethod
		);

		if (success) {
			setShowFundModal(false);
			setSelectedPaymentMethod("");
		}
	};

	const handleCreateMilestone = async () => {
		if (!escrowAccount?.id) return;

		const milestone = {
			title: milestoneData.title,
			description: milestoneData.description,
			amount: parseFloat(milestoneData.amount),
			percentage: parseFloat(milestoneData.percentage),
			dueDate: milestoneData.dueDate,
			deliverables: milestoneData.deliverables.filter((d) => d.trim()),
			requiresClientApproval: true,
			status: "PENDING" as const,
		};

		const created = await createMilestone(escrowAccount.id, milestone);

		if (created) {
			setShowMilestoneModal(false);
			resetMilestoneForm();
		}
	};

	const handleReleaseFunds = async (milestoneId?: string) => {
		if (!escrowAccount?.id) return;

		const success = await releaseEscrowFunds(
			escrowAccount.id,
			undefined,
			milestoneId
		);
		if (success) {
			// Refresh escrow data
			await getEscrowAccount(escrowAccount.id);
		}
	};

	const resetMilestoneForm = () => {
		setMilestoneData({
			title: "",
			description: "",
			amount: "",
			percentage: "",
			dueDate: "",
			deliverables: [""],
		});
	};

	const addDeliverable = () => {
		setMilestoneData((prev) => ({
			...prev,
			deliverables: [...prev.deliverables, ""],
		}));
	};

	const updateDeliverable = (index: number, value: string) => {
		setMilestoneData((prev) => ({
			...prev,
			deliverables: prev.deliverables.map((d, i) => (i === index ? value : d)),
		}));
	};

	const removeDeliverable = (index: number) => {
		setMilestoneData((prev) => ({
			...prev,
			deliverables: prev.deliverables.filter((_, i) => i !== index),
		}));
	};

	const getStatusColor = (status: EscrowStatus) => {
		switch (status) {
			case "PENDING_FUNDING":
				return "status-pending";
			case "FUNDED":
				return "status-funded";
			case "IN_DISPUTE":
				return "status-dispute";
			case "RELEASED_TO_MECHANIC":
				return "status-released";
			case "REFUNDED_TO_CLIENT":
				return "status-refunded";
			case "PARTIALLY_RELEASED":
				return "status-partial";
			default:
				return "status-default";
		}
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	return (
		<div className={`escrow-manager ${className}`}>
			<div className="escrow-header">
				<h3>💰 Escrow Management</h3>
				{jobTitle && <span className="job-title">for "{jobTitle}"</span>}
			</div>

			{escrowError && (
				<div className="error-message">
					{escrowError}
					<button onClick={clearEscrowError} className="close-error">
						×
					</button>
				</div>
			)}

			{!escrowAccount ? (
				<div className="no-escrow">
					<div className="escrow-info">
						<h4>🔒 Secure Payment Protection</h4>
						<p>
							Create an escrow account to protect your payment. Funds are held
							securely until work is completed.
						</p>
						{jobBudget && (
							<p className="budget-info">Job Budget: {jobBudget}</p>
						)}
					</div>

					<Button
						onClick={() => setShowCreateModal(true)}
						disabled={!jobId}
						className="create-escrow-btn">
						Create Escrow Account
					</Button>
				</div>
			) : (
				<div className="escrow-details">
					<div className="escrow-status-card">
						<div className="status-header">
							<div className="status-info">
								<span
									className={`status-badge ${getStatusColor(
										escrowAccount.status
									)}`}>
									{escrowAccount.status.replace("_", " ")}
								</span>
								<span className="escrow-id">#{escrowAccount.id.slice(-8)}</span>
							</div>
							<div className="escrow-amount">
								{formatCurrency(escrowAccount.totalAmount)}
							</div>
						</div>

						<div className="balance-info">
							<div className="balance-item">
								<span className="label">Available:</span>
								<span className="amount">
									{formatCurrency(escrowAccount.heldAmount)}
								</span>
							</div>
							<div className="balance-item">
								<span className="label">Released:</span>
								<span className="amount">
									{formatCurrency(escrowAccount.releasedAmount)}
								</span>
							</div>
						</div>

						<div className="escrow-actions">
							{escrowAccount.status === "PENDING_FUNDING" && (
								<Button
									onClick={() => setShowFundModal(true)}
									variant="primary">
									Fund Escrow
								</Button>
							)}

							{escrowAccount.status === "FUNDED" && (
								<>
									<Button
										onClick={() => setShowMilestoneModal(true)}
										variant="secondary">
										Add Milestone
									</Button>
									<Button
										onClick={() => handleReleaseFunds()}
										variant="outline">
										Release All Funds
									</Button>
								</>
							)}
						</div>
					</div>

					{/* Milestones Section */}
					{milestones.length > 0 && (
						<div className="milestones-section">
							<h4>📋 Payment Milestones</h4>
							<div className="milestones-list">
								{milestones.map((milestone) => (
									<MilestoneCard
										key={milestone.id}
										milestone={milestone}
										onRelease={() => handleReleaseFunds(milestone.id)}
									/>
								))}
							</div>
						</div>
					)}
				</div>
			)}

			{/* Create Escrow Modal */}
			<Modal
				isOpen={showCreateModal}
				onClose={() => setShowCreateModal(false)}
				title="Create Escrow Account">
				<div className="create-escrow-form">
					<div className="form-field">
						<Input
							label="Escrow Amount (₦)"
							type="number"
							placeholder="Enter amount"
							value={escrowAmount}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								setEscrowAmount(e.target.value)
							}
						/>
					</div>

					<div className="escrow-benefits">
						<h4>✅ Escrow Benefits:</h4>
						<ul>
							<li>Your money is protected until work is completed</li>
							<li>Automatic release when milestones are met</li>
							<li>Dispute resolution support</li>
							<li>Transparent payment tracking</li>
						</ul>
					</div>

					<div className="modal-actions">
						<Button
							onClick={() => setShowCreateModal(false)}
							variant="secondary">
							Cancel
						</Button>
						<Button
							onClick={handleCreateEscrow}
							disabled={escrowLoading || !escrowAmount}>
							{escrowLoading ? "Creating..." : "Create Escrow"}
						</Button>
					</div>
				</div>
			</Modal>

			{/* Fund Escrow Modal */}
			<Modal
				isOpen={showFundModal}
				onClose={() => setShowFundModal(false)}
				title="Fund Escrow Account">
				<div className="fund-escrow-form">
					<div className="funding-info">
						<h4>
							Amount to Fund:{" "}
							{escrowAccount && formatCurrency(escrowAccount.totalAmount)}
						</h4>
						<p>Select a payment method to fund your escrow account:</p>
					</div>

					<div className="payment-methods-selection">
						{paymentMethods.map((method) => (
							<div
								key={method.id}
								className={`payment-method-option ${
									selectedPaymentMethod === method.id ? "selected" : ""
								}`}
								onClick={() => setSelectedPaymentMethod(method.id)}>
								<div className="method-info">
									<span className="method-icon">
										{method.type === "CARD" ? "💳" : "🏦"}
									</span>
									<div className="method-details">
										<div className="method-name">
											{method.type === "CARD"
												? method.cardBrand
												: method.bankName}
										</div>
										<div className="method-last4">***{method.cardLast4}</div>
									</div>
								</div>
								{method.isDefault && (
									<span className="default-badge">Default</span>
								)}
							</div>
						))}
					</div>

					<div className="modal-actions">
						<Button onClick={() => setShowFundModal(false)} variant="secondary">
							Cancel
						</Button>
						<Button
							onClick={handleFundEscrow}
							disabled={escrowLoading || !selectedPaymentMethod}>
							{escrowLoading ? "Processing..." : "Fund Escrow"}
						</Button>
					</div>
				</div>
			</Modal>

			{/* Create Milestone Modal */}
			<Modal
				isOpen={showMilestoneModal}
				onClose={() => setShowMilestoneModal(false)}
				title="Create Payment Milestone"
				className="milestone-modal">
				<div className="milestone-form">
					<div className="form-field">
						<Input
							label="Milestone Title"
							placeholder="e.g., Engine Diagnosis Complete"
							value={milestoneData.title}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								setMilestoneData((prev) => ({ ...prev, title: e.target.value }))
							}
						/>
					</div>

					<div className="form-field">
						<label>Description</label>
						<textarea
							placeholder="Describe what needs to be completed for this milestone"
							value={milestoneData.description}
							onChange={(e) =>
								setMilestoneData((prev) => ({
									...prev,
									description: e.target.value,
								}))
							}
							rows={3}
						/>
					</div>

					<div className="form-row">
						<div className="form-field">
							<Input
								label="Amount (₦)"
								type="number"
								placeholder="0.00"
								value={milestoneData.amount}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									setMilestoneData((prev) => ({
										...prev,
										amount: e.target.value,
									}))
								}
							/>
						</div>
						<div className="form-field">
							<Input
								label="Percentage (%)"
								type="number"
								placeholder="0"
								value={milestoneData.percentage}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									setMilestoneData((prev) => ({
										...prev,
										percentage: e.target.value,
									}))
								}
							/>
						</div>
					</div>

					<div className="form-field">
						<Input
							label="Due Date"
							type="date"
							value={milestoneData.dueDate}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								setMilestoneData((prev) => ({
									...prev,
									dueDate: e.target.value,
								}))
							}
						/>
					</div>

					<div className="deliverables-section">
						<label>Deliverables</label>
						{milestoneData.deliverables.map((deliverable, index) => (
							<div key={index} className="deliverable-input">
								<Input
									placeholder="e.g., Diagnostic report with photos"
									value={deliverable}
									onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
										updateDeliverable(index, e.target.value)
									}
								/>
								{milestoneData.deliverables.length > 1 && (
									<button
										onClick={() => removeDeliverable(index)}
										className="remove-deliverable">
										×
									</button>
								)}
							</div>
						))}
						<Button
							onClick={addDeliverable}
							variant="ghost"
							className="add-deliverable">
							+ Add Deliverable
						</Button>
					</div>

					<div className="modal-actions">
						<Button
							onClick={() => setShowMilestoneModal(false)}
							variant="secondary">
							Cancel
						</Button>
						<Button
							onClick={handleCreateMilestone}
							disabled={
								escrowLoading || !milestoneData.title || !milestoneData.amount
							}>
							{escrowLoading ? "Creating..." : "Create Milestone"}
						</Button>
					</div>
				</div>
			</Modal>
		</div>
	);
};

// Milestone Card Component
interface MilestoneCardProps {
	milestone: PaymentMilestone;
	onRelease: () => void;
}

const MilestoneCard: React.FC<MilestoneCardProps> = ({
	milestone,
	onRelease,
}) => {
	const getStatusColor = (status: string) => {
		switch (status) {
			case "PENDING":
				return "status-pending";
			case "IN_PROGRESS":
				return "status-progress";
			case "COMPLETED":
				return "status-completed";
			case "APPROVED":
				return "status-approved";
			case "RELEASED":
				return "status-released";
			case "REJECTED":
				return "status-rejected";
			default:
				return "status-default";
		}
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	return (
		<div className="milestone-card">
			<div className="milestone-header">
				<div className="milestone-info">
					<h5>{milestone.title}</h5>
					<p>{milestone.description}</p>
				</div>
				<div className="milestone-amount">
					{formatCurrency(milestone.amount)}
					<span className="percentage">({milestone.percentage}%)</span>
				</div>
			</div>

			<div className="milestone-details">
				<div className="milestone-status">
					<span className={`status-badge ${getStatusColor(milestone.status)}`}>
						{milestone.status}
					</span>
				</div>

				{milestone.dueDate && (
					<div className="due-date">
						Due: {new Date(milestone.dueDate).toLocaleDateString()}
					</div>
				)}
			</div>

			{milestone.deliverables && milestone.deliverables.length > 0 && (
				<div className="deliverables">
					<h6>Deliverables:</h6>
					<ul>
						{milestone.deliverables.map((deliverable, index) => (
							<li key={index}>{deliverable}</li>
						))}
					</ul>
				</div>
			)}

			{milestone.status === "APPROVED" && (
				<div className="milestone-actions">
					<Button onClick={onRelease} variant="primary" size="sm">
						Release Payment
					</Button>
				</div>
			)}
		</div>
	);
};

export default EscrowManager;
