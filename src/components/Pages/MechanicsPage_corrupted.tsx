import React, { useState } from "react";
import { useAuth } from "../Auth";
import "../verification/VerificationDashboard.css";
import "../verification/BadgeSystem.css";
import "./MechanicsPage_corrupted.css";
import { SpecializationType } from "../../types/job";
import { VerificationStatus } from "../../types/verification";

// Fix for TypeScript TS1208 error - making this a module
export interface MechanicsProfileProps {
	userId?: string;
}

// Define types for Auth context
interface AuthUser {
	displayName?: string;
	photoURL?: string;
	email?: string;
	uid: string;
}

// Define types for our data
interface PortfolioItem {
	id: string;
	title: string;
	description: string;
	imageUrls: string[];
	tags: string[];
	date: string;
	vehicleInfo?: {
		make: string;
		model: string;
		year: number;
	};
}

interface SkillItem {
	id: string;
	name: SpecializationType;
	level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT";
	verified: boolean;
	verificationStatus?: VerificationStatus;
	yearsOfExperience: number;
}

interface Certificate {
	id: string;
	name: string;
	issuingOrganization: string;
	issueDate: string;
	expiryDate?: string;
	documentUrl: string;
	verificationStatus: VerificationStatus;
}

// Sample data for testing
const SAMPLE_SKILLS: SkillItem[] = [
	{
		id: "s1",
		name: "ENGINE_REPAIR",
		level: "EXPERT",
		verified: true,
		verificationStatus: "VERIFIED",
		yearsOfExperience: 8,
	},
	{
		id: "s2",
		name: "TRANSMISSION",
		level: "ADVANCED",
		verified: true,
		verificationStatus: "VERIFIED",
		yearsOfExperience: 6,
	},
	{
		id: "s3",
		name: "BRAKES",
		level: "ADVANCED",
		verified: true,
		verificationStatus: "VERIFIED",
		yearsOfExperience: 7,
	},
	{
		id: "s4",
		name: "ELECTRICAL",
		level: "INTERMEDIATE",
		verified: false,
		verificationStatus: "PENDING",
		yearsOfExperience: 4,
	},
	{
		id: "s5",
		name: "DIAGNOSTICS",
		level: "EXPERT",
		verified: true,
		verificationStatus: "VERIFIED",
		yearsOfExperience: 9,
	},
];

const SAMPLE_PORTFOLIO: PortfolioItem[] = [
	{
		id: "p1",
		title: "Complete Engine Overhaul",
		description:
			"Performed a complete engine overhaul on a Toyota Camry with engine knocking issues. Replaced pistons, rings, bearings, and timing components.",
		imageUrls: [
			"https://via.placeholder.com/400x300?text=Engine+Before",
			"https://via.placeholder.com/400x300?text=Engine+During+Repair",
			"https://via.placeholder.com/400x300?text=Engine+After",
		],
		tags: ["ENGINE_REPAIR", "TOYOTA", "OVERHAUL"],
		date: "2023-09-15",
		vehicleInfo: {
			make: "Toyota",
			model: "Camry",
			year: 2018,
		},
	},
	{
		id: "p2",
		title: "Transmission Rebuild",
		description:
			"Complete transmission rebuild on a Mercedes Benz C300 that was experiencing shifting issues. Replaced clutch plates, solenoids, and valve body.",
		imageUrls: [
			"https://via.placeholder.com/400x300?text=Transmission+Before",
			"https://via.placeholder.com/400x300?text=Transmission+Parts",
			"https://via.placeholder.com/400x300?text=Transmission+After",
		],
		tags: ["TRANSMISSION", "MERCEDES", "REBUILD"],
		date: "2023-07-22",
		vehicleInfo: {
			make: "Mercedes",
			model: "C300",
			year: 2019,
		},
	},
	{
		id: "p3",
		title: "Electrical System Diagnosis",
		description:
			"Diagnosed and fixed complex electrical issues in a Honda Accord with intermittent starting problems. Replaced faulty alternator and updated ECU software.",
		imageUrls: [
			"https://via.placeholder.com/400x300?text=Diagnostic+Equipment",
			"https://via.placeholder.com/400x300?text=Electrical+Wiring",
			"https://via.placeholder.com/400x300?text=Repair+Complete",
		],
		tags: ["ELECTRICAL", "HONDA", "DIAGNOSTICS"],
		date: "2023-10-05",
		vehicleInfo: {
			make: "Honda",
			model: "Accord",
			year: 2020,
		},
	},
];

