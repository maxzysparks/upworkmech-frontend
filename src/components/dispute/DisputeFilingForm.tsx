import React, { useState, useCallback } from "react";
import { useDispute } from "../../hooks/useDispute";
import {
	DisputeType,
	DisputePriority,
	DisputeResolution,
	EvidenceType,
} from "../../types/dispute";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { Modal } from "../ui/Modal";
import "./DisputeFilingForm.css";

interface DisputeFilingFormProps {
	jobId: string;
	jobTitle?: string;
	jobAmount?: number;
	isOpen: boolean;
	onClose: () => void;
	onDisputeFiled?: (disputeId: string) => void;
}

interface EvidenceFile {
	file: File;
	description: string;
	type: EvidenceType;
}

const DISPUTE_TYPES: {
	value: DisputeType;
	label: string;
	description: string;
}[] = [
	{
		value: "PAYMENT_ISSUE",
		label: "Payment Issue",
		description:
			"Problems with payment processing or disputes about payment amounts",
	},
	{
		value: "QUALITY_OF_WORK",
		label: "Quality of Work",
		description:
			"Work does not meet the agreed specifications or quality standards",
	},
	{
		value: "SCOPE_DISAGREEMENT",
		label: "Scope Disagreement",
		description:
			"Disagreement about what work was included in the original agreement",
	},
	{
		value: "DEADLINE_MISSED",
		label: "Deadline Missed",
		description: "Work was not completed by the agreed deadline",
	},
	{
		value: "COMMUNICATION_BREAKDOWN",
		label: "Communication Issues",
		description:
			"Poor communication or unresponsive behavior from the other party",
	},
	{
		value: "REFUND_REQUEST",
		label: "Refund Request",
		description: "Requesting a refund for unsatisfactory work or services",
	},
	{
		value: "CANCELLATION_DISPUTE",
		label: "Cancellation Dispute",
		description: "Disagreement about job cancellation terms or fees",
	},
	{
		value: "OTHER",
		label: "Other",
		description: "Other issues not covered by the above categories",
	},
];

const PRIORITY_LEVELS: {
	value: DisputePriority;
	label: string;
	description: string;
}[] = [
	{
		value: "LOW",
		label: "Low Priority",
		description: "Minor issue that can be resolved with time",
	},
	{
		value: "MEDIUM",
		label: "Medium Priority",
		description: "Standard issue requiring attention",
	},
	{
		value: "HIGH",
		label: "High Priority",
		description: "Urgent issue affecting work or payment",
	},
	{
		value: "URGENT",
		label: "Urgent",
		description: "Critical issue requiring immediate attention",
	},
];

const RESOLUTION_OPTIONS: {
	value: DisputeResolution;
	label: string;
	description: string;
}[] = [
	{
		value: "REFUND_TO_CLIENT",
		label: "Full Refund",
		description: "Complete refund of all payments made",
	},
	{
		value: "PARTIAL_REFUND",
		label: "Partial Refund",
		description: "Refund of a portion of the payment",
	},
	{
		value: "PAYMENT_TO_MECHANIC",
		label: "Release Payment",
		description: "Release payment to the mechanic as agreed",
	},
	{
		value: "WORK_REVISION_REQUIRED",
		label: "Work Revision",
		description: "Require the mechanic to revise or complete the work",
	},
	{
		value: "MEDIATION_SETTLEMENT",
		label: "Mediation",
		description: "Resolve through mediation with a neutral third party",
	},
	{
		value: "NO_ACTION_REQUIRED",
		label: "No Action",
		description: "No action needed, seeking clarification only",
	},
];

const EVIDENCE_TYPES: { value: EvidenceType; label: string }[] = [
	{ value: "IMAGE", label: "Photo/Image" },
	{ value: "VIDEO", label: "Video" },
	{ value: "DOCUMENT", label: "Document" },
	{ value: "SCREENSHOT", label: "Screenshot" },
	{ value: "INVOICE", label: "Invoice/Receipt" },
	{ value: "CONTRACT", label: "Contract" },
	{ value: "COMMUNICATION_LOG", label: "Communication Log" },
	{ value: "AUDIO", label: "Audio Recording" },
];

