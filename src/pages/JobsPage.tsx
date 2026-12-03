import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../components/Auth"; // Import from Auth component which has AuthProvider
import PaymentMethods from "../components/payment/PaymentMethods";
import EscrowManager from "../components/payment/EscrowManager";
import "../components/Pages/JobsPage.css";

// Types for our data
interface Job {
	id: string;
	title: string;
	description: string;
	budget: string;
	location: string;
	urgency: "Low" | "Medium" | "High";
	postedDate: string;
	vehicleType: string;
	status: "Open" | "In Progress" | "Completed";
	bidsCount: number;
	lastUpdated: string;
	isNew: boolean;
	progress?: number;
	paymentStatus?:
		| "Not Set"
		| "Escrow Created"
		| "Milestone Active"
		| "Partially Paid"
		| "Completed";
	escrowAmount?: string;
	milestonesCount?: number;
}

// Sample Data with real-time properties
const INITIAL_JOBS: Job[] = [
	{
		id: "1",
		title: "Toyota Camry Engine Overhaul",
		description:
			"Need complete engine overhaul for 2018 Toyota Camry. Engine making unusual noises and losing power. Looking for experienced mechanic.",
		budget: "₦450,000 - ₦650,000",
		location: "Lagos, VI",
		urgency: "High",
		postedDate: "2 hours ago",
		vehicleType: "Sedan",
		status: "In Progress",
		bidsCount: 8,
		lastUpdated: new Date().toISOString(),
		isNew: false,
		progress: 35,
		paymentStatus: "Milestone Active",
		escrowAmount: "₦500,000",
		milestonesCount: 3,
	},
	{
		id: "2",
		title: "Mercedes-Benz AC Repair",
		description:
			"Air conditioning not working properly. Need diagnostics and repair for Mercedes-Benz C-Class 2020.",
		budget: "₦80,000 - ₦150,000",
		location: "Abuja, Wuse",
		urgency: "Medium",
		postedDate: "5 hours ago",
		vehicleType: "Luxury",
		status: "Completed",
		bidsCount: 12,
		lastUpdated: new Date().toISOString(),
		isNew: false,
		progress: 100,
		paymentStatus: "Completed",
		escrowAmount: "₦120,000",
		milestonesCount: 2,
	},
	{
		id: "3",
		title: "Honda Accord Brake System Service",
		description:
			"Complete brake pad replacement and brake fluid change needed. Vehicle due for routine maintenance.",
		budget: "₦95,000 - ₦120,000",
		location: "Port Harcourt, Rivers",
		urgency: "Low",
		postedDate: "1 day ago",
		vehicleType: "Sedan",
		status: "In Progress",
		bidsCount: 6,
		lastUpdated: new Date().toISOString(),
		isNew: false,
		progress: 45,
		paymentStatus: "Escrow Created",
		escrowAmount: "₦110,000",
		milestonesCount: 2,
	},
	{
		id: "4",
		title: "Volkswagen Transmission Repair",
		description:
			"Automatic transmission slipping. Need expert diagnosis and repair for 2019 Volkswagen Jetta.",
		budget: "₦280,000 - ₦400,000",
		location: "Kano, Kano",
		urgency: "High",
		postedDate: "3 hours ago",
		vehicleType: "Sedan",
		status: "Open",
		bidsCount: 4,
		lastUpdated: new Date().toISOString(),
		isNew: false,
		progress: 0,
		paymentStatus: "Not Set",
	},
	{
		id: "5",
		title: "Nissan Altima Oil Change & Service",
		description:
			"Regular maintenance service including oil change, filter replacement, and general inspection.",
		budget: "₦25,000 - ₦40,000",
		location: "Kaduna, Kaduna",
		urgency: "Low",
		postedDate: "6 hours ago",
		vehicleType: "Sedan",
		status: "Open",
		bidsCount: 3,
		lastUpdated: new Date().toISOString(),
		isNew: false,
		progress: 0,
		paymentStatus: "Not Set",
	},
	{
		id: "6",
		title: "Hyundai Elantra Suspension Repair",
		description:
			"Front suspension making noise and car pulling to one side. Need professional diagnosis and repair.",
		budget: "₦120,000 - ₦180,000",
		location: "Ibadan, Oyo",
		urgency: "Medium",
		postedDate: "4 hours ago",
		vehicleType: "Sedan",
		status: "Open",
		bidsCount: 7,
		lastUpdated: new Date().toISOString(),
		isNew: false,
		progress: 0,
		paymentStatus: "Not Set",
	},
];