const SAMPLE_CERTIFICATES: Certificate[] = [
	{
		id: "c1",
		name: "ASE Master Technician",
		issuingOrganization: "National Institute for Automotive Service Excellence",
		issueDate: "2019-05-10",
		expiryDate: "2024-05-10",
		documentUrl: "https://via.placeholder.com/800x600?text=ASE+Certificate",
		verificationStatus: "VERIFIED",
	},
	{
		id: "c2",
		name: "Toyota Technical Education Program",
		issuingOrganization: "Toyota Motor Corporation",
		issueDate: "2020-03-15",
		documentUrl: "https://via.placeholder.com/800x600?text=Toyota+Certificate",
		verificationStatus: "VERIFIED",
	},
	{
		id: "c3",
		name: "Hybrid Vehicle Specialist",
		issuingOrganization: "Automotive Training Institute",
		issueDate: "2021-07-22",
		expiryDate: "2026-07-22",
		documentUrl: "https://via.placeholder.com/800x600?text=Hybrid+Certificate",
		verificationStatus: "PENDING",
	},
];

// Helper to format skill names for display
const formatSkillName = (skill: SpecializationType): string => {
	return skill
		.replace(/_/g, " ")
		.toLowerCase()
		.split(" ")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
};

export const MechanicsProfilePage: React.FC<MechanicsProfileProps> = ({
	userId,
}) => {
	const { user } = useAuth() as { user: AuthUser | null };
	// const navigate = useNavigate(); // Uncomment when navigation is needed
	const [activeTab, setActiveTab] = useState<
		"skills" | "portfolio" | "verification"
	>("skills");
	const [skills, setSkills] = useState<SkillItem[]>(SAMPLE_SKILLS);
	const [portfolio, setPortfolio] = useState<PortfolioItem[]>(SAMPLE_PORTFOLIO);
	const [certificates, setCertificates] =
		useState<Certificate[]>(SAMPLE_CERTIFICATES);

	// State for forms
	const [isAddSkillModalOpen, setIsAddSkillModalOpen] = useState(false);
	const [isAddPortfolioModalOpen, setIsAddPortfolioModalOpen] = useState(false);
	const [isAddCertificateModalOpen, setIsAddCertificateModalOpen] =
		useState(false);

	// New skill form state
	// Removing unused AuthContextType
	const [newSkill, setNewSkill] = useState<Partial<SkillItem>>({
		name: undefined,
		level: undefined,
		yearsOfExperience: undefined,
	});

	// New portfolio form state
	const [newPortfolio, setNewPortfolio] = useState<Partial<PortfolioItem>>({
		title: "",
		description: "",
		imageUrls: [],
		tags: [],
		vehicleInfo: {
			make: "",
			model: "",
			year: new Date().getFullYear(),
		},
	});

	// New certificate form state
	const [newCertificate, setNewCertificate] = useState<Partial<Certificate>>({
		name: "",
		issuingOrganization: "",
		issueDate: new Date().toISOString().split("T")[0],
		documentUrl: "",
	});

	// Handler for adding a new skill
	const handleAddSkill = () => {
		if (!newSkill.name || !newSkill.level || !newSkill.yearsOfExperience) {
			alert("Please fill all required fields");
			return;
		}

		const skill: SkillItem = {
			id: `s${Date.now()}`,
			name: newSkill.name,
			level: newSkill.level,
			verified: false,
			verificationStatus: "PENDING",
			yearsOfExperience: newSkill.yearsOfExperience,
		};

		setSkills([...skills, skill]);
		setIsAddSkillModalOpen(false);
		setNewSkill({
			name: undefined,
			level: undefined,
			yearsOfExperience: undefined,
		});
	};

	// Handler for adding a new portfolio item
	const handleAddPortfolio = () => {
		if (
			!newPortfolio.title ||
			!newPortfolio.description ||
			!newPortfolio.imageUrls?.length
		) {
			alert("Please fill all required fields");
			return;
		}

		const portfolioItem: PortfolioItem = {
			id: `p${Date.now()}`,
			title: newPortfolio.title!,
			description: newPortfolio.description!,
			imageUrls: newPortfolio.imageUrls!,
			tags: newPortfolio.tags || [],
			date: new Date().toISOString().split("T")[0],
			vehicleInfo: newPortfolio.vehicleInfo,
		};

		setPortfolio([portfolioItem, ...portfolio]);
		setIsAddPortfolioModalOpen(false);
		setNewPortfolio({
			title: "",
			description: "",
			imageUrls: [],
			tags: [],
			vehicleInfo: {
				make: "",
				model: "",
				year: new Date().getFullYear(),
			},
		});
	};

	// Handler for adding a new certificate
	const handleAddCertificate = () => {
		if (
			!newCertificate.name ||
			!newCertificate.issuingOrganization ||
			!newCertificate.issueDate
		) {
			alert("Please fill all required fields");
			return;
		}

		const certificate: Certificate = {
			id: `c${Date.now()}`,
			name: newCertificate.name!,
			issuingOrganization: newCertificate.issuingOrganization!,
			issueDate: newCertificate.issueDate!,
			expiryDate: newCertificate.expiryDate,
			documentUrl:
				newCertificate.documentUrl ||
				"https://via.placeholder.com/800x600?text=Certificate",
			verificationStatus: "PENDING",
		};

		setCertificates([certificate, ...certificates]);
		setIsAddCertificateModalOpen(false);
		setNewCertificate({
			name: "",
			issuingOrganization: "",
			issueDate: new Date().toISOString().split("T")[0],
			documentUrl: "",
		});
	};

	// Handler for uploading portfolio images
	const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!e.target.files || e.target.files.length === 0) return;

		// Mock image upload by creating placeholder URLs
		// In a real app, you would upload these to your backend/cloud storage
		const newImages = Array.from(e.target.files).map(
			(_, index) =>
				`https://via.placeholder.com/400x300?text=Uploaded+Image+${index + 1}`
		);

		setNewPortfolio({
			...newPortfolio,
			imageUrls: [...(newPortfolio.imageUrls || []), ...newImages],
		});
	};

	// Handler for uploading certificate document
	const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!e.target.files || e.target.files.length === 0) return;

		// Mock document upload by creating placeholder URL
		// In a real app, you would upload this to your backend/cloud storage
		setNewCertificate({
			...newCertificate,
			documentUrl: `https://via.placeholder.com/800x600?text=Uploaded+Certificate`,
		});
	};

	return (
		<div className="mechanics-profile-page">
			<div className="profile-header">
				<div className="profile-avatar">
					{user?.photoURL ? (
						<img src={user.photoURL} alt={user?.displayName || "Mechanic"} />
					) : (
						<div className="avatar-placeholder">👨‍🔧</div>
					)}
				</div>
				<div className="profile-info">
					<h1>{user?.displayName || "Mechanic Profile"}</h1>
					<div className="profile-meta">
						<span className="location">📍 Lagos, Nigeria</span>
						<span className="rating">⭐ 4.9 (127 reviews)</span>
						<span className="verified">✅ Verified Professional</span>
					</div>
					<p className="profile-bio">
						Professional automotive technician with over 10 years of experience
						specializing in engine repair, transmission work, and advanced
						diagnostics. Certified by ASE and Toyota.
					</p>
				</div>
			</div>

			<div className="profile-tabs">
				<button
					className={activeTab === "skills" ? "active" : ""}
					onClick={() => setActiveTab("skills")}>
					Skills & Specializations
				</button>
				<button
					className={activeTab === "portfolio" ? "active" : ""}
					onClick={() => setActiveTab("portfolio")}>
					Work Portfolio
				</button>
				<button
					className={activeTab === "verification" ? "active" : ""}
					onClick={() => setActiveTab("verification")}>
					Verification & Certificates
				</button>
			</div>

			<div className="profile-content">
				{activeTab === "skills" && (
					<div className="skills-section">
						<div className="section-header">
							<h2>Skills & Specializations</h2>
							<button
								className="add-button"
								onClick={() => setIsAddSkillModalOpen(true)}>
								+ Add Skill
							</button>
						</div>

						<div className="skills-grid">
							{skills.map((skill) => (
								<div key={skill.id} className="skill-card">
									<div className="skill-header">
										<h3>{formatSkillName(skill.name)}</h3>
										<span
											className={`skill-level ${skill.level.toLowerCase()}`}>
											{skill.level}
										</span>
									</div>
									<div className="skill-details">
										<p>
											<strong>Experience:</strong> {skill.yearsOfExperience}{" "}
											years
										</p>
										<div
											className={`verification-badge ${
												skill.verified ? "verified" : "pending"
											}`}>
											{skill.verified
												? "✓ Verified"
												: "⏳ " + skill.verificationStatus}
										</div>
									</div>
									<div className="skill-actions">
										<button className="edit-button">Edit</button>
										<button
											className="delete-button"
											onClick={() => {
												if (
													window.confirm(
														"Are you sure you want to remove this skill?"
													)
												) {
													setSkills(skills.filter((s) => s.id !== skill.id));
												}
											}}>
											Remove
										</button>
										{!skill.verified && (
											<button className="verify-button">
												Request Verification
											</button>
										)}
									</div>
								</div>
							))}
						</div>

						{skills.length === 0 && (
							<div className="empty-state">
								<p>
									You haven't added any skills yet. Click "Add Skill" to get
									started.
								</p>
							</div>
						)}
					</div>
				)}

				{activeTab === "portfolio" && (
					<div className="portfolio-section">
						<div className="section-header">
							<h2>Work Portfolio</h2>
							<button
								className="add-button"
								onClick={() => setIsAddPortfolioModalOpen(true)}>
								+ Add Portfolio Item
							</button>
						</div>

						<div className="portfolio-grid">
							{portfolio.map((item) => (
								<div key={item.id} className="portfolio-card">
									<div className="portfolio-images">
										<img
											src={item.imageUrls[0]}
											alt={item.title}
											className="main-image"
										/>
										<div className="thumbnail-row">
											{item.imageUrls.slice(1, 4).map((url, idx) => (
												<img
													key={idx}
													src={url}
													alt={`${item.title} ${idx + 2}`}
													className="thumbnail"
												/>
											))}
											{item.imageUrls.length > 4 && (
												<div className="more-images">
													+{item.imageUrls.length - 4}
												</div>
											)}
										</div>
									</div>
									<div className="portfolio-details">
										<h3>{item.title}</h3>
										<p className="portfolio-date">
											{new Date(item.date).toLocaleDateString()}
										</p>
										<p className="portfolio-description">{item.description}</p>
										{item.vehicleInfo && (
											<p className="vehicle-info">
												{item.vehicleInfo.make} {item.vehicleInfo.model} (
												{item.vehicleInfo.year})
											</p>
										)}
										<div className="portfolio-tags">
											{item.tags.map((tag, idx) => (
												<span key={idx} className="tag">
													{tag.includes("_")
														? formatSkillName(tag as SpecializationType)
														: tag}
												</span>
											))}
										</div>
									</div>
									<div className="portfolio-actions">
										<button className="edit-button">Edit</button>
										<button
											className="delete-button"
											onClick={() => {
												if (
													window.confirm(
														"Are you sure you want to remove this portfolio item?"
													)
												) {
													setPortfolio(
														portfolio.filter((p) => p.id !== item.id)
													);
												}
											}}>
											Remove
										</button>
									</div>
								</div>
							))}
						</div>

						{portfolio.length === 0 && (
							<div className="empty-state">
								<p>
									You haven't added any portfolio items yet. Click "Add
									Portfolio Item" to showcase your work.
								</p>
							</div>
						)}
					</div>
				)}

				{activeTab === "verification" && (
					<div className="verification-section">
						<div className="section-header">
							<h2>Verification & Certificates</h2>
							<button
								className="add-button"
								onClick={() => setIsAddCertificateModalOpen(true)}>
								+ Add Certificate
							</button>
						</div>

						<div className="verification-status-card">
							<h3>Verification Status</h3>
							<div className="verification-progress">
								<div className="progress-bar">
									{/* Using CSS variable defined in the CSS file */}
									<div className="progress"></div>
								</div>
								<span className="progress-text">75% Complete</span>
							</div>

							<div className="verification-items">
								<div className="verification-item completed">
									<span className="status-icon">✅</span>
									<span className="status-label">Identity Verification</span>
								</div>
								<div className="verification-item completed">
									<span className="status-icon">✅</span>
									<span className="status-label">Phone Verification</span>
								</div>
								<div className="verification-item completed">
									<span className="status-icon">✅</span>
									<span className="status-label">
										Professional Certificates
									</span>
								</div>
								<div className="verification-item pending">
									<span className="status-icon">⏳</span>
									<span className="status-label">Background Check</span>
								</div>
								<div className="verification-item not-started">
									<span className="status-icon">⭕</span>
									<span className="status-label">
										Bank Account Verification
									</span>
								</div>
							</div>
						</div>

						<h3>Professional Certificates</h3>
						<div className="certificates-grid">
							{certificates.map((cert) => (
								<div key={cert.id} className="certificate-card">
									<div className="certificate-preview">
										<img
											src={cert.documentUrl}
											alt={cert.name}
											className="certificate-image"
											onClick={() => window.open(cert.documentUrl, "_blank")}
										/>
									</div>
									<div className="certificate-details">
										<h4>{cert.name}</h4>
										<p className="issuing-org">{cert.issuingOrganization}</p>
										<p className="issue-date">
											Issued: {new Date(cert.issueDate).toLocaleDateString()}
											{cert.expiryDate &&
												` • Expires: ${new Date(
													cert.expiryDate
												).toLocaleDateString()}`}
										</p>
										<div
											className={`verification-status ${cert.verificationStatus.toLowerCase()}`}>
											{cert.verificationStatus === "VERIFIED"
												? "✓ Verified"
												: "⏳ " + cert.verificationStatus}
										</div>
									</div>
									<div className="certificate-actions">
										<button className="edit-button">Edit</button>
										<button
											className="delete-button"
											onClick={() => {
												if (
													window.confirm(
														"Are you sure you want to remove this certificate?"
													)
												) {
													setCertificates(
														certificates.filter((c) => c.id !== cert.id)
													);
												}
											}}>
											Remove
										</button>
										{cert.verificationStatus !== "VERIFIED" && (
											<button className="verify-button">
												Request Verification
											</button>
										)}
									</div>
								</div>
							))}
						</div>

						{certificates.length === 0 && (
							<div className="empty-state">
								<p>
									You haven't added any certificates yet. Click "Add
									Certificate" to showcase your professional qualifications.
								</p>
							</div>
						)}
					</div>
				)}
			</div>

			{/* Add Skill Modal */}
			{isAddSkillModalOpen && (
				<div className="modal-overlay">
					<div className="modal">
						<div className="modal-header">
							<h2>Add New Skill</h2>
							<button
								className="close-button"
								onClick={() => setIsAddSkillModalOpen(false)}>
								&times;
							</button>
						</div>
						<div className="modal-content">
							<div className="form-group">
								<label>Specialization:</label>
								<select
									value={newSkill.name}
									onChange={(e) =>
										setNewSkill({
											...newSkill,
											name: e.target.value as SpecializationType,
										})
									}
									aria-label="Specialization selection"
									title="Select your specialization">
									<option value="">Select a specialization</option>
									{Object.values({
										ENGINE_REPAIR: "ENGINE_REPAIR",
										TRANSMISSION: "TRANSMISSION",
										BRAKES: "BRAKES",
										ELECTRICAL: "ELECTRICAL",
										AIR_CONDITIONING: "AIR_CONDITIONING",
										SUSPENSION: "SUSPENSION",
										BODYWORK: "BODYWORK",
										PAINTING: "PAINTING",
										DIAGNOSTICS: "DIAGNOSTICS",
										TIRE_SERVICE: "TIRE_SERVICE",
										OIL_CHANGE: "OIL_CHANGE",
										BATTERY: "BATTERY",
										EXHAUST: "EXHAUST",
										COOLING_SYSTEM: "COOLING_SYSTEM",
										FUEL_SYSTEM: "FUEL_SYSTEM",
										STEERING: "STEERING",
										CLUTCH: "CLUTCH",
										DIFFERENTIAL: "DIFFERENTIAL",
										TURBO: "TURBO",
										HYBRID_SYSTEMS: "HYBRID_SYSTEMS",
										ELECTRIC_VEHICLE: "ELECTRIC_VEHICLE",
									}).map((spec) => (
										<option key={spec} value={spec}>
											{formatSkillName(spec as SpecializationType)}
										</option>
									))}
								</select>
							</div>

							<div className="form-group">
								<label>Skill Level:</label>
								<select
									value={newSkill.level}
									onChange={(e) =>
										setNewSkill({ ...newSkill, level: e.target.value as any })
									}
									aria-label="Skill level selection"
									title="Select your skill level">
									<option value="">Select skill level</option>
									<option value="BEGINNER">Beginner</option>
									<option value="INTERMEDIATE">Intermediate</option>
									<option value="ADVANCED">Advanced</option>
									<option value="EXPERT">Expert</option>
								</select>
							</div>

							<div className="form-group">
								<label>Years of Experience:</label>
								<input
									type="number"
									min="0"
									max="50"
									value={newSkill.yearsOfExperience || ""}
									onChange={(e) =>
										setNewSkill({
											...newSkill,
											yearsOfExperience: parseInt(e.target.value) || 0,
										})
									}
									aria-label="Years of experience"
									title="Enter your years of experience"
									placeholder="Enter years of experience"
								/>
							</div>

							<div className="form-actions">
								<button
									className="cancel-button"
									onClick={() => setIsAddSkillModalOpen(false)}>
									Cancel
								</button>
								<button className="submit-button" onClick={handleAddSkill}>
									Add Skill
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Add Portfolio Modal */}
			{isAddPortfolioModalOpen && (
				<div className="modal-overlay">
					<div className="modal portfolio-modal">
						<div className="modal-header">
							<h2>Add Portfolio Item</h2>
							<button
								className="close-button"
								onClick={() => setIsAddPortfolioModalOpen(false)}>
								&times;
							</button>
						</div>
						<div className="modal-content">
							<div className="form-group">
								<label>Title:</label>
								<input
									type="text"
									placeholder="e.g., Complete Engine Rebuild"
									value={newPortfolio.title}
									onChange={(e) =>
										setNewPortfolio({ ...newPortfolio, title: e.target.value })
									}
								/>
							</div>

							<div className="form-group">
								<label>Description:</label>
								<textarea
									rows={4}
									placeholder="Describe the work you performed"
									value={newPortfolio.description}
									onChange={(e) =>
										setNewPortfolio({
											...newPortfolio,
											description: e.target.value,
										})
									}></textarea>
							</div>

							<div className="form-group">
								<label>Images:</label>
								<input
									type="file"
									accept="image/*"
									multiple
									onChange={handleImageUpload}
									aria-label="Upload portfolio images"
									title="Select images for your portfolio"
								/>
								<div className="uploaded-images">
									{(newPortfolio.imageUrls || []).map((url, idx) => (
										<div key={idx} className="uploaded-image">
											<img src={url} alt={`Upload ${idx + 1}`} />
											<button
												className="remove-image"
												onClick={() => {
													const newUrls = [...(newPortfolio.imageUrls || [])];
													newUrls.splice(idx, 1);
													setNewPortfolio({
														...newPortfolio,
														imageUrls: newUrls,
													});
												}}>
												&times;
											</button>
										</div>
									))}
								</div>
							</div>

							<div className="form-group">
								<label>Vehicle Information:</label>
								<div className="vehicle-info-inputs">
									<input
										type="text"
										placeholder="Make"
										value={newPortfolio.vehicleInfo?.make || ""}
										onChange={(e) =>
											setNewPortfolio({
												...newPortfolio,
												vehicleInfo: {
													...newPortfolio.vehicleInfo!,
													make: e.target.value,
												},
											})
										}
									/>
									<input
										type="text"
										placeholder="Model"
										value={newPortfolio.vehicleInfo?.model || ""}
										onChange={(e) =>
											setNewPortfolio({
												...newPortfolio,
												vehicleInfo: {
													...newPortfolio.vehicleInfo!,
													model: e.target.value,
												},
											})
										}
									/>
									<input
										type="number"
										placeholder="Year"
										value={newPortfolio.vehicleInfo?.year || ""}
										onChange={(e) =>
											setNewPortfolio({
												...newPortfolio,
												vehicleInfo: {
													...newPortfolio.vehicleInfo!,
													year:
														parseInt(e.target.value) ||
														new Date().getFullYear(),
												},
											})
										}
									/>
								</div>
							</div>

							<div className="form-group">
								<label>Tags:</label>
								<div className="tags-input">
									<select
										onChange={(e) => {
											if (
												e.target.value &&
												!newPortfolio.tags?.includes(e.target.value)
											) {
												setNewPortfolio({
													...newPortfolio,
													tags: [...(newPortfolio.tags || []), e.target.value],
												});
											}
											e.target.value = "";
										}}
										aria-label="Add specialization tag"
										title="Select a specialization tag to add">
										<option value="">Add a specialization tag</option>
										{Object.values({
											ENGINE_REPAIR: "ENGINE_REPAIR",
											TRANSMISSION: "TRANSMISSION",
											BRAKES: "BRAKES",
											ELECTRICAL: "ELECTRICAL",
											DIAGNOSTICS: "DIAGNOSTICS",
											// Add more as needed
										}).map((spec) => (
											<option key={spec} value={spec}>
												{formatSkillName(spec as SpecializationType)}
											</option>
										))}
									</select>
									<input
										type="text"
										placeholder="Type a custom tag and press Enter"
										onKeyDown={(e) => {
											if (e.key === "Enter" && e.currentTarget.value) {
												e.preventDefault();
												setNewPortfolio({
													...newPortfolio,
													tags: [
														...(newPortfolio.tags || []),
														e.currentTarget.value.toUpperCase(),
													],
												});
												e.currentTarget.value = "";
											}
										}}
										aria-label="Add custom tag"
										title="Type a custom tag and press Enter to add it"
									/>
								</div>

								<div className="selected-tags">
									{(newPortfolio.tags || []).map((tag, idx) => (
										<span key={idx} className="selected-tag">
											{tag.includes("_")
												? formatSkillName(tag as SpecializationType)
												: tag}
											<button
												onClick={() => {
													const newTags = [...(newPortfolio.tags || [])];
													newTags.splice(idx, 1);
													setNewPortfolio({ ...newPortfolio, tags: newTags });
												}}>
												&times;
											</button>
										</span>
									))}
								</div>
							</div>

							<div className="form-actions">
								<button
									className="cancel-button"
									onClick={() => setIsAddPortfolioModalOpen(false)}>
									Cancel
								</button>
								<button className="submit-button" onClick={handleAddPortfolio}>
									Add Portfolio Item
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Add Certificate Modal */}
			{isAddCertificateModalOpen && (
				<div className="modal-overlay">
					<div className="modal">
						<div className="modal-header">
							<h2>Add Certificate</h2>
							<button
								className="close-button"
								onClick={() => setIsAddCertificateModalOpen(false)}>
								&times;
							</button>
						</div>
						<div className="modal-content">
							<div className="form-group">
								<label>Certificate Name:</label>
								<input
									type="text"
									placeholder="e.g., ASE Master Technician"
									value={newCertificate.name}
									onChange={(e) =>
										setNewCertificate({
											...newCertificate,
											name: e.target.value,
										})
									}
								/>
							</div>

							<div className="form-group">
								<label>Issuing Organization:</label>
								<input
									type="text"
									placeholder="e.g., National Institute for Automotive Service Excellence"
									value={newCertificate.issuingOrganization}
									onChange={(e) =>
										setNewCertificate({
											...newCertificate,
											issuingOrganization: e.target.value,
										})
									}
								/>
							</div>

							<div className="form-group">
								<label>Issue Date:</label>
								<input
									type="date"
									value={newCertificate.issueDate}
									onChange={(e) =>
										setNewCertificate({
											...newCertificate,
											issueDate: e.target.value,
										})
									}
									aria-label="Issue date"
									title="Certificate issue date"
								/>
							</div>

							<div className="form-group">
								<label>Expiry Date (optional):</label>
								<input
									type="date"
									value={newCertificate.expiryDate || ""}
									onChange={(e) =>
										setNewCertificate({
											...newCertificate,
											expiryDate: e.target.value,
										})
									}
									aria-label="Expiry date"
									title="Certificate expiry date (optional)"
								/>
							</div>

							<div className="form-group">
								<label>Certificate Document:</label>
								<input
									type="file"
									accept="image/*,.pdf"
									onChange={handleDocumentUpload}
									aria-label="Upload certificate document"
									title="Select your certificate document"
								/>
								{newCertificate.documentUrl && (
									<div className="document-preview">
										<img
											src={newCertificate.documentUrl}
											alt="Certificate Preview"
											className="certificate-preview"
										/>
									</div>
								)}
							</div>

							<div className="form-actions">
								<button
									className="cancel-button"
									onClick={() => setIsAddCertificateModalOpen(false)}>
									Cancel
								</button>
								<button
									className="submit-button"
									onClick={handleAddCertificate}>
									Add Certificate
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

// Main export component
export const MechanicsPage_corrupted: React.FC = () => {
	return <MechanicsProfilePage />;
};

export default MechanicsPage_corrupted;
