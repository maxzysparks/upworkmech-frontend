import React, { useState, useEffect } from "react";
import { useVerification } from "../../hooks/useVerification";
import {
	Shield,
	FileText,
	CreditCard,
	Phone,
	Award,
	TrendingUp,
	CheckCircle,
	AlertCircle,
	Star,
	RefreshCw,
} from "lucide-react";
import DocumentVerification from "./DocumentVerification";
import BackgroundCheck from "./BackgroundCheck";
import BankAccountVerification from "./BankAccountVerification";
import PhoneVerification from "./PhoneVerification";
import BadgeSystemComponent from "./BadgeSystem";
import TrustScore from "./TrustScore";
import "./VerificationDashboard.css";

const VerificationDashboard: React.FC = () => {
	const { trustScore, process, loading, error, refetchAll } = useVerification();

	const [activeTab, setActiveTab] = useState("overview");

	const summary = process.summary;
	const userTrustScore = trustScore.trustScore;

	// Update CSS custom properties when trust score changes
	useEffect(() => {
		if (userTrustScore) {
			const root = document.documentElement;
			root.style.setProperty(
				"--progress",
				`${userTrustScore.overall * 3.6}deg`
			);
			root.style.setProperty(
				"--identity-width",
				`${(userTrustScore.components.identity / 25) * 100}%`
			);
			root.style.setProperty(
				"--professional-width",
				`${(userTrustScore.components.professional / 25) * 100}%`
			);
			root.style.setProperty(
				"--financial-width",
				`${(userTrustScore.components.financial / 15) * 100}%`
			);
			root.style.setProperty(
				"--reputation-width",
				`${(userTrustScore.components.reputation / 20) * 100}%`
			);
			root.style.setProperty(
				"--activity-width",
				`${(userTrustScore.components.activity / 15) * 100}%`
			);
		}
	}, [userTrustScore]);

	const getStatusBadge = (status: string) => {
		const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
		switch (status) {
			case "APPROVED":
				return `${baseClasses} bg-green-100 text-green-800`;
			case "PENDING":
			case "IN_REVIEW":
				return `${baseClasses} bg-yellow-100 text-yellow-800`;
			case "REJECTED":
				return `${baseClasses} bg-red-100 text-red-800`;
			default:
				return `${baseClasses} bg-gray-100 text-gray-800`;
		}
	};

	const getTrustLevelColor = (level: string) => {
		switch (level) {
			case "ELITE":
				return "text-purple-600";
			case "TRUSTED":
				return "text-blue-600";
			case "VERIFIED":
				return "text-green-600";
			case "BASIC":
				return "text-yellow-600";
			default:
				return "text-gray-600";
		}
	};

	if (loading && !process.summary) {
		return (
			<div className="verification-dashboard">
				<div className="flex items-center justify-center min-h-[400px]">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
					<span className="ml-2 text-gray-600">
						Loading verification data...
					</span>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="verification-dashboard">
				<div className="bg-red-50 border border-red-200 rounded-lg p-4">
					<div className="flex items-center">
						<AlertCircle className="h-5 w-5 text-red-500 mr-2" />
						<span className="text-red-700">
							Error loading verification data: {error}
						</span>
					</div>
					<button
						onClick={refetchAll}
						className="mt-2 text-red-600 hover:text-red-800 underline">
						Try again
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="verification-dashboard">
			<div className="dashboard-header">
				<div className="header-content">
					<div className="header-left">
						<Shield className="w-8 h-8 text-purple-600" />
						<div>
							<h1 className="text-2xl font-bold text-gray-900">
								Identity & Trust Center
							</h1>
							<p className="text-gray-600">
								Manage your verification status and build trust with clients
							</p>
						</div>
					</div>
					<div className="header-right">
						<button
							onClick={refetchAll}
							className="refresh-btn"
							disabled={loading}>
							<RefreshCw
								className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
							/>
							Refresh
						</button>
					</div>
				</div>
			</div>

			{/* Trust Score Overview */}
			{userTrustScore && (
				<div className="trust-score-card">
					<div className="trust-score-header">
						<div className="trust-score-main">
							<div className="trust-score-circle">
								<div
									className="trust-score-progress"
									data-progress={userTrustScore.overall}>
									<span className="trust-score-value">
										{userTrustScore.overall}
									</span>
								</div>
							</div>
							<div className="trust-score-info">
								<h3 className="trust-score-title">Trust Score</h3>
								<p
									className={`trust-level ${getTrustLevelColor(
										userTrustScore.level
									)}`}>
									{userTrustScore.level}
								</p>
								<p className="trust-score-desc">
									Based on verification and activity
								</p>
							</div>
						</div>
						<div className="trust-score-components">
							<div className="component-item">
								<span className="component-label">Identity</span>
								<div className="component-bar">
									<div className="component-fill component-fill-identity"></div>
								</div>
								<span className="component-value">
									{userTrustScore.components.identity}/25
								</span>
							</div>
							<div className="component-item">
								<span className="component-label">Professional</span>
								<div className="component-bar">
									<div className="component-fill component-fill-professional"></div>
								</div>
								<span className="component-value">
									{userTrustScore.components.professional}/25
								</span>
							</div>
							<div className="component-item">
								<span className="component-label">Financial</span>
								<div className="component-bar">
									<div className="component-fill component-fill-financial"></div>
								</div>
								<span className="component-value">
									{userTrustScore.components.financial}/15
								</span>
							</div>
							<div className="component-item">
								<span className="component-label">Reputation</span>
								<div className="component-bar">
									<div className="component-fill component-fill-reputation"></div>
								</div>
								<span className="component-value">
									{userTrustScore.components.reputation}/20
								</span>
							</div>
							<div className="component-item">
								<span className="component-label">Activity</span>
								<div className="component-bar">
									<div className="component-fill component-fill-activity"></div>
								</div>
								<span className="component-value">
									{userTrustScore.components.activity}/15
								</span>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Quick Stats */}
			{summary && (
				<div className="verification-stats">
					<div className="stat-card">
						<div className="stat-icon bg-green-100">
							<CheckCircle className="w-6 h-6 text-green-600" />
						</div>
						<div className="stat-content">
							<div className="stat-value">{summary.completionPercentage}%</div>
							<div className="stat-label">Verification Complete</div>
						</div>
					</div>
					<div className="stat-card">
						<div className="stat-icon bg-blue-100">
							<FileText className="w-6 h-6 text-blue-600" />
						</div>
						<div className="stat-content">
							<div className="stat-value">
								{summary.verifiedDocuments.length}
							</div>
							<div className="stat-label">Documents Verified</div>
						</div>
					</div>
					<div className="stat-card">
						<div className="stat-icon bg-purple-100">
							<Award className="w-6 h-6 text-purple-600" />
						</div>
						<div className="stat-content">
							<div className="stat-value">{summary.badges.length}</div>
							<div className="stat-label">Badges Earned</div>
						</div>
					</div>
					<div className="stat-card">
						<div className="stat-icon bg-orange-100">
							<Star className="w-6 h-6 text-orange-600" />
						</div>
						<div className="stat-content">
							<div className="stat-value">{summary.verificationLevel}</div>
							<div className="stat-label">Trust Level</div>
						</div>
					</div>
				</div>
			)}

			{/* Navigation Tabs */}
			<div className="verification-tabs">
				<button
					className={`tab-button ${activeTab === "overview" ? "active" : ""}`}
					onClick={() => setActiveTab("overview")}>
					<TrendingUp className="w-4 h-4" />
					Overview
				</button>
				<button
					className={`tab-button ${
						activeTab === "trust-score" ? "active" : ""
					}`}
					onClick={() => setActiveTab("trust-score")}>
					<TrendingUp className="w-4 h-4" />
					Trust Score
				</button>
				<button
					className={`tab-button ${activeTab === "documents" ? "active" : ""}`}
					onClick={() => setActiveTab("documents")}>
					<FileText className="w-4 h-4" />
					Documents
				</button>
				<button
					className={`tab-button ${activeTab === "background" ? "active" : ""}`}
					onClick={() => setActiveTab("background")}>
					<Shield className="w-4 h-4" />
					Background
				</button>
				<button
					className={`tab-button ${activeTab === "financial" ? "active" : ""}`}
					onClick={() => setActiveTab("financial")}>
					<CreditCard className="w-4 h-4" />
					Financial
				</button>
				<button
					className={`tab-button ${activeTab === "contact" ? "active" : ""}`}
					onClick={() => setActiveTab("contact")}>
					<Phone className="w-4 h-4" />
					Contact
				</button>
				<button
					className={`tab-button ${activeTab === "badges" ? "active" : ""}`}
					onClick={() => setActiveTab("badges")}>
					<Award className="w-4 h-4" />
					Badges
				</button>
			</div>

			{/* Tab Content */}
			<div className="tab-content">
				{activeTab === "overview" && (
					<div className="overview-content">
						{summary?.nextRecommendedStep && (
							<div className="recommendation-card">
								<div className="recommendation-header">
									<TrendingUp className="w-5 h-5 text-blue-600" />
									<h3>Next Recommended Step</h3>
								</div>
								<p className="recommendation-title">
									{summary.nextRecommendedStep.title}
								</p>
								<p className="recommendation-desc">
									Complete this step to improve your trust score and
									verification level.
								</p>
								<button
									className="recommendation-btn"
									onClick={() => {
										// Navigate to the recommended verification step
										const stepType = summary.nextRecommendedStep?.type;
										switch (stepType) {
											case "DOCUMENT_UPLOAD":
												setActiveTab("documents");
												break;
											case "BACKGROUND_CHECK":
												setActiveTab("background");
												break;
											case "BANK_VERIFICATION":
												setActiveTab("financial");
												break;
											case "PHONE_VERIFICATION":
												setActiveTab("contact");
												break;
											case "SKILL_TEST":
												setActiveTab("badges");
												break;
											default:
												// If no specific type, go to trust score for overview
												setActiveTab("trust-score");
										}
									}}>
									Get Started
								</button>
							</div>
						)}

						<div className="verification-sections">
							<div className="section-card">
								<div className="section-header">
									<FileText className="w-5 h-5 text-blue-600" />
									<h3>Identity Documents</h3>
									{summary?.verifiedDocuments.length &&
									summary.verifiedDocuments.length > 0 ? (
										<CheckCircle className="w-5 h-5 text-green-500" />
									) : (
										<AlertCircle className="w-5 h-5 text-gray-400" />
									)}
								</div>
								<p className="section-desc">
									{summary?.verifiedDocuments.length || 0} document(s) verified
								</p>
								<div className="section-items">
									{summary?.verifiedDocuments.map((doc) => (
										<div key={doc.id} className="verification-item">
											<span className="item-name">
												{doc.documentType.replace("_", " ")}
											</span>
											<span className={getStatusBadge(doc.verificationStatus)}>
												{doc.verificationStatus}
											</span>
										</div>
									))}
								</div>
							</div>

							<div className="section-card">
								<div className="section-header">
									<Shield className="w-5 h-5 text-purple-600" />
									<h3>Background Checks</h3>
									{summary?.completedBackgroundChecks.length &&
									summary.completedBackgroundChecks.length > 0 ? (
										<CheckCircle className="w-5 h-5 text-green-500" />
									) : (
										<AlertCircle className="w-5 h-5 text-gray-400" />
									)}
								</div>
								<p className="section-desc">
									{summary?.completedBackgroundChecks.length || 0} check(s)
									completed
								</p>
								<div className="section-items">
									{summary?.completedBackgroundChecks.map((check) => (
										<div key={check.id} className="verification-item">
											<span className="item-name">
												{check.checkType.replace("_", " ")}
											</span>
											<span className={getStatusBadge(check.status)}>
												{check.status}
											</span>
										</div>
									))}
								</div>
							</div>

							<div className="section-card">
								<div className="section-header">
									<CreditCard className="w-5 h-5 text-green-600" />
									<h3>Financial Verification</h3>
									{summary?.bankAccountVerified ? (
										<CheckCircle className="w-5 h-5 text-green-500" />
									) : (
										<AlertCircle className="w-5 h-5 text-gray-400" />
									)}
								</div>
								<p className="section-desc">
									Bank account{" "}
									{summary?.bankAccountVerified ? "verified" : "not verified"}
								</p>
							</div>

							<div className="section-card">
								<div className="section-header">
									<Phone className="w-5 h-5 text-orange-600" />
									<h3>Contact Verification</h3>
									{summary?.phoneVerified ? (
										<CheckCircle className="w-5 h-5 text-green-500" />
									) : (
										<AlertCircle className="w-5 h-5 text-gray-400" />
									)}
								</div>
								<p className="section-desc">
									Phone number{" "}
									{summary?.phoneVerified ? "verified" : "not verified"}
								</p>
							</div>
						</div>
					</div>
				)}

				{activeTab === "trust-score" && <TrustScore />}

				{activeTab === "documents" && <DocumentVerification />}

				{activeTab === "background" && <BackgroundCheck />}

				{activeTab === "financial" && <BankAccountVerification />}

				{activeTab === "contact" && <PhoneVerification />}

				{activeTab === "badges" && <BadgeSystemComponent />}
			</div>
		</div>
	);
};

export default VerificationDashboard;
