import React, { useState } from "react";
import { useVerification } from "../../hooks/useVerification";
import {
	Award,
	CheckCircle,
	Clock,
	Star,
	Trophy,
	Shield,
	Zap,
	Target,
	BookOpen,
	Wrench,
	Users,
	TrendingUp,
	Play,
	Download,
	Eye,
} from "lucide-react";
import { BadgeCategory, Badge } from "../../types/verification";
import "./BadgeSystem.css";

interface BadgeSystemProps {
	onBadgeEarned?: (badge: Badge) => void;
}

const BadgeSystemComponent: React.FC<BadgeSystemProps> = ({
	onBadgeEarned,
}) => {
	const { badges, loading } = useVerification();
	const [activeCategory, setActiveCategory] = useState<BadgeCategory | "ALL">(
		"ALL"
	);
	const [activeTest, setActiveTest] = useState<string | null>(null);

	const badgeCategories: {
		category: BadgeCategory;
		label: string;
		icon: React.ReactNode;
		color: string;
	}[] = [
		{
			category: "SKILL",
			label: "Skills",
			icon: <Wrench className="w-5 h-5" />,
			color: "#3b82f6",
		},
		{
			category: "ACHIEVEMENT",
			label: "Achievements",
			icon: <Trophy className="w-5 h-5" />,
			color: "#f59e0b",
		},
		{
			category: "IDENTITY",
			label: "Identity",
			icon: <Shield className="w-5 h-5" />,
			color: "#10b981",
		},
		{
			category: "PROFESSIONAL",
			label: "Professional",
			icon: <Star className="w-5 h-5" />,
			color: "#8b5cf6",
		},
		{
			category: "EDUCATION",
			label: "Education",
			icon: <BookOpen className="w-5 h-5" />,
			color: "#ef4444",
		},
		{
			category: "COMPLIANCE",
			label: "Compliance",
			icon: <TrendingUp className="w-5 h-5" />,
			color: "#06b6d4",
		},
	];

	const getBadgeIcon = (category: BadgeCategory) => {
		switch (category) {
			case "SKILL":
				return <Wrench className="w-8 h-8" />;
			case "ACHIEVEMENT":
				return <Trophy className="w-8 h-8" />;
			case "IDENTITY":
				return <Shield className="w-8 h-8" />;
			case "PROFESSIONAL":
				return <Star className="w-8 h-8" />;
			case "EDUCATION":
				return <BookOpen className="w-8 h-8" />;
			case "COMPLIANCE":
				return <TrendingUp className="w-8 h-8" />;
			default:
				return <Award className="w-8 h-8" />;
		}
	};

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "EARNED":
				return <CheckCircle className="w-5 h-5 text-green-500" />;
			case "IN_PROGRESS":
				return <Clock className="w-5 h-5 text-yellow-500" />;
			default:
				return <Award className="w-5 h-5 text-gray-400" />;
		}
	};

	const getDifficultyColor = (difficulty: string) => {
		switch (difficulty) {
			case "BEGINNER":
				return "bg-green-100 text-green-800";
			case "INTERMEDIATE":
				return "bg-yellow-100 text-yellow-800";
			case "ADVANCED":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const handleStartTest = async (testId: string) => {
		setActiveTest(testId);
		try {
			// Mock skill test start - in real implementation, this would start the test
			console.log("Starting skill test:", testId);
			// Simulate test window opening
			window.open(`/skill-test/${testId}`, "_blank");
		} catch (error) {
			console.error("Failed to start skill test:", error);
		} finally {
			setActiveTest(null);
		}
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const userBadges = badges.userBadges || [];
	const availableBadges = badges.availableBadges || [];
	// Mock skill tests data - in real implementation, this would come from the API
	const skillTests: any[] = [];

	const filteredBadges =
		activeCategory === "ALL"
			? [
					...userBadges.map((ub) => ({
						...ub.badge,
						isEarned: true,
						earnedAt: ub.earnedAt,
						certificateUrl: ub.metadata?.certificateUrl,
					})),
					...availableBadges.map((b) => ({ ...b, isEarned: false })),
			  ]
			: [
					...userBadges.map((ub) => ({
						...ub.badge,
						isEarned: true,
						earnedAt: ub.earnedAt,
						certificateUrl: ub.metadata?.certificateUrl,
					})),
					...availableBadges.map((b) => ({ ...b, isEarned: false })),
			  ].filter((badge) => badge.category === activeCategory);

	const earnedCount = userBadges.length;
	const totalCount = userBadges.length + availableBadges.length;
	const completionPercentage =
		totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0;

	return (
		<div className="badge-system">
			<div className="badge-system-header">
				<h2 className="text-2xl font-bold text-gray-900">
					Badges & Certifications
				</h2>
				<p className="text-gray-600 mt-2">
					Earn badges by completing skill tests, verifications, and achieving
					milestones.
				</p>
			</div>

			{/* Badge Statistics */}
			<div className="badge-stats">
				<div className="stat-card earned">
					<div className="stat-icon">
						<Trophy className="w-6 h-6" />
					</div>
					<div className="stat-info">
						<h3 className="stat-number">{earnedCount}</h3>
						<p className="stat-label">Badges Earned</p>
					</div>
				</div>
				<div className="stat-card total">
					<div className="stat-icon">
						<Award className="w-6 h-6" />
					</div>
					<div className="stat-info">
						<h3 className="stat-number">{totalCount}</h3>
						<p className="stat-label">Total Available</p>
					</div>
				</div>
				<div className="stat-card completion">
					<div className="stat-icon">
						<Target className="w-6 h-6" />
					</div>
					<div className="stat-info">
						<h3 className="stat-number">{completionPercentage}%</h3>
						<p className="stat-label">Completion Rate</p>
					</div>
				</div>
			</div>

			{/* Category Filter */}
			<div className="category-filter">
				<button
					onClick={() => setActiveCategory("ALL")}
					className={`category-btn ${
						activeCategory === "ALL" ? "active" : ""
					}`}>
					<Award className="w-4 h-4 mr-2" />
					All Badges
				</button>
				{badgeCategories.map((category) => (
					<button
						key={category.category}
						onClick={() => setActiveCategory(category.category)}
						className={`category-btn ${
							activeCategory === category.category ? "active" : ""
						}`}
						data-category-color={category.color}>
						{category.icon}
						{category.label}
					</button>
				))}
			</div>

			{/* Badges Grid */}
			<div className="badges-section">
				<h3 className="section-title">
					{activeCategory === "ALL"
						? "All Badges"
						: badgeCategories.find((c) => c.category === activeCategory)?.label}
					<span className="badge-count">({filteredBadges.length})</span>
				</h3>

				<div className="badges-grid">
					{filteredBadges.map((badge) => {
						const isEarned = userBadges.some((b) => b.id === badge.id);

						return (
							<div
								key={badge.id}
								className={`badge-card ${isEarned ? "earned" : "available"}`}>
								<div className="badge-header">
									<div
										className="badge-icon-container"
										data-badge-color={
											badgeCategories.find((c) => c.category === badge.category)
												?.color
										}>
										{getBadgeIcon(badge.category)}
									</div>
									<div className="badge-status">
										{getStatusIcon(isEarned ? "EARNED" : "AVAILABLE")}
									</div>
								</div>

								<div className="badge-info">
									<h4 className="badge-name">{badge.name}</h4>
									<p className="badge-description">{badge.description}</p>

									<div className="badge-metadata">
										<span
											className={`category-tag ${badge.category.toLowerCase()}`}>
											{badge.category}
										</span>
										<span
											className={`rarity-tag ${badge.rarity.toLowerCase()}`}>
											{badge.rarity}
										</span>
									</div>

									{(badge as any).isEarned && (
										<div className="earned-info">
											<div className="earned-date">
												Earned: {formatDate((badge as any).earnedAt!)}
											</div>
											{(badge as any).certificateUrl && (
												<div className="certificate-actions">
													<button
														onClick={() =>
															window.open(
																(badge as any).certificateUrl,
																"_blank"
															)
														}
														className="certificate-btn view">
														<Eye className="w-4 h-4 mr-1" />
														View
													</button>
													<button
														onClick={() =>
															window.open(
																(badge as any).certificateUrl +
																	"?download=true",
																"_blank"
															)
														}
														className="certificate-btn download">
														<Download className="w-4 h-4 mr-1" />
														Download
													</button>
												</div>
											)}
										</div>
									)}

									<div className="badge-value">
										<Zap className="w-4 h-4" />
										<span>{badge.value} points</span>
									</div>
								</div>
							</div>
						);
					})}
				</div>
			</div>

			{/* Skill Tests Section */}
			{skillTests.length > 0 && (
				<div className="skill-tests-section">
					<h3 className="section-title">
						<BookOpen className="w-5 h-5 mr-2" />
						Available Skill Tests
					</h3>

					<div className="tests-grid">
						{skillTests.map((test) => {
							const isStarting = loading && activeTest === test.id;

							return (
								<div key={test.id} className="test-card">
									<div className="test-header">
										<div className="test-info">
											<h4 className="test-title">{test.title}</h4>
											<p className="test-description">{test.description}</p>
										</div>
										<span
											className={`difficulty-tag ${getDifficultyColor(
												test.difficulty
											)}`}>
											{test.difficulty}
										</span>
									</div>

									<div className="test-details">
										<div className="test-meta">
											<span className="test-duration">
												<Clock className="w-4 h-4" />
												{test.duration} minutes
											</span>
											<span className="test-questions">
												<Target className="w-4 h-4" />
												{test.questionCount} questions
											</span>
											<span className="test-attempts">
												<Users className="w-4 h-4" />
												{test.maxAttempts} attempts
											</span>
										</div>

										<div className="test-scoring">
											<span className="passing-score">
												Passing Score: {test.passingScore}%
											</span>
											{test.badgeAwarded && (
												<span className="badge-reward">
													<Award className="w-4 h-4" />
													Badge Reward
												</span>
											)}
										</div>
									</div>

									<button
										onClick={() => handleStartTest(test.id)}
										disabled={isStarting}
										className="start-test-btn">
										{isStarting ? (
											<>
												<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
												Starting...
											</>
										) : (
											<>
												<Play className="w-4 h-4 mr-2" />
												Start Test
											</>
										)}
									</button>
								</div>
							);
						})}
					</div>
				</div>
			)}

			{/* Badge Information */}
			<div className="badge-info-section">
				<h3 className="info-title">Badge System Information</h3>
				<div className="info-grid">
					<div className="info-card">
						<h4 className="info-card-title">How to Earn Badges</h4>
						<ul className="info-list">
							<li>Complete skill tests with passing scores</li>
							<li>Verify your identity and documents</li>
							<li>Achieve milestones in your work</li>
							<li>Maintain high performance ratings</li>
							<li>Complete educational certifications</li>
						</ul>
					</div>
					<div className="info-card">
						<h4 className="info-card-title">Badge Benefits</h4>
						<ul className="info-list">
							<li>Increased profile visibility</li>
							<li>Higher trust score</li>
							<li>Access to premium job opportunities</li>
							<li>Skill verification for clients</li>
							<li>Professional certification downloads</li>
						</ul>
					</div>
					<div className="info-card">
						<h4 className="info-card-title">Skill Test Guidelines</h4>
						<ul className="info-list">
							<li>Tests are timed and cannot be paused</li>
							<li>Multiple choice and practical questions</li>
							<li>Limited attempts per test</li>
							<li>Results available immediately</li>
							<li>Certificates generated automatically</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	);
};

export default BadgeSystemComponent;