// Jobs Page Component
export const JobsPage: React.FC = () => {
	// console.log("🔍 JobsPage component is rendering");

	const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
	const [filterStatus, setFilterStatus] = useState<string>("All");
	const [filterLocation, setFilterLocation] = useState<string>("All");
	const [isRealTimeEnabled, setIsRealTimeEnabled] = useState<boolean>(true);
	const [lastUpdateTime, setLastUpdateTime] = useState<string>(
		new Date().toLocaleTimeString()
	);
	const [newJobsCount, setNewJobsCount] = useState<number>(0);
	const [showPaymentMethods, setShowPaymentMethods] = useState<boolean>(false);
	const [showEscrowManager, setShowEscrowManager] = useState<boolean>(false);
	const [selectedJobForEscrow, setSelectedJobForEscrow] = useState<Job | null>(
		null
	);
	const { user } = useAuth();

	// console.log("🔍 JobsPage state:", { filterStatus, filterLocation });
	// console.log("🔍 User from useAuth:", user);

	// Simulate real-time job updates
	const simulateJobUpdates = useCallback(() => {
		setJobs((prevJobs) => {
			const updatedJobs = [...prevJobs];
			let hasChanges = false;

			// Randomly update bid counts
			if (Math.random() > 0.7) {
				const randomJobIndex = Math.floor(Math.random() * updatedJobs.length);
				const job = updatedJobs[randomJobIndex];
				if (job.status === "Open") {
					job.bidsCount += Math.floor(Math.random() * 3) + 1;
					job.lastUpdated = new Date().toISOString();
					hasChanges = true;
				}
			}

			// Randomly update job progress for "In Progress" jobs
			updatedJobs.forEach((job) => {
				if (job.status === "In Progress" && Math.random() > 0.8) {
					job.progress = Math.min(
						100,
						(job.progress || 0) + Math.floor(Math.random() * 15) + 5
					);
					job.lastUpdated = new Date().toISOString();
					hasChanges = true;

					// Complete job if progress reaches 100%
					if (job.progress >= 100) {
						job.status = "Completed";
						job.progress = 100;
					}
				}
			});

			// Randomly change job status
			if (Math.random() > 0.9) {
				const openJobs = updatedJobs.filter((job) => job.status === "Open");
				if (openJobs.length > 0) {
					const randomJob =
						openJobs[Math.floor(Math.random() * openJobs.length)];
					randomJob.status = "In Progress";
					randomJob.progress = Math.floor(Math.random() * 30) + 10;
					randomJob.lastUpdated = new Date().toISOString();
					hasChanges = true;
				}
			}

			// Occasionally add a new job
			if (Math.random() > 0.95) {
				const newJobTitles = [
					"BMW X5 Electrical Issue",
					"Ford Focus Clutch Replacement",
					"Audi A4 Timing Belt Service",
					"Peugeot 508 Water Pump Repair",
					"Lexus RX350 Brake Inspection",
				];

				const locations = [
					"Lagos, Ikeja",
					"Abuja, Garki",
					"Kano, Fagge",
					"Rivers, Port Harcourt",
					"Oyo, Ibadan",
				];
				const urgencies: ("Low" | "Medium" | "High")[] = [
					"Low",
					"Medium",
					"High",
				];
				const vehicleTypes = ["Sedan", "SUV", "Luxury", "Compact", "Truck"];

				const newJob: Job = {
					id: `new-${Date.now()}`,
					title: newJobTitles[Math.floor(Math.random() * newJobTitles.length)],
					description:
						"Recently posted job requiring immediate attention from qualified mechanics.",
					budget: `₦${(Math.floor(Math.random() * 300) + 50) * 1000} - ₦${
						(Math.floor(Math.random() * 200) + 400) * 1000
					}`,
					location: locations[Math.floor(Math.random() * locations.length)],
					urgency: urgencies[Math.floor(Math.random() * urgencies.length)],
					postedDate: "Just now",
					vehicleType:
						vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)],
					status: "Open",
					bidsCount: 0,
					lastUpdated: new Date().toISOString(),
					isNew: true,
					progress: 0,
				};

				updatedJobs.unshift(newJob);
				setNewJobsCount((prev) => prev + 1);
				hasChanges = true;

				// Remove "new" flag after 30 seconds
				setTimeout(() => {
					setJobs((currentJobs) =>
						currentJobs.map((job) =>
							job.id === newJob.id ? { ...job, isNew: false } : job
						)
					);
				}, 30000);
			}

			if (hasChanges) {
				setLastUpdateTime(new Date().toLocaleTimeString());
			}

			return updatedJobs;
		});
	}, []);

	// Set up real-time updates
	useEffect(() => {
		if (!isRealTimeEnabled) return;

		const interval = setInterval(simulateJobUpdates, 5000); // Update every 5 seconds

		return () => clearInterval(interval);
	}, [isRealTimeEnabled, simulateJobUpdates]);

	// Clear new jobs notification
	const clearNewJobsNotification = () => {
		setNewJobsCount(0);
	};

	// Force update function
	const forceUpdate = () => {
		// console.log("🔄 Force update triggered!");
		simulateJobUpdates();
		setLastUpdateTime(new Date().toLocaleTimeString());
	};

	// Handle filter change with notification
	const handleFilterChange = (type: "status" | "location", value: string) => {
		// console.log(`🔍 Filter change: ${type} = ${value}`);
		if (type === "status") {
			setFilterStatus(value);
			// console.log(`🔍 Filtering by status: ${value}`);
		} else {
			setFilterLocation(value);
			// console.log(`🔍 Filtering by location: ${value}`);
		}
	};

	// Handle status badge click
	const handleStatusBadgeClick = (status: string) => {
		// console.log(`🏷️ Status badge clicked: ${status}`);
		setFilterStatus(status);
		// Scroll to top to see the filter effect
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const filteredJobs = jobs.filter((job) => {
		const statusMatch = filterStatus === "All" || job.status === filterStatus;
		const locationMatch =
			filterLocation === "All" || job.location.includes(filterLocation);
		return statusMatch && locationMatch;
	});

	const getUrgencyClass = (urgency: string) => {
		switch (urgency) {
			case "High":
				return "urgency-high";
			case "Medium":
				return "urgency-medium";
			case "Low":
				return "urgency-low";
			default:
				return "";
		}
	};

	const getStatusClass = (status: string) => {
		switch (status) {
			case "Open":
				return "status-open";
			case "In Progress":
				return "status-in-progress";
			case "Completed":
				return "status-completed";
			default:
				return "";
		}
	};

	// Handler for job action buttons (Place Bid / View Details)
	const handleJobAction = (jobId: string, action: string) => {
		// console.log(`${action} clicked for job ${jobId}`);
		const selectedJob = jobs.find((job) => job.id === jobId);

		if (action === "Place Bid") {
			// Update bid count immediately for user feedback
			setJobs((prevJobs) =>
				prevJobs.map((job) =>
					job.id === jobId
						? {
								...job,
								bidsCount: job.bidsCount + 1,
								lastUpdated: new Date().toISOString(),
						  }
						: job
				)
			);

			// Open escrow manager for creating escrow agreement
			if (selectedJob) {
				setSelectedJobForEscrow(selectedJob);
				setShowEscrowManager(true);
			}
		} else if (action === "View Details") {
			// For all users viewing job details, show escrow manager modal
			if (selectedJob) {
				setSelectedJobForEscrow(selectedJob);
				setShowEscrowManager(true);
			}
		}
	};

	return (
		<div className="page-container">
			<div className="page-header">
				<div className="page-header-content">
					<h1 className="page-title">🔍 Browse Jobs</h1>
					<p className="page-subtitle">
						Find automotive repair and maintenance jobs across Nigeria
					</p>
				</div>

				{/* Real-time status indicator - Status panel */}
				<div className="real-time-status">
					<div className="status-indicator">
						<div
							className={`status-dot ${
								isRealTimeEnabled ? "online" : "offline"
							}`}></div>
						<span className="status-text">
							{isRealTimeEnabled ? "Live Updates" : "Updates Paused"}
						</span>
					</div>
					<div className="last-update">Last update: {lastUpdateTime}</div>

					{/* Control buttons */}
					<div className="button-group">
						<button
							className="toggle-updates-btn button-clickable"
							onClick={(e) => {
								e.preventDefault();
								e.stopPropagation();
								setIsRealTimeEnabled(!isRealTimeEnabled);
							}}
							type="button">
							{isRealTimeEnabled ? "⏸️ Pause" : "▶️ Resume"}
						</button>
						<button
							className="toggle-updates-btn force-update-btn button-clickable"
							onClick={(e) => {
								e.preventDefault();
								e.stopPropagation();
								forceUpdate();
							}}
							type="button"
							title="Force update now">
							🔄 Update
						</button>
					</div>
					{newJobsCount > 0 && (
						<div
							className="new-jobs-notification clickable-element"
							onClick={(e) => {
								e.preventDefault();
								e.stopPropagation();
								clearNewJobsNotification();
							}}>
							🆕 {newJobsCount} new job{newJobsCount > 1 ? "s" : ""}!
						</div>
					)}
				</div>
			</div>

			{/* Payment Methods Section (Demo) */}
			<div className="payment-section">
				<div className="payment-section-header">
					<h2 className="payment-section-title">💳 Payment System Demo</h2>
					<button
						onClick={() => setShowPaymentMethods(!showPaymentMethods)}
						className={`payment-toggle-btn ${
							showPaymentMethods ? "show" : "hide"
						}`}>
						{showPaymentMethods
							? "Hide Payment Methods"
							: "Show Payment Methods"}
					</button>
				</div>

				{showPaymentMethods && (
					<div className="payment-methods-container">
						<PaymentMethods showAddButton={true} />
					</div>
				)}
			</div>

			{/* Filters */}
			<div className="filters-container">
				{(filterStatus !== "All" || filterLocation !== "All") && (
					<div className="filter-active">
						🔍 Active filters:
						{filterStatus !== "All" && ` Status: ${filterStatus}`}
						{filterLocation !== "All" && ` Location: ${filterLocation}`}
						<button
							className="clear-filters-btn"
							onClick={() => {
								setFilterStatus("All");
								setFilterLocation("All");
							}}>
							Clear All
						</button>
					</div>
				)}
				<div className="filter-group">
					<label className="filter-label">Status:</label>
					<select
						value={filterStatus}
						onChange={(e) => handleFilterChange("status", e.target.value)}
						title="Filter jobs by status"
						aria-label="Filter jobs by status"
						className="filter-select">
						<option value="All">All Status</option>
						<option value="Open">Open</option>
						<option value="In Progress">In Progress</option>
						<option value="Completed">Completed</option>
					</select>
				</div>

				<div className="filter-group">
					<label className="filter-label">Location:</label>
					<select
						value={filterLocation}
						onChange={(e) => handleFilterChange("location", e.target.value)}
						title="Filter jobs by location"
						aria-label="Filter jobs by location"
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
			</div>

			{/* Jobs Grid */}
			<div className="jobs-grid">
				{filteredJobs.map((job) => (
					<div
						key={job.id}
						className={`job-card ${job.isNew ? "new-job" : ""}`}>
						{job.isNew && <div className="new-job-badge">🆕 NEW</div>}

						<div className="job-header">
							<div className="job-content">
								<h3 className="job-title">{job.title}</h3>
								<p className="job-description">{job.description}</p>
							</div>
							<div className="job-badges">
								<span className={`badge ${getUrgencyClass(job.urgency)}`}>
									{job.urgency}
								</span>
								<span
									className={`badge ${getStatusClass(
										job.status
									)} clickable-badge clickable-element`}
									onClick={(e) => {
										e.preventDefault();
										e.stopPropagation();
										handleStatusBadgeClick(job.status);
									}}
									title={`Filter by ${job.status} jobs`}>
									{job.status}
								</span>
							</div>
						</div>

						{/* Progress bar for in-progress jobs */}
						{job.status === "In Progress" && job.progress !== undefined && (
							<div className="job-progress">
								<div className="progress-label">Progress: {job.progress}%</div>
								<div className="progress-bar">
									<div
										className="progress-fill"
										data-progress={job.progress}></div>
								</div>
							</div>
						)}

						<div className="job-details">
							<div className="job-detail-item">
								<span className="job-detail-label">💰 Budget: </span>
								<span className="job-detail-value budget">{job.budget}</span>
							</div>
							<div className="job-detail-item">
								<span className="job-detail-label">📍 Location: </span>
								<span className="job-detail-value">{job.location}</span>
							</div>
							<div className="job-detail-item">
								<span className="job-detail-label">🚗 Vehicle: </span>
								<span className="job-detail-value">{job.vehicleType}</span>
							</div>
							<div className="job-detail-item">
								<span className="job-detail-label">🕒 Posted: </span>
								<span className="job-detail-value">{job.postedDate}</span>
							</div>
							{/* Payment Status Information */}
							{job.paymentStatus && job.paymentStatus !== "Not Set" && (
								<div className="job-detail-item payment-info">
									<span className="job-detail-label">💳 Payment: </span>
									<span
										className={`payment-status ${job.paymentStatus
											.toLowerCase()
											.replace(/ /g, "-")}`}>
										{job.paymentStatus}
									</span>
								</div>
							)}
							{job.escrowAmount && (
								<div className="job-detail-item">
									<span className="job-detail-label">🔒 Escrow: </span>
									<span className="job-detail-value escrow-amount">
										{job.escrowAmount}
									</span>
								</div>
							)}
							{job.milestonesCount && job.milestonesCount > 0 && (
								<div className="job-detail-item">
									<span className="job-detail-label">🎯 Milestones: </span>
									<span className="job-detail-value milestone-count">
										{job.milestonesCount}
									</span>
								</div>
							)}
						</div>

						<div className="job-footer">
							<div className="job-bids">
								💼 {job.bidsCount} bid{job.bidsCount !== 1 ? "s" : ""} received
								{job.lastUpdated && (
									<span className="last-updated">
										• Updated {new Date(job.lastUpdated).toLocaleTimeString()}
									</span>
								)}
							</div>
							<button
								className="job-action-button"
								onClick={() =>
									handleJobAction(
										job.id,
										user?.role === "MECHANIC" ? "Place Bid" : "View Details"
									)
								}
								type="button">
								{user?.role === "MECHANIC" ? "Place Bid" : "View Details"}
							</button>
						</div>
					</div>
				))}
			</div>

			{filteredJobs.length === 0 && (
				<div className="no-results">
					<h3 className="no-results-title">No jobs found</h3>
					<p className="no-results-message">
						Try adjusting your filters to see more results.
					</p>
				</div>
			)}

			{/* Payment Methods Component - Conditionally rendered */}
			{showPaymentMethods && <PaymentMethods />}

			{/* Escrow Manager Modal - For job-specific escrow creation */}
			{showEscrowManager && selectedJobForEscrow && (
				<div
					className="modal-overlay"
					onClick={() => setShowEscrowManager(false)}>
					<div
						className="modal-content escrow-modal"
						onClick={(e) => e.stopPropagation()}>
						<div className="modal-header">
							<h2>Create Escrow Agreement</h2>
							<div className="job-context">
								<span className="job-title">{selectedJobForEscrow.title}</span>
								<span className="job-budget">
									{selectedJobForEscrow.budget}
								</span>
							</div>
							<button
								className="modal-close-btn"
								onClick={() => setShowEscrowManager(false)}
								aria-label="Close escrow manager">
								×
							</button>
						</div>
						<EscrowManager
							jobId={selectedJobForEscrow.id}
							jobTitle={selectedJobForEscrow.title}
							jobBudget={selectedJobForEscrow.budget}
							onEscrowCreated={(escrow) => {
								console.log("Escrow created:", escrow);
								// You can add additional logic here if needed
							}}
						/>
					</div>
				</div>
			)}
		</div>
	);
};
