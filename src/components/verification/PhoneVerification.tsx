import React, { useState, useEffect } from "react";
import { useVerification } from "../../hooks/useVerification";
import {
	Phone,
	CheckCircle,
	AlertCircle,
	Clock,
	MessageSquare,
	Shield,
	RefreshCw,
} from "lucide-react";
import { PhoneVerification } from "../../types/verification";
import "./PhoneVerification.css";

interface PhoneVerificationProps {
	onPhoneVerified?: (phone: PhoneVerification) => void;
}

const PhoneVerificationComponent: React.FC<PhoneVerificationProps> = ({
	onPhoneVerified,
}) => {
	const { phoneVerification, updatePhoneNumber, verifyPhoneNumber, loading } =
		useVerification();
	const [phoneNumber, setPhoneNumber] = useState("");
	const [verificationCode, setVerificationCode] = useState("");
	const [isEditing, setIsEditing] = useState(false);
	const [resendCooldown, setResendCooldown] = useState(0);
	const [verificationStep, setVerificationStep] = useState<"input" | "verify">(
		"input"
	);

	const currentPhone = phoneVerification.verification?.phoneNumber;

	// Cooldown timer for resend
	useEffect(() => {
		if (resendCooldown > 0) {
			const timer = setTimeout(
				() => setResendCooldown(resendCooldown - 1),
				1000
			);
			return () => clearTimeout(timer);
		}
	}, [resendCooldown]);

	// Initialize phone number if exists
	useEffect(() => {
		if (currentPhone && !isEditing) {
			setPhoneNumber(currentPhone);
			if (phoneVerification.verification?.status === "PENDING") {
				setVerificationStep("verify");
			}
		}
	}, [currentPhone, phoneVerification.verification?.status, isEditing]);

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "VERIFIED":
				return <CheckCircle className="w-5 h-5 text-green-500" />;
			case "PENDING":
				return <Clock className="w-5 h-5 text-yellow-500" />;
			case "FAILED":
				return <AlertCircle className="w-5 h-5 text-red-500" />;
			default:
				return <Phone className="w-5 h-5 text-gray-400" />;
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "VERIFIED":
				return "text-green-600 bg-green-50 border-green-200";
			case "PENDING":
				return "text-yellow-600 bg-yellow-50 border-yellow-200";
			case "FAILED":
				return "text-red-600 bg-red-50 border-red-200";
			default:
				return "text-gray-600 bg-gray-50 border-gray-200";
		}
	};

	const formatPhoneNumber = (phone: string) => {
		// Format Nigerian phone numbers
		const cleaned = phone.replace(/\D/g, "");
		if (cleaned.length === 11 && cleaned.startsWith("0")) {
			return `+234 ${cleaned.slice(1, 4)} ${cleaned.slice(
				4,
				7
			)} ${cleaned.slice(7)}`;
		} else if (cleaned.length === 13 && cleaned.startsWith("234")) {
			return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(
				6,
				9
			)} ${cleaned.slice(9)}`;
		}
		return phone;
	};

	const validatePhoneNumber = (phone: string) => {
		const cleaned = phone.replace(/\D/g, "");
		// Nigerian phone numbers: 11 digits starting with 0, or 13 digits starting with 234
		return (
			(cleaned.length === 11 && cleaned.startsWith("0")) ||
			(cleaned.length === 13 && cleaned.startsWith("234"))
		);
	};

	const handlePhoneSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!validatePhoneNumber(phoneNumber)) {
			alert("Please enter a valid Nigerian phone number");
			return;
		}

		try {
			const result = await updatePhoneNumber(phoneNumber);
			if (result) {
				setVerificationStep("verify");
				setIsEditing(false);
				setResendCooldown(60); // 60 second cooldown for resend
			}
		} catch (error) {
			console.error("Failed to update phone number:", error);
		}
	};

	const handleVerificationSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (verificationCode.length !== 6) {
			alert("Please enter the 6-digit verification code");
			return;
		}

		try {
			const result = await verifyPhoneNumber(
				phoneVerification.verification?.id || "",
				verificationCode
			);
			if (result) {
				setVerificationCode("");
				setVerificationStep("input");

				if (onPhoneVerified) {
					onPhoneVerified(result);
				}
			}
		} catch (error) {
			console.error("Failed to verify phone number:", error);
		}
	};

	const handleResendCode = async () => {
		if (resendCooldown > 0) return;

		try {
			const result = await updatePhoneNumber(phoneNumber);
			if (result) {
				setResendCooldown(60);
			}
		} catch (error) {
			console.error("Failed to resend verification code:", error);
		}
	};

	const handleEditPhone = () => {
		setIsEditing(true);
		setVerificationStep("input");
		setVerificationCode("");
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	return (
		<div className="phone-verification">
			<div className="phone-verification-header">
				<h2 className="text-2xl font-bold text-gray-900">
					Phone Number Verification
				</h2>
				<p className="text-gray-600 mt-2">
					Verify your phone number to enable SMS notifications and enhance
					account security.
				</p>
			</div>

			{/* Current Status */}
			{currentPhone && !isEditing && (
				<div
					className={`current-phone-status ${getStatusColor(
						phoneVerification.verification?.status || "PENDING"
					)}`}>
					<div className="status-header">
						<div className="status-info">
							<div className="phone-display">
								<Phone className="w-5 h-5" />
								<span className="phone-number">
									{formatPhoneNumber(currentPhone)}
								</span>
							</div>
							<span
								className={`status-badge ${getStatusColor(
									phoneVerification.verification?.status || "PENDING"
								)}`}>
								{getStatusIcon(
									phoneVerification.verification?.status || "PENDING"
								)}
								{phoneVerification.verification?.status || "PENDING"}
							</span>
						</div>

						{phoneVerification.verification?.status === "VERIFIED" ? (
							<button onClick={handleEditPhone} className="edit-phone-btn">
								Change Number
							</button>
						) : (
							<button
								onClick={() => setVerificationStep("verify")}
								className="verify-phone-btn">
								Complete Verification
							</button>
						)}
					</div>

					{phoneVerification.verification?.verifiedAt && (
						<div className="verification-metadata">
							<span className="verified-date">
								Verified:{" "}
								{formatDate(phoneVerification.verification.verifiedAt)}
							</span>
							<span className="verification-method">
								Method:{" "}
								{phoneVerification.verification?.verificationMethod || "SMS"}
							</span>
						</div>
					)}

					{phoneVerification.verification?.lastAttemptAt &&
						phoneVerification.verification?.status !== "VERIFIED" && (
							<div className="last-attempt">
								<span className="attempt-date">
									Last attempt:{" "}
									{formatDate(phoneVerification.verification.lastAttemptAt)}
								</span>
								<span className="attempts-remaining">
									Attempts remaining:{" "}
									{3 - (phoneVerification.verification?.attemptCount || 0)}
								</span>
							</div>
						)}
				</div>
			)}

			{/* Phone Input Form */}
			{(verificationStep === "input" || !currentPhone || isEditing) && (
				<div className="phone-input-section">
					<h3 className="section-title">
						{currentPhone && !isEditing ? "Phone Number" : "Enter Phone Number"}
					</h3>
					<form onSubmit={handlePhoneSubmit} className="phone-form">
						<div className="phone-input-group">
							<div className="country-code">
								<span className="flag">🇳🇬</span>
								<span className="code">+234</span>
							</div>
							<input
								type="tel"
								value={phoneNumber}
								onChange={(e) => setPhoneNumber(e.target.value)}
								placeholder="080 1234 5678"
								className="phone-input"
								maxLength={15}
								required
							/>
						</div>

						<div className="phone-form-actions">
							<button
								type="submit"
								disabled={loading || !validatePhoneNumber(phoneNumber)}
								className="send-code-btn">
								{loading ? (
									<>
										<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
										Sending Code...
									</>
								) : (
									<>
										<MessageSquare className="w-4 h-4 mr-2" />
										Send Verification Code
									</>
								)}
							</button>

							{isEditing && (
								<button
									type="button"
									onClick={() => {
										setIsEditing(false);
										setPhoneNumber(currentPhone || "");
									}}
									className="cancel-edit-btn">
									Cancel
								</button>
							)}
						</div>
					</form>
				</div>
			)}

			{/* Verification Code Form */}
			{verificationStep === "verify" && currentPhone && (
				<div className="verification-code-section">
					<h3 className="section-title">Enter Verification Code</h3>
					<p className="verification-instructions">
						We've sent a 6-digit verification code to{" "}
						<strong>{formatPhoneNumber(currentPhone)}</strong>. Enter the code
						below to verify your phone number.
					</p>

					<form
						onSubmit={handleVerificationSubmit}
						className="verification-form">
						<div className="code-input-group">
							<input
								type="text"
								value={verificationCode}
								onChange={(e) =>
									setVerificationCode(
										e.target.value.replace(/\D/g, "").slice(0, 6)
									)
								}
								placeholder="123456"
								className="verification-input"
								maxLength={6}
								pattern="[0-9]{6}"
								required
							/>
							<div className="code-input-hint">Enter 6-digit code</div>
						</div>

						<div className="verification-form-actions">
							<button
								type="submit"
								disabled={loading || verificationCode.length !== 6}
								className="verify-code-btn">
								{loading ? (
									<>
										<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
										Verifying...
									</>
								) : (
									<>
										<Shield className="w-4 h-4 mr-2" />
										Verify Code
									</>
								)}
							</button>

							<button
								type="button"
								onClick={handleResendCode}
								disabled={resendCooldown > 0 || loading}
								className="resend-code-btn">
								{resendCooldown > 0 ? (
									`Resend in ${resendCooldown}s`
								) : (
									<>
										<RefreshCw className="w-4 h-4 mr-2" />
										Resend Code
									</>
								)}
							</button>
						</div>
					</form>

					<div className="verification-help">
						<h4 className="help-title">Didn't receive the code?</h4>
						<ul className="help-list">
							<li>Check your SMS messages</li>
							<li>Ensure you have network coverage</li>
							<li>Wait a few minutes for delivery</li>
							<li>Try resending the code</li>
							<li>Contact support if issues persist</li>
						</ul>
					</div>
				</div>
			)}

			{/* Information Section */}
			<div className="phone-verification-info">
				<h3 className="info-title">Phone Verification Benefits</h3>
				<div className="info-grid">
					<div className="info-card">
						<h4 className="info-card-title">Enhanced Security</h4>
						<ul className="info-list">
							<li>Two-factor authentication for login</li>
							<li>SMS alerts for suspicious activity</li>
							<li>Account recovery via phone number</li>
							<li>Secure transaction notifications</li>
						</ul>
					</div>
					<div className="info-card">
						<h4 className="info-card-title">Platform Benefits</h4>
						<ul className="info-list">
							<li>Increased trust score</li>
							<li>Access to premium features</li>
							<li>Priority customer support</li>
							<li>Faster payment processing</li>
						</ul>
					</div>
					<div className="info-card">
						<h4 className="info-card-title">Communication</h4>
						<ul className="info-list">
							<li>Job opportunity notifications</li>
							<li>Payment status updates</li>
							<li>Important platform announcements</li>
							<li>Emergency account notifications</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	);
};

export default PhoneVerificationComponent;
