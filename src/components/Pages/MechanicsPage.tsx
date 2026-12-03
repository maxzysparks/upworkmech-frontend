import React, { useState } from "react";
import { useAuth } from "../Auth";
import { Modal } from "../ui/Modal";
import { PostJobForm } from "../../pages/postJobForm";
import "./MechanicsPage.css";

// Types for our data
interface Mechanic {
	id: string;
	name: string;
	rating: number;
	reviewsCount: number;
	specialties: string[];
	location: string;
	avatar: string;
	verified: boolean;
	responseTime: string;
	completedJobs: number;
	hourlyRate: string;
}

// Sample Data with more Nigerian states
const SAMPLE_MECHANICS: Mechanic[] = [
	{
		id: "1",
		name: "Adebayo Olumide",
		rating: 4.9,
		reviewsCount: 127,
		specialties: ["Engine Repair", "Transmission", "Diagnostics"],
		location: "Lagos, Nigeria",
		avatar: "👨‍🔧",
		verified: true,
		responseTime: "< 2 hours",
		completedJobs: 340,
		hourlyRate: "₦8,500/hour",
	},
	{
		id: "2",
		name: "Fatima Mohammed",
		rating: 4.8,
		reviewsCount: 89,
		specialties: ["Electrical Systems", "AC Repair", "Brake Systems"],
		location: "Abuja, Nigeria",
		avatar: "👩‍🔧",
		verified: true,
		responseTime: "< 1 hour",
		completedJobs: 256,
		hourlyRate: "₦7,800/hour",
	},
	{
		id: "3",
		name: "Chinedu Okafor",
		rating: 4.7,
		reviewsCount: 156,
		specialties: ["Body Work", "Paint Jobs", "Collision Repair"],
		location: "Port Harcourt, Nigeria",
		avatar: "👨‍🔧",
		verified: true,
		responseTime: "< 3 hours",
		completedJobs: 445,
		hourlyRate: "₦6,200/hour",
	},
	{
		id: "4",
		name: "Aisha Abdullahi",
		rating: 4.9,
		reviewsCount: 203,
		specialties: ["Luxury Vehicles", "Mercedes-Benz", "BMW", "Audi"],
		location: "Lagos, Nigeria",
		avatar: "👩‍🔧",
		verified: true,
		responseTime: "< 1 hour",
		completedJobs: 512,
		hourlyRate: "₦12,000/hour",
	},
	{
		id: "5",
		name: "Ibrahim Musa",
		rating: 4.6,
		reviewsCount: 94,
		specialties: ["Engine Repair", "Oil Change", "General Maintenance"],
		location: "Kano, Nigeria",
		avatar: "👨‍🔧",
		verified: true,
		responseTime: "< 4 hours",
		completedJobs: 278,
		hourlyRate: "₦5,500/hour",
	},
	{
		id: "6",
		name: "Grace Emenike",
		rating: 4.8,
		reviewsCount: 112,
		specialties: ["Transmission", "Clutch Repair", "Suspension"],
		location: "Kaduna, Nigeria",
		avatar: "👩‍🔧",
		verified: true,
		responseTime: "< 2 hours",
		completedJobs: 321,
		hourlyRate: "₦7,200/hour",
	},
	{
		id: "7",
		name: "Oluwaseun Adebayo",
		rating: 4.7,
		reviewsCount: 168,
		specialties: ["Electrical Systems", "Battery Replacement", "Wiring"],
		location: "Ibadan, Nigeria",
		avatar: "👨‍🔧",
		verified: true,
		responseTime: "< 3 hours",
		completedJobs: 387,
		hourlyRate: "₦6,800/hour",
	},
	{
		id: "8",
		name: "Blessing Okoro",
		rating: 4.9,
		reviewsCount: 76,
		specialties: ["AC Repair", "Cooling Systems", "Radiator Repair"],
		location: "Enugu, Nigeria",
		avatar: "👩‍🔧",
		verified: true,
		responseTime: "< 1 hour",
		completedJobs: 189,
		hourlyRate: "₦8,200/hour",
	},
];