export const DisputeFilingForm: React.FC<DisputeFilingFormProps> = ({
	jobId,
	jobTitle,
	jobAmount,
	isOpen,
	onClose,
	onDisputeFiled,
}) => {
	const { fileDispute, loading, error, clearError } = useDispute();

	// Form state
	const [disputeType, setDisputeType] =
		useState<DisputeType>("QUALITY_OF_WORK");
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [priority, setPriority] = useState<DisputePriority>("MEDIUM");
	const [requestedResolution, setRequestedResolution] =
		useState<DisputeResolution>("MEDIATION_SETTLEMENT");
	const [disputedAmount, setDisputedAmount] = useState<string>("");
	const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>([]);
	const [currentStep, setCurrentStep] = useState(1);

	// File upload handling
	const handleFileUpload = useCallback((files: FileList | null) => {
		if (!files) return;

		Array.from(files).forEach((file) => {
			if (file.size > 10 * 1024 * 1024) {
				// 10MB limit
				alert(`File ${file.name} is too large. Maximum size is 10MB.`);
				return;
			}

			const newEvidence: EvidenceFile = {
				file,
				description: "",
				type: "IMAGE", // Default, user can change
			};

			setEvidenceFiles((prev) => [...prev, newEvidence]);
		});
	}, []);

	const updateEvidenceDescription = useCallback(
		(index: number, description: string) => {
			setEvidenceFiles((prev) =>
				prev.map((evidence, i) =>
					i === index ? { ...evidence, description } : evidence
				)
			);
		},
		[]
	);

	const updateEvidenceType = useCallback(
		(index: number, type: EvidenceType) => {
			setEvidenceFiles((prev) =>
				prev.map((evidence, i) =>
					i === index ? { ...evidence, type } : evidence
				)
			);
		},
		[]
	);

	const removeEvidence = useCallback((index: number) => {
		setEvidenceFiles((prev) => prev.filter((_, i) => i !== index));
	}, []);

	const validateForm = useCallback(() => {
		if (!title.trim()) {
			alert("Please provide a title for your dispute.");
			return false;
		}

		if (!description.trim() || description.length < 50) {
			alert("Please provide a detailed description (at least 50 characters).");
			return false;
		}

		if (
			requestedResolution === "PARTIAL_REFUND" &&
			(!disputedAmount || parseFloat(disputedAmount) <= 0)
		) {
			alert("Please specify the refund amount for partial refund requests.");
			return false;
		}

		if (evidenceFiles.some((evidence) => !evidence.description.trim())) {
			alert("Please provide descriptions for all uploaded evidence.");
			return false;
		}

		return true;
	}, [title, description, requestedResolution, disputedAmount, evidenceFiles]);

	const handleSubmit = useCallback(async () => {
		if (!validateForm()) return;

		try {
			clearError();

			const disputeData = {
				jobId,
				type: disputeType,
				title: title.trim(),
				description: description.trim(),
				priority,
				requestedResolution,
				disputedAmount: disputedAmount ? parseFloat(disputedAmount) : undefined,
				initialEvidence: evidenceFiles.map((evidence) => evidence.file),
				evidenceDescriptions: evidenceFiles.map(
					(evidence) => evidence.description
				),
			};

			const dispute = await fileDispute(disputeData);

			if (dispute) {
				onDisputeFiled?.(dispute.id);
				onClose();

				// Reset form
				setDisputeType("QUALITY_OF_WORK");
				setTitle("");
				setDescription("");
				setPriority("MEDIUM");
				setRequestedResolution("MEDIATION_SETTLEMENT");
				setDisputedAmount("");
				setEvidenceFiles([]);
				setCurrentStep(1);
			}
		} catch (err) {
			console.error("Error filing dispute:", err);
		}
	}, [
		validateForm,
		clearError,
		jobId,
		disputeType,
		title,
		description,
		priority,
		requestedResolution,
		disputedAmount,
		evidenceFiles,
		fileDispute,
		onDisputeFiled,
		onClose,
	]);

	const renderStepIndicator = () => (
		<div className="dispute-step-indicator">
			<div className={`step ${currentStep >= 1 ? "active" : ""}`}>
				<span className="step-number">1</span>
				<span className="step-label">Details</span>
			</div>
			<div className={`step ${currentStep >= 2 ? "active" : ""}`}>
				<span className="step-number">2</span>
				<span className="step-label">Evidence</span>
			</div>
			<div className={`step ${currentStep >= 3 ? "active" : ""}`}>
				<span className="step-number">3</span>
				<span className="step-label">Review</span>
			</div>
		</div>
	);

	const renderStep1 = () => (
		<div className="dispute-form-step">
			<h4>📋 Dispute Details</h4>

			<div className="form-field">
				<label>Dispute Type *</label>
				<select
					value={disputeType}
					onChange={(e) => setDisputeType(e.target.value as DisputeType)}
					className="dispute-select"
					aria-label="Select dispute type">
					{DISPUTE_TYPES.map((type) => (
						<option key={type.value} value={type.value}>
							{type.label}
						</option>
					))}
				</select>
				<p className="field-description">
					{DISPUTE_TYPES.find((t) => t.value === disputeType)?.description}
				</p>
			</div>

			<div className="form-field">
				<Input
					label="Dispute Title *"
					placeholder="Brief summary of the issue"
					value={title}
					onChange={(e) => setTitle(e.target.value)}
					maxLength={100}
					error={
						title.length > 0 && !title.trim()
							? "Title cannot be empty"
							: undefined
					}
				/>
				<span className="character-count">{title.length}/100</span>
			</div>

			<div className="form-field">
				<label>Detailed Description *</label>
				<textarea
					placeholder="Provide a detailed explanation of the issue, including dates, communications, and what you expected vs. what actually happened..."
					value={description}
					onChange={(e) => setDescription(e.target.value)}
					rows={6}
					className={`dispute-textarea ${
						description.length > 0 && description.length < 50 ? "error" : ""
					}`}
					maxLength={2000}
				/>
				<span
					className={`character-count ${
						description.length < 50 ? "error" : ""
					}`}>
					{description.length}/2000 (minimum 50 characters)
				</span>
				{description.length > 0 && description.length < 50 && (
					<p className="field-error">
						Please provide more details (minimum 50 characters)
					</p>
				)}
			</div>

			<div className="form-row">
				<div className="form-field">
					<label>Priority Level *</label>
					<select
						value={priority}
						onChange={(e) => setPriority(e.target.value as DisputePriority)}
						className="dispute-select"
						aria-label="Select priority level">
						{PRIORITY_LEVELS.map((level) => (
							<option key={level.value} value={level.value}>
								{level.label}
							</option>
						))}
					</select>
					<p className="field-description">
						{PRIORITY_LEVELS.find((p) => p.value === priority)?.description}
					</p>
				</div>

				<div className="form-field">
					<label>Requested Resolution *</label>
					<select
						value={requestedResolution}
						onChange={(e) =>
							setRequestedResolution(e.target.value as DisputeResolution)
						}
						className="dispute-select"
						aria-label="Select requested resolution">
						{RESOLUTION_OPTIONS.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
					<p className="field-description">
						{
							RESOLUTION_OPTIONS.find((r) => r.value === requestedResolution)
								?.description
						}
					</p>
				</div>
			</div>

			{(requestedResolution === "PARTIAL_REFUND" ||
				requestedResolution === "REFUND_TO_CLIENT") && (
				<div className="form-field">
					<Input
						label={`${
							requestedResolution === "PARTIAL_REFUND" ? "Partial " : ""
						}Refund Amount (₦)`}
						type="number"
						placeholder="Enter amount"
						value={disputedAmount}
						onChange={(e) => setDisputedAmount(e.target.value)}
						max={jobAmount}
					/>
					{jobAmount && (
						<p className="field-description">
							Job amount: ₦{jobAmount.toLocaleString()}
						</p>
					)}
				</div>
			)}
		</div>
	);

	const renderStep2 = () => (
		<div className="dispute-form-step">
			<h4>📎 Evidence Upload</h4>
			<p className="step-description">
				Upload any evidence that supports your dispute. This could include
				photos, documents, screenshots, or communication logs.
			</p>

			<div className="evidence-upload-area">
				<input
					type="file"
					multiple
					accept="image/*,video/*,.pdf,.doc,.docx,.txt"
					onChange={(e) => handleFileUpload(e.target.files)}
					className="file-input"
					id="evidence-upload"
				/>
				<label htmlFor="evidence-upload" className="upload-label">
					<div className="upload-icon">📁</div>
					<div className="upload-text">
						<strong>Click to upload files</strong>
						<br />
						<span>or drag and drop</span>
					</div>
					<div className="upload-info">
						Supported: Images, Videos, PDFs, Documents (Max 10MB each)
					</div>
				</label>
			</div>

			{evidenceFiles.length > 0 && (
				<div className="evidence-list">
					<h5>Uploaded Evidence ({evidenceFiles.length})</h5>
					{evidenceFiles.map((evidence, index) => (
						<div key={index} className="evidence-item">
							<div className="evidence-info">
								<div className="evidence-name">📄 {evidence.file.name}</div>
								<div className="evidence-size">
									{(evidence.file.size / 1024).toFixed(1)} KB
								</div>
							</div>

							<div className="evidence-details">
								<div className="evidence-type-field">
									<label>Type:</label>
									<select
										value={evidence.type}
										onChange={(e) =>
											updateEvidenceType(index, e.target.value as EvidenceType)
										}
										className="evidence-type-select"
										aria-label="Select evidence type">
										{EVIDENCE_TYPES.map((type) => (
											<option key={type.value} value={type.value}>
												{type.label}
											</option>
										))}
									</select>
								</div>

								<div className="evidence-description-field">
									<label>Description:</label>
									<input
										type="text"
										placeholder="Describe what this evidence shows..."
										value={evidence.description}
										onChange={(e) =>
											updateEvidenceDescription(index, e.target.value)
										}
										className="evidence-description-input"
									/>
								</div>
							</div>

							<button
								onClick={() => removeEvidence(index)}
								className="remove-evidence-btn"
								type="button">
								❌
							</button>
						</div>
					))}
				</div>
			)}
		</div>
	);

	const renderStep3 = () => (
		<div className="dispute-form-step">
			<h4>👀 Review & Submit</h4>

			<div className="dispute-summary">
				<div className="summary-section">
					<h5>Job Information</h5>
					<div className="summary-item">
						<span className="label">Job:</span>
						<span className="value">{jobTitle || `Job #${jobId}`}</span>
					</div>
					{jobAmount && (
						<div className="summary-item">
							<span className="label">Amount:</span>
							<span className="value">₦{jobAmount.toLocaleString()}</span>
						</div>
					)}
				</div>

				<div className="summary-section">
					<h5>Dispute Details</h5>
					<div className="summary-item">
						<span className="label">Type:</span>
						<span className="value">
							{DISPUTE_TYPES.find((t) => t.value === disputeType)?.label}
						</span>
					</div>
					<div className="summary-item">
						<span className="label">Title:</span>
						<span className="value">{title}</span>
					</div>
					<div className="summary-item">
						<span className="label">Priority:</span>
						<span className="value">
							{PRIORITY_LEVELS.find((p) => p.value === priority)?.label}
						</span>
					</div>
					<div className="summary-item">
						<span className="label">Requested Resolution:</span>
						<span className="value">
							{
								RESOLUTION_OPTIONS.find((r) => r.value === requestedResolution)
									?.label
							}
						</span>
					</div>
					{disputedAmount && (
						<div className="summary-item">
							<span className="label">Amount:</span>
							<span className="value">
								₦{parseFloat(disputedAmount).toLocaleString()}
							</span>
						</div>
					)}
				</div>

				<div className="summary-section">
					<h5>Description</h5>
					<div className="description-preview">{description}</div>
				</div>

				{evidenceFiles.length > 0 && (
					<div className="summary-section">
						<h5>Evidence ({evidenceFiles.length} files)</h5>
						<div className="evidence-summary">
							{evidenceFiles.map((evidence, index) => (
								<div key={index} className="evidence-summary-item">
									<span className="evidence-file">📄 {evidence.file.name}</span>
									<span className="evidence-desc">
										"{evidence.description}"
									</span>
								</div>
							))}
						</div>
					</div>
				)}
			</div>

			<div className="dispute-terms">
				<h5>⚖️ Dispute Process</h5>
				<ul>
					<li>Your dispute will be reviewed within 24-48 hours</li>
					<li>
						Both parties will have the opportunity to respond and provide
						evidence
					</li>
					<li>A neutral mediator may be assigned for complex disputes</li>
					<li>Resolution typically takes 3-7 business days</li>
					<li>You'll receive email notifications about status updates</li>
				</ul>
			</div>
		</div>
	);

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title="🔥 File a Dispute"
			className="dispute-filing-modal"
			contentClassName="dispute-content-override"
			size="lg">
			<div className="dispute-filing-form">
				{renderStepIndicator()}

				{error && (
					<div className="error-message">
						{error}
						<button onClick={clearError} className="close-error">
							×
						</button>
					</div>
				)}

				<div className="form-content">
					{currentStep === 1 && renderStep1()}
					{currentStep === 2 && renderStep2()}
					{currentStep === 3 && renderStep3()}
				</div>

				<div className="form-actions">
					{currentStep > 1 && (
						<Button
							onClick={() => setCurrentStep(currentStep - 1)}
							variant="secondary"
							disabled={loading}>
							← Previous
						</Button>
					)}

					{/* Debug info - remove in production */}
					{process.env.NODE_ENV === "development" && currentStep === 1 && (
						<div className="debug-info">
							Debug: Title: "{title}" ({title.length}), Description:{" "}
							{description.length} chars
							{title.trim() ? " ✓ Title OK" : " ✗ Title empty"}
							{description.length >= 50
								? " ✓ Description OK"
								: " ✗ Description too short"}
						</div>
					)}

					{currentStep < 3 ? (
						<Button
							onClick={() => {
								console.log("Next button clicked. Current step:", currentStep);
								console.log(
									"Title:",
									title,
									"Description length:",
									description.length
								);
								console.log("Validation checks:", {
									titleValid: title.trim().length > 0,
									descriptionValid: description.length >= 50,
									canProceed:
										currentStep === 1
											? title.trim().length > 0 && description.length >= 50
											: true,
								});
								setCurrentStep(currentStep + 1);
							}}
							variant="primary"
							disabled={
								loading ||
								(currentStep === 1 &&
									(!title.trim() || description.length < 50))
							}>
							Next →
						</Button>
					) : (
						<Button
							onClick={handleSubmit}
							variant="primary"
							disabled={loading || !validateForm()}>
							{loading ? "Filing Dispute..." : "Submit Dispute"}
						</Button>
					)}

					<Button onClick={onClose} variant="outline" disabled={loading}>
						Cancel
					</Button>
				</div>
			</div>
		</Modal>
	);
};

export default DisputeFilingForm;
