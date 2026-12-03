import React, { useState } from "react";
import { useVerification } from "../../hooks/useVerification";
import {
	Shield,
	CheckCircle,
	AlertCircle,
	Clock,
	FileText,
	User,
	GraduationCap,
	Building,
	Star,
	AlertTriangle,
	Eye,
	Download,
} from "lucide-react";
import {
	BackgroundCheckType,
	BackgroundCheck as BackgroundCheckData,
} from "../../types/verification";
import "./BackgroundCheck.css";

interface BackgroundCheckProps {
	onCheckInitiated?: (checkType: BackgroundCheckType) => void;
}

const BackgroundCheck: React.FC<BackgroundCheckProps> = ({
	onCheckInitiated,
}) => {
	const { backgroundChecks, initiateBackgroundCheck, loading } =
		useVerification();
	const [activeCheck, setActiveCheck] = useState<BackgroundCheckType | null>(
		null
	);

	const checkTypes: {
		type: BackgroundCheckType;
		label: string;
		description: string;
		icon: React.ReactNode;
		cost: string;
		duration: string;
		required: boolean;
	}[] = [
		{
			type: "CRIMINAL_RECORD",
			label: "Criminal Background Check",
			description: "Comprehensive criminal history verification",
			icon: <Shield className="w-6 h-6" />,
			cost: "₦2,500",
			duration: "2-3 business days",
			required: true,
		},
		{
			type: "PROFESSIONAL_HISTORY",
			label: "Professional History",
			description: "Verification of work experience and skills",
			icon: <Building className="w-6 h-6" />,
			cost: "₦1,500",
			duration: "3-5 business days",
			required: false,
		},
		{
			type: "EMPLOYMENT_VERIFICATION",
			label: "Employment Verification",
			description: "Verification of previous employment records",
			icon: <User className="w-6 h-6" />,
			cost: "₦1,000",
			duration: "1-2 business days",
			required: false,
		},
		{
			type: "EDUCATION_VERIFICATION",
			label: "Education Verification",
			description: "Academic credentials and certification verification",
			icon: <GraduationCap className="w-6 h-6" />,
			cost: "₦1,200",
			duration: "3-7 business days",
			required: false,
		},
		{
			type: "REFERENCE_CHECK",
			label: "Professional References",
			description: "Verification through professional references",
			icon: <Star className="w-6 h-6" />,
			cost: "Free",
			duration: "1-3 business days",
			required: false,
		},
		{
			type: "CREDIT_CHECK",
			label: "Credit History Check",
			description: "Financial responsibility and credit worthiness",
			icon: <FileText className="w-6 h-6" />,
			cost: "₦800",
			duration: "1 business day",
			required: false,
		},
	];

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "APPROVED":
			case "VERIFIED":
				return <CheckCircle className="w-5 h-5 text-green-500" />;
			case "PENDING":
			case "IN_PROGRESS":
				return <Clock className="w-5 h-5 text-yellow-500" />;
			case "FAILED":
			case "REJECTED":
				return <AlertCircle className="w-5 h-5 text-red-500" />;
			case "FLAGGED":
				return <AlertTriangle className="w-5 h-5 text-orange-500" />;
			default:
				return <Shield className="w-5 h-5 text-gray-400" />;
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "APPROVED":
			case "VERIFIED":
				return "text-green-600 bg-green-50 border-green-200";
			case "PENDING":
			case "IN_PROGRESS":
				return "text-yellow-600 bg-yellow-50 border-yellow-200";
			case "FAILED":
			case "REJECTED":
				return "text-red-600 bg-red-50 border-red-200";
			case "FLAGGED":
				return "text-orange-600 bg-orange-50 border-orange-200";
			default:
				return "text-gray-600 bg-gray-50 border-gray-200";
		}
	};

	const handleInitiateCheck = async (checkType: BackgroundCheckType) => {
		if (
			window.confirm(
				`Initiate ${
					checkTypes.find((ct) => ct.type === checkType)?.label
				}? This may incur charges.`
			)
		) {
			setActiveCheck(checkType);
			try {
				const result = await initiateBackgroundCheck(checkType);
				if (result && onCheckInitiated) {
					onCheckInitiated(checkType);
				}
			} catch (error) {
				console.error("Background check initiation failed:", error);
			} finally {
				setActiveCheck(null);
			}
		}
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const renderCheckDetails = (check: BackgroundCheckData) => {
		return (
			<div className="check-details">
				<div className="check-header">
					<div className="check-info">
						<h4 className="check-title">{check.checkType.replace("_", " ")}</h4>
						<span className={`status-badge ${getStatusColor(check.status)}`}>
							{check.status}
						</span>
					</div>
					<div className="check-actions">
						{check.reportUrl && (
							<>
								<button
									onClick={() => window.open(check.reportUrl, "_blank")}
									className="action-btn view-btn"
									title="View report">
									<Eye className="w-4 h-4" />
								</button>
								<button
									onClick={() =>
										window.open(check.reportUrl + "?download=true", "_blank")
									}
									className="action-btn download-btn"
									title="Download report">
									<Download className="w-4 h-4" />
								</button>
							</>
						)}
					</div>
				</div>

				<div className="check-metadata">
					<span className="check-date">
						Completed: {formatDate(check.completedAt || check.initiatedAt)}
					</span>
					{check.provider && (
						<span className="check-provider">Provider: {check.provider}</span>
					)}
				</div>

				{check.findings && check.findings.length > 0 && (
					<div className="check-findings">
						<h5 className="findings-title">Key Findings:</h5>
						<ul className="findings-list">
							{check.findings.map((finding: any, index: number) => (
								<li
									key={index}
									className={`finding-item ${finding.severity.toLowerCase()}`}>
									<span className="finding-type">{finding.type}:</span>
									<span className="finding-description">
										{finding.description}
									</span>
									{finding.severity !== "LOW" && (
										<span
											className={`severity-badge ${finding.severity.toLowerCase()}`}>
											{finding.severity}
										</span>
									)}
								</li>
							))}
						</ul>
					</div>
				)}

				{check.verificationScore && (
					<div className="verification-score">
						<span className="score-label">Verification Score:</span>
						<div className="score-bar">
							<div
								className="score-fill"
								data-score={check.verificationScore}></div>
						</div>
						<span className="score-value">{check.verificationScore}%</span>
					</div>
				)}

				{check.notes && (
					<div className="check-notes">
						<h5 className="notes-title">Additional Notes:</h5>
						<p className="notes-content">{check.notes}</p>
					</div>
				)}
			</div>
		);
	};

	// Filter completed checks
	const completedChecks =
		backgroundChecks.checks?.filter(
			(check) =>
				check.status === "APPROVED" ||
				check.status === "VERIFIED" ||
				check.status === "FAILED" ||
				check.status === "FLAGGED" ||
				check.status === "REJECTED"
		) || [];

	// Filter pending checks
	const pendingChecks =
		backgroundChecks.checks?.filter(
			(check) =>
				check.status === "PENDING" ||
				check.status === "IN_PROGRESS" ||
				check.status === "IN_REVIEW"
		) || [];

	return (
		<div className="background-check">
			<div className="background-check-header">
				<h2 className="text-2xl font-bold text-gray-900">
					Background Verification
				</h2>
				<p className="text-gray-600 mt-2">
					Complete background checks to build trust and credibility on the
					platform.
				</p>
			</div>

			{/* Available Checks */}
			<div className="available-checks-section">
				<h3 className="section-title">Available Background Checks</h3>
				<div className="checks-grid">
					{checkTypes.map((checkType) => {
						const existingCheck = backgroundChecks.checks?.find(
							(check) => check.checkType === checkType.type
						);
						const isInitiating = loading && activeCheck === checkType.type;

						return (
							<div
								key={checkType.type}
								className={`check-card ${
									existingCheck ? getStatusColor(existingCheck.status) : ""
								}`}>
								<div className="check-card-header">
									<div className="check-icon">
										{existingCheck
											? getStatusIcon(existingCheck.status)
											: checkType.icon}
									</div>
									<div className="check-meta">
										<h4 className="check-name">{checkType.label}</h4>
										{checkType.required && (
											<span className="required-badge">Required</span>
										)}
									</div>
								</div>

								<p className="check-description">{checkType.description}</p>

								<div className="check-pricing">
									<div className="price-info">
										<span className="price">{checkType.cost}</span>
										<span className="duration">{checkType.duration}</span>
									</div>
								</div>

								{existingCheck ? (
									<div className="existing-check">
										<span
											className={`status-badge ${getStatusColor(
												existingCheck.status
											)}`}>
											{existingCheck.status}
										</span>
										<span className="check-date">
											{formatDate(
												existingCheck.completedAt || existingCheck.initiatedAt
											)}
										</span>
									</div>
								) : (
									<button
										onClick={() => handleInitiateCheck(checkType.type)}
										disabled={isInitiating}
										className="initiate-btn">
										{isInitiating ? (
											<>
												<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
												Initiating...
											</>
										) : (
											<>
												<Shield className="w-4 h-4 mr-2" />
												Start Check
											</>
										)}
									</button>
								)}
							</div>
						);
					})}
				</div>
			</div>

			{/* Pending Checks */}
			{pendingChecks.length > 0 && (
				<div className="pending-checks-section">
					<h3 className="section-title">
						<Clock className="w-5 h-5 mr-2" />
						Pending Checks ({pendingChecks.length})
					</h3>
					<div className="pending-checks-list">
						{pendingChecks.map((check) => (
							<div key={check.id} className="pending-check-item">
								<div className="pending-check-header">
									<div className="flex items-center gap-3">
										<Clock className="w-5 h-5 text-yellow-500" />
										<div>
											<h4 className="font-medium">
												{check.checkType.replace("_", " ")}
											</h4>
											<p className="text-sm text-gray-600">
												Initiated: {formatDate(check.initiatedAt)}
											</p>
										</div>
									</div>
									<span
										className={`status-badge ${getStatusColor(check.status)}`}>
										{check.status}
									</span>
								</div>
								{check.expectedCompletionDate && (
									<p className="expected-completion">
										Expected completion:{" "}
										{formatDate(check.expectedCompletionDate)}
									</p>
								)}
							</div>
						))}
					</div>
				</div>
			)}

			{/* Completed Checks */}
			{completedChecks.length > 0 && (
				<div className="completed-checks-section">
					<h3 className="section-title">
						<CheckCircle className="w-5 h-5 mr-2" />
						Completed Checks ({completedChecks.length})
					</h3>
					<div className="completed-checks-list">
						{completedChecks.map((check) => (
							<div key={check.id} className="completed-check-item">
								{renderCheckDetails(check)}
							</div>
						))}
					</div>
				</div>
			)}

			{/* Information Section */}
			<div className="background-check-info">
				<h3 className="info-title">Background Check Information</h3>
				<div className="info-grid">
					<div className="info-card">
						<h4 className="info-card-title">Security & Privacy</h4>
						<ul className="info-list">
							<li>
								All checks are conducted by certified third-party providers
							</li>
							<li>Your personal information is encrypted and secure</li>
							<li>Results are only shared with relevant parties</li>
							<li>You can view and download all reports</li>
						</ul>
					</div>
					<div className="info-card">
						<h4 className="info-card-title">Process & Timeline</h4>
						<ul className="info-list">
							<li>Most checks complete within 1-7 business days</li>
							<li>You'll receive email notifications on status updates</li>
							<li>Some checks may require additional documentation</li>
							<li>Results are valid for 12 months</li>
						</ul>
					</div>
					<div className="info-card">
						<h4 className="info-card-title">Benefits</h4>
						<ul className="info-list">
							<li>Increase your profile trustworthiness</li>
							<li>Access to higher-value projects</li>
							<li>Build client confidence in your services</li>
							<li>Competitive advantage over unverified providers</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	);
};

export default BackgroundCheck;