// Mechanics Page Component
export const MechanicsPage: React.FC = () => {
	const [filterSpecialty, setFilterSpecialty] = useState<string>("All");
	const [filterLocation, setFilterLocation] = useState<string>("All");
	const [sortBy, setSortBy] = useState<string>("rating");
	const [selectedMechanic, setSelectedMechanic] = useState<Mechanic | null>(
		null
	);
	const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
	const [showContactModal, setShowContactModal] = useState<boolean>(false);
	const [showPostJobModal, setShowPostJobModal] = useState<boolean>(false);
	const [contactMessage, setContactMessage] = useState<string>("");
	const [contactInfo, setContactInfo] = useState<string>("");
	const [contactType, setContactType] = useState<string>("phone");
	const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
	const [formErrors, setFormErrors] = useState<{
		message?: string;
		contact?: string;
	}>({});
	const { user } = useAuth();

	const handleViewProfile = (mechanic: Mechanic) => {
		setSelectedMechanic(mechanic);
		setShowProfileModal(true);
	};

	const handleContact = (mechanic: Mechanic) => {
		setSelectedMechanic(mechanic);
		setShowContactModal(true);
	};

	const handleSendMessage = async () => {
		// Reset errors
		setFormErrors({});

		// Validation
		const errors: { message?: string; contact?: string } = {};

		if (!contactMessage.trim()) {
			errors.message = "Please enter a message";
		} else if (contactMessage.trim().length < 10) {
			errors.message = "Message must be at least 10 characters long";
		}

		if (!contactInfo.trim()) {
			errors.contact = "Please enter your contact information";
		} else if (contactType === "email") {
			const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			if (!emailRegex.test(contactInfo.trim())) {
				errors.contact = "Please enter a valid email address";
			}
		} else if (contactType === "phone") {
			const phoneRegex = /^[+]?[\d\s\-()]{10,}$/;
			if (!phoneRegex.test(contactInfo.trim())) {
				errors.contact = "Please enter a valid phone number";
			}
		}

		if (Object.keys(errors).length > 0) {
			setFormErrors(errors);
			return;
		}

		setIsSubmitting(true);

		try {
			// Simulate API call
			await new Promise((resolve) => setTimeout(resolve, 1500));

			alert(
				`Message sent to ${selectedMechanic?.name}! They will contact you soon at ${contactInfo}.`
			);
			setShowContactModal(false);
			setContactMessage("");
			setContactInfo("");
			setFormErrors({});
		} catch (error) {
			alert("Failed to send message. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handlePostJob = () => {
		setShowPostJobModal(true);
	};

	const handlePostJobSuccess = () => {
		setShowPostJobModal(false);
		// You could add a success message or notification here
		alert(
			"Job posted successfully! You'll start receiving applications from mechanics soon."
		);
	};

	const filteredMechanics = SAMPLE_MECHANICS.filter((mechanic) => {
		const specialtyMatch =
			filterSpecialty === "All" ||
			mechanic.specialties.includes(filterSpecialty);
		const locationMatch =
			filterLocation === "All" || mechanic.location.includes(filterLocation);
		return specialtyMatch && locationMatch;
	}).sort((a, b) => {
		switch (sortBy) {
			case "rating":
				return b.rating - a.rating;
			case "reviews":
				return b.reviewsCount - a.reviewsCount;
			case "jobs":
				return b.completedJobs - a.completedJobs;
			default:
				return 0;
		}
	});

	return (
		<div className="page-container">
			<div className="page-header">
				<h1 className="page-title">🔧 Find Mechanics</h1>
				<p className="page-subtitle">
					Connect with verified automotive professionals across Nigeria
				</p>
			</div>

			{/* Filters */}
			<div className="filters-container">
				<div className="filter-group">
					<label className="filter-label">Specialty:</label>
					<select
						value={filterSpecialty}
						onChange={(e) => setFilterSpecialty(e.target.value)}
						title="Filter mechanics by specialty"
						aria-label="Filter mechanics by specialty"
						className="filter-select">
						<option value="All">All Specialties</option>
						<option value="Engine Repair">Engine Repair</option>
						<option value="Transmission">Transmission</option>
						<option value="Electrical Systems">Electrical Systems</option>
						<option value="AC Repair">AC Repair</option>
						<option value="Brake Systems">Brake Systems</option>
						<option value="Body Work">Body Work</option>
						<option value="Oil Change">Oil Change</option>
						<option value="General Maintenance">General Maintenance</option>
						<option value="Luxury Vehicles">Luxury Vehicles</option>
						<option value="Diagnostics">Diagnostics</option>
						<option value="Paint Jobs">Paint Jobs</option>
						<option value="Collision Repair">Collision Repair</option>
						<option value="Clutch Repair">Clutch Repair</option>
						<option value="Suspension">Suspension</option>
						<option value="Battery Replacement">Battery Replacement</option>
						<option value="Wiring">Wiring</option>
						<option value="Cooling Systems">Cooling Systems</option>
						<option value="Radiator Repair">Radiator Repair</option>
					</select>
				</div>

				<div className="filter-group">
					<label className="filter-label">Location:</label>
					<select
						value={filterLocation}
						onChange={(e) => setFilterLocation(e.target.value)}
						title="Filter mechanics by location"
						aria-label="Filter mechanics by location"
						className="filter-select">
						<option value="All">All Locations</option>
						<option value="Abia">Abia</option>
						<option value="Adamawa">Adamawa</option>
						<option value="Akwa Ibom">Akwa Ibom</option>
						<option value="Anambra">Anambra</option>
						<option value="Bauchi">Bauchi</option>
						<option value="Bayelsa">Bayelsa</option>
						<option value="Benue">Benue</option>
						<option value="Borno">Borno</option>
						<option value="Cross River">Cross River</option>
						<option value="Delta">Delta</option>
						<option value="Ebonyi">Ebonyi</option>
						<option value="Edo">Edo</option>
						<option value="Ekiti">Ekiti</option>
						<option value="Enugu">Enugu</option>
						<option value="FCT">FCT (Abuja)</option>
						<option value="Gombe">Gombe</option>
						<option value="Imo">Imo</option>
						<option value="Jigawa">Jigawa</option>
						<option value="Kaduna">Kaduna</option>
						<option value="Kano">Kano</option>
						<option value="Katsina">Katsina</option>
						<option value="Kebbi">Kebbi</option>
						<option value="Kogi">Kogi</option>
						<option value="Kwara">Kwara</option>
						<option value="Lagos">Lagos</option>
						<option value="Nasarawa">Nasarawa</option>
						<option value="Niger">Niger</option>
						<option value="Ogun">Ogun</option>
						<option value="Ondo">Ondo</option>
						<option value="Osun">Osun</option>
						<option value="Oyo">Oyo</option>
						<option value="Plateau">Plateau</option>
						<option value="Rivers">Rivers</option>
						<option value="Sokoto">Sokoto</option>
						<option value="Taraba">Taraba</option>
						<option value="Yobe">Yobe</option>
						<option value="Zamfara">Zamfara</option>
					</select>
				</div>

				<div className="filter-group">
					<label className="filter-label">Sort by:</label>
					<select
						value={sortBy}
						onChange={(e) => setSortBy(e.target.value)}
						title="Sort mechanics by criteria"
						aria-label="Sort mechanics by criteria"
						className="filter-select">
						<option value="rating">Highest Rating</option>
						<option value="reviews">Most Reviews</option>
						<option value="jobs">Most Jobs Completed</option>
					</select>
				</div>

				{user?.role === "CLIENT" && (
					<div className="post-job-container">
						<button className="post-job-button" onClick={handlePostJob}>
							📝 Post Job to Attract Mechanics
						</button>
					</div>
				)}
			</div>

			{/* Mechanics Grid */}
			<div className="mechanics-grid">
				{filteredMechanics.map((mechanic) => (
					<div key={mechanic.id} className="mechanic-card">
						<div className="mechanic-header">
							<div className="mechanic-avatar">{mechanic.avatar}</div>
							<div className="mechanic-info">
								<div className="mechanic-name-container">
									<h3 className="mechanic-name">{mechanic.name}</h3>
									{mechanic.verified && (
										<span className="verified-badge" title="Verified mechanic">
											✓
										</span>
									)}
								</div>
								<div className="mechanic-rating-container">
									<div className="rating-stars">
										<span className="star-icon">⭐</span>
										<span className="rating-value">{mechanic.rating}</span>
										<span className="reviews-count">
											({mechanic.reviewsCount} reviews)
										</span>
									</div>
								</div>
								<p className="mechanic-location">📍 {mechanic.location}</p>
							</div>
						</div>

						<div className="specialties-section">
							<h4 className="specialties-title">Specialties:</h4>
							<div className="specialties-list">
								{mechanic.specialties.map((specialty, index) => (
									<span key={index} className="specialty-badge">
										{specialty}
									</span>
								))}
							</div>
						</div>

						<div className="mechanic-stats">
							<div className="stat-item">
								<span className="stat-label">⚡ Response: </span>
								<span className="stat-value">{mechanic.responseTime}</span>
							</div>
							<div className="stat-item">
								<span className="stat-label">💼 Jobs: </span>
								<span className="stat-value">{mechanic.completedJobs}</span>
							</div>
							<div className="stat-item full-width">
								<span className="stat-label">💰 Rate: </span>
								<span className="stat-value rate">{mechanic.hourlyRate}</span>
							</div>
						</div>

						<div className="action-buttons">
							<button
								className="contact-button"
								onClick={() => handleContact(mechanic)}>
								💬 Contact
							</button>
							<button
								className="profile-button"
								onClick={() => handleViewProfile(mechanic)}>
								👁️ View Profile
							</button>
						</div>
					</div>
				))}
			</div>

			{filteredMechanics.length === 0 && (
				<div className="no-results">
					<h3 className="no-results-title">No mechanics found</h3>
					<p className="no-results-message">
						Try adjusting your filters to see more results.
					</p>
				</div>
			)}

			{/* Profile Modal */}
			{selectedMechanic && (
				<Modal
					isOpen={showProfileModal}
					onClose={() => setShowProfileModal(false)}
					title={`${selectedMechanic.name}'s Profile`}
					size="lg"
					position="top">
					<div className="profile-modal-content">
						<div className="profile-header">
							<div className="profile-avatar-large">
								{selectedMechanic.avatar}
							</div>
							<div className="profile-info">
								<h2 className="profile-name">
									{selectedMechanic.name}
									{selectedMechanic.verified && (
										<span
											className="verified-badge-large"
											title="Verified mechanic">
											✓
										</span>
									)}
								</h2>
								<div className="profile-rating">
									<span className="star-icon">⭐</span>
									<span className="rating-value">
										{selectedMechanic.rating}
									</span>
									<span className="reviews-count">
										({selectedMechanic.reviewsCount} reviews)
									</span>
								</div>
								<p className="profile-location">
									📍 {selectedMechanic.location}
								</p>
								<p className="profile-rate">💰 {selectedMechanic.hourlyRate}</p>
							</div>
						</div>

						<div className="profile-specialties">
							<h3>Specialties</h3>
							<div className="specialties-grid">
								{selectedMechanic.specialties.map((specialty, index) => (
									<span key={index} className="specialty-badge-large">
										{specialty}
									</span>
								))}
							</div>
						</div>

						<div className="profile-stats-detailed">
							<div className="stat-card">
								<div className="stat-icon">⚡</div>
								<div className="stat-details">
									<div className="stat-label">Response Time</div>
									<div className="stat-value">
										{selectedMechanic.responseTime}
									</div>
								</div>
							</div>
							<div className="stat-card">
								<div className="stat-icon">💼</div>
								<div className="stat-details">
									<div className="stat-label">Jobs Completed</div>
									<div className="stat-value">
										{selectedMechanic.completedJobs}
									</div>
								</div>
							</div>
							<div className="stat-card">
								<div className="stat-icon">⭐</div>
								<div className="stat-details">
									<div className="stat-label">Rating</div>
									<div className="stat-value">{selectedMechanic.rating}/5</div>
								</div>
							</div>
						</div>

						<div className="profile-actions">
							<button
								className="contact-button-large"
								onClick={() => {
									setShowProfileModal(false);
									handleContact(selectedMechanic);
								}}>
								💬 Contact {selectedMechanic.name}
							</button>
						</div>
					</div>
				</Modal>
			)}

			{/* Enhanced Contact Modal */}
			{selectedMechanic && (
				<Modal
					isOpen={showContactModal}
					onClose={() => {
						setShowContactModal(false);
						setFormErrors({});
						setContactMessage("");
						setContactInfo("");
					}}
					title={`Contact ${selectedMechanic.name}`}
					size="md"
					position="top">
					<div className="contact-modal-content">
						<div className="contact-mechanic-info">
							<div className="contact-avatar">{selectedMechanic.avatar}</div>
							<div className="contact-details">
								<h3>{selectedMechanic.name}</h3>
								<p>📍 {selectedMechanic.location}</p>
								<p>💰 {selectedMechanic.hourlyRate}</p>
								<p>⚡ Responds {selectedMechanic.responseTime}</p>
							</div>
						</div>

						<div className="contact-form">
							<div className="form-group">
								<label htmlFor="message">
									Your Message: <span className="required">*</span>
								</label>
								<textarea
									id="message"
									value={contactMessage}
									onChange={(e) => setContactMessage(e.target.value)}
									placeholder={`Hi ${selectedMechanic.name}, I need help with my vehicle...`}
									rows={4}
									className={`contact-textarea ${
										formErrors.message ? "error" : ""
									}`}
								/>
								{formErrors.message && (
									<span className="error-message">{formErrors.message}</span>
								)}
							</div>

							<div className="form-group">
								<label htmlFor="contact-type">Contact Method:</label>
								<select
									id="contact-type"
									value={contactType}
									onChange={(e) => setContactType(e.target.value)}
									className="contact-select">
									<option value="phone">Phone</option>
									<option value="email">Email</option>
								</select>
							</div>

							<div className="form-group">
								<label htmlFor="contact-info">
									Your{" "}
									{contactType === "phone" ? "Phone Number" : "Email Address"}:
									<span className="required">*</span>
								</label>
								<input
									id="contact-info"
									type={contactType === "email" ? "email" : "tel"}
									value={contactInfo}
									onChange={(e) => setContactInfo(e.target.value)}
									placeholder={
										contactType === "phone"
											? "+234 XXX XXX XXXX"
											: "your@email.com"
									}
									className={`contact-input ${
										formErrors.contact ? "error" : ""
									}`}
								/>
								{formErrors.contact && (
									<span className="error-message">{formErrors.contact}</span>
								)}
							</div>

							<div className="contact-actions">
								<button
									className="send-message-button"
									onClick={handleSendMessage}
									disabled={isSubmitting}>
									{isSubmitting ? <>⏳ Sending...</> : <>📤 Send Message</>}
								</button>
								<button
									className="cancel-button"
									onClick={() => {
										setShowContactModal(false);
										setFormErrors({});
									}}
									disabled={isSubmitting}>
									Cancel
								</button>
							</div>
						</div>
					</div>
				</Modal>
			)}

			{/* Post Job Modal */}
			{showPostJobModal && (
				<Modal
					isOpen={showPostJobModal}
					onClose={() => setShowPostJobModal(false)}
					title="Post a Job"
					size="lg"
					position="center">
					<PostJobForm
						onClose={() => setShowPostJobModal(false)}
						onSuccess={handlePostJobSuccess}
					/>
				</Modal>
			)}
		</div>
	);
};
