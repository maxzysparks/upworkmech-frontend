import React, { useState, useEffect, useRef } from "react";
import { useVerification } from "../../hooks/useVerification";
import {
	Shield,
	TrendingUp,
	Target,
	Info,
	ChevronDown,
	ChevronRight,
	Lightbulb,
	ArrowRight,
} from "lucide-react";
import "./TrustScore.css";

// Progress bar component to handle dynamic width without inline styles
const ProgressBar: React.FC<{ percentage: number; componentKey: string }> = ({
	percentage,
	componentKey,
}) => {
	const fillRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (fillRef.current) {
			fillRef.current.style.width = `${percentage}%`;
		}
	}, [percentage]);

	return (
		<div className={`component-bar ${componentKey}`}>
			<div ref={fillRef} className="component-fill"></div>
		</div>
	);
};

const TrustScore: React.FC = () => {
	const { trustScore, loading } = useVerification();
	const [expandedComponent, setExpandedComponent] = useState<string | null>(
		null
	);
	const [showImprovementTips, setShowImprovementTips] = useState(false);

	const userTrustScore = trustScore.trustScore;

	if (loading || !userTrustScore) {
		return (
			<div className="trust-score-loading">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
				<span className="loading-text">Loading trust score...</span>
			</div>
		);
	}

	const components = [
		{
			key: "identity",
			label: "Identity Verification",
			value: userTrustScore.components.identity,
			maxValue: 25,
			color: "#10b981",
			description:
				"Document verification, government ID, and personal information",
			improvementTips: [
				"Upload a high-quality government-issued ID",
				"Complete address verification",
				"Add additional identity documents",
				"Verify your social security number",
			],
		},
		{
			key: "professional",
			label: "Professional Credentials",
			value: userTrustScore.components.professional,
			maxValue: 25,
			color: "#8b5cf6",
			description: "Skills, certifications, and professional background",
			improvementTips: [
				"Complete skill assessments",
				"Upload professional certifications",
				"Add work portfolio samples",
				"Get industry endorsements",
			],
		},
		{
			key: "financial",
			label: "Financial Verification",
			value: userTrustScore.components.financial,
			maxValue: 15,
			color: "#3b82f6",
			description: "Bank account and payment method verification",
			improvementTips: [
				"Verify your primary bank account",
				"Add multiple payment methods",
				"Complete tax information",
				"Maintain good payment history",
			],
		},
		{
			key: "reputation",
			label: "Reputation & Reviews",
			value: userTrustScore.components.reputation,
			maxValue: 20,
			color: "#f59e0b",
			description: "Client feedback, ratings, and work history",
			improvementTips: [
				"Complete more projects successfully",
				"Maintain high client satisfaction",
				"Respond quickly to messages",
				"Deliver work on time",
			],
		},
		{
			key: "activity",
			label: "Platform Activity",
			value: userTrustScore.components.activity,
			maxValue: 15,
			color: "#ef4444",
			description: "Regular activity and engagement on the platform",
			improvementTips: [
				"Log in regularly",
				"Keep your profile updated",
				"Apply to relevant jobs",
				"Participate in community discussions",
			],
		},
	];

	const toggleComponent = (key: string) => {
		setExpandedComponent(expandedComponent === key ? null : key);
	};

	const getTrustLevelInfo = (level: string) => {
		switch (level) {
			case "ELITE":
				return {
					color: "#8b5cf6",
					description: "Top-tier verification with exceptional trust",
					benefits: [
						"Priority in job searches",
						"Premium badge display",
						"Enhanced client trust",
					],
				};
			case "TRUSTED":
				return {
					color: "#3b82f6",
					description: "High verification level with strong trust",
					benefits: [
						"Increased job visibility",
						"Trust badge",
						"Verified professional status",
					],
				};
			case "VERIFIED":
				return {
					color: "#10b981",
					description: "Good verification level with solid trust",
					benefits: [
						"Basic verification badge",
						"Standard job access",
						"Client confidence",
					],
				};
			case "BASIC":
				return {
					color: "#f59e0b",
					description: "Initial verification level",
					benefits: [
						"Basic platform access",
						"Limited job visibility",
						"Entry-level trust",
					],
				};
			default:
				return {
					color: "#6b7280",
					description: "No verification completed",
					benefits: ["Limited platform access"],
				};
		}
	};

	const levelInfo = getTrustLevelInfo(userTrustScore.level);

	return (
		<div className="trust-score-component">
			<div className="trust-score-header">
				<div className="trust-score-main">
					<div className="trust-score-circle">
						<svg className="trust-score-svg" viewBox="0 0 120 120">
							<circle
								cx="60"
								cy="60"
								r="54"
								fill="none"
								stroke="#e5e7eb"
								strokeWidth="6"
							/>
							<circle
								cx="60"
								cy="60"
								r="54"
								fill="none"
								stroke={levelInfo.color}
								strokeWidth="6"
								strokeLinecap="round"
								strokeDasharray={`${
									(userTrustScore.overall / 100) * 339.292
								} 339.292`}
								transform="rotate(-90 60 60)"
								className="progress-circle"
							/>
							<text
								x="60"
								y="60"
								textAnchor="middle"
								dy="0.3em"
								className="trust-score-text">
								{userTrustScore.overall}
							</text>
						</svg>
					</div>
					<div className="trust-score-info">
						<h2 className="trust-score-title">Trust Score</h2>
						<div
							className={`trust-level ${(
								userTrustScore?.level || "basic"
							).toLowerCase()}`}>
							<Shield className="w-5 h-5" />
							<span>{userTrustScore?.level || "BASIC"}</span>
						</div>
						<p className="trust-description">{levelInfo.description}</p>
						<div className="trust-benefits">
							<h4 className="benefits-title">Benefits:</h4>
							<ul className="benefits-list">
								{levelInfo.benefits.map((benefit, index) => (
									<li key={index}>{benefit}</li>
								))}
							</ul>
						</div>
					</div>
				</div>

				<div className="trust-actions">
					<button
						onClick={() => setShowImprovementTips(!showImprovementTips)}
						className="improvement-btn">
						<Lightbulb className="w-4 h-4" />
						{showImprovementTips ? "Hide Tips" : "Improvement Tips"}
					</button>
				</div>
			</div>

			{/* Trust Score Components */}
			<div className="trust-components">
				<h3 className="components-title">
					<TrendingUp className="w-5 h-5" />
					Trust Score Breakdown
				</h3>

				<div className="components-list">
					{components.map((component) => {
						const percentage = (component.value / component.maxValue) * 100;
						const isExpanded = expandedComponent === component.key;

						return (
							<div key={component.key} className="component-item">
								<div
									className="component-header"
									onClick={() => toggleComponent(component.key)}>
									<div className="component-info">
										<div className="component-label">
											<span className="component-name">{component.label}</span>
											<div className="component-score">
												<span className="score-value">{component.value}</span>
												<span className="score-max">/{component.maxValue}</span>
											</div>
										</div>
										<ProgressBar
											percentage={percentage}
											componentKey={component.key}
										/>
									</div>
									<button className="expand-btn">
										{isExpanded ? (
											<ChevronDown className="w-4 h-4" />
										) : (
											<ChevronRight className="w-4 h-4" />
										)}
									</button>
								</div>

								{isExpanded && (
									<div className="component-details">
										<p className="component-description">
											{component.description}
										</p>
										{showImprovementTips && (
											<div className="improvement-tips">
												<h5 className="tips-title">
													<Target className="w-4 h-4" />
													Ways to Improve:
												</h5>
												<ul className="tips-list">
													{component.improvementTips.map((tip, index) => (
														<li key={index} className="tip-item">
															<ArrowRight className="w-3 h-3" />
															{tip}
														</li>
													))}
												</ul>
											</div>
										)}
									</div>
								)}
							</div>
						);
					})}
				</div>
			</div>

			{/* Trust Score Information */}
			<div className="trust-info-panel">
				<div className="info-header">
					<Info className="w-5 h-5" />
					<h3>How Trust Score Works</h3>
				</div>
				<div className="info-grid">
					<div className="info-item">
						<h4>Real-time Updates</h4>
						<p>
							Your trust score updates automatically as you complete
							verifications and build your reputation.
						</p>
					</div>
					<div className="info-item">
						<h4>Client Visibility</h4>
						<p>
							Clients can see your trust level to make informed decisions about
							hiring.
						</p>
					</div>
					<div className="info-item">
						<h4>Continuous Improvement</h4>
						<p>
							Keep improving your score through quality work, timely delivery,
							and positive feedback.
						</p>
					</div>
					<div className="info-item">
						<h4>Verification Required</h4>
						<p>
							Higher trust levels require completion of identity, professional,
							and financial verifications.
						</p>
					</div>
				</div>
			</div>
		</div>
	);
};

export default TrustScore;
