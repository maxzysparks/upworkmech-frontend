import React, { useState } from "react";
import { useAuth } from "../Auth"; // ✅ Import from Auth component which has AuthProvider
import { PostJobForm } from "../../pages/postJobForm"; // ✅ Correct path to your postJobForm
import { Modal } from "../ui/Modal";
import "./JobsPage.css";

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
	clientName: string;
	contactInfo: string;
	requirements: string[];
	timeline: string;
}

// Sample Data with more Nigerian states
const SAMPLE_JOBS: Job[] = [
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
		status: "Open",
		bidsCount: 8,
		clientName: "Adebayo Johnson",
		contactInfo: "adebayo.j@email.com | +234 803 123 4567",
		requirements: [
			"ASE Certification",
			"5+ years experience",
			"Own tools",
			"Valid ID",
		],
		timeline: "2-3 days",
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
		status: "Open",
		bidsCount: 12,
		clientName: "Fatima Ibrahim",
		contactInfo: "fatima.ibrahim@email.com | +234 701 987 6543",
		requirements: ["AC specialist", "Mercedes experience", "Diagnostic tools"],
		timeline: "1-2 days",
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
		clientName: "Chukwudi Okafor",
		contactInfo: "chukwudi.okafor@email.com | +234 813 456 7890",
		requirements: [
			"Brake specialist",
			"Quality parts guarantee",
			"2+ years experience",
		],
		timeline: "1 day",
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
		clientName: "Hauwa Mohammed",
		contactInfo: "hauwa.mohammed@email.com | +234 706 234 5678",
		requirements: [
			"Transmission specialist",
			"VW experience",
			"Warranty on work",
		],
		timeline: "3-5 days",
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
		clientName: "Samuel Osei",
		contactInfo: "samuel.osei@email.com | +234 802 345 6789",
		requirements: ["Basic maintenance", "Quality oil", "Service checklist"],
		timeline: "Same day",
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
		clientName: "Funmilayo Adeyemi",
		contactInfo: "funmi.adeyemi@email.com | +234 805 567 8901",
		requirements: [
			"Suspension specialist",
			"Alignment equipment",
			"Quality parts",
		],
		timeline: "2-3 days",
	},
];

// Jobs Page Component
export const JobsPage: React.FC = () => {
	console.log("🔍 JobsPage component is rendering");

	const [filterStatus, setFilterStatus] = useState<string>("All");
	const [filterLocation, setFilterLocation] = useState<string>("All");
	const [showPostJobForm, setShowPostJobForm] = useState(false);
	const [selectedJob, setSelectedJob] = useState<Job | null>(null);
	const [showBidModal, setShowBidModal] = useState(false);
	const [bidAmount, setBidAmount] = useState("");
	const [bidTimeframe, setBidTimeframe] = useState("");
	const [bidMessage, setBidMessage] = useState("");
	const { user } = useAuth();

	// Debug: Add console log to check authentication status
	console.log("🔍 JobsPage user:", user);

	console.log("🔍 JobsPage state:", {
		filterStatus,
		filterLocation,
		showPostJobForm,
	});
	console.log("🔍 User from useAuth:", user);

	const filteredJobs = SAMPLE_JOBS.filter((job) => {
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

	// Handler function for Post New Job button
	const handlePostJob = () => {
		console.log("=== POST JOB BUTTON CLICKED ===");
		console.log("showPostJobForm before:", showPostJobForm);
		setShowPostJobForm(true);
		console.log("setShowPostJobForm(true) called");
	};

	// Handler for when job is successfully posted
	const handleJobPosted = (newJob: any) => {
		console.log("New job posted:", newJob);
		setShowPostJobForm(false);
		// Optionally refresh the page or update the jobs list
		// window.location.reload(); // Simple approach
	};

	// Handler for closing the form
	const handleCloseForm = () => {
		setShowPostJobForm(false);
	};

	// Handler for job action buttons (Place Bid / View Details)
	const handleJobAction = (jobId: string, action: string) => {
		console.log(`${action} clicked for job ${jobId}`);
		if (action === "View Details") {
			const job = SAMPLE_JOBS.find((job) => job.id === jobId);
			setSelectedJob(job || null);
		} else if (action === "Place Bid") {
			const job = SAMPLE_JOBS.find((job) => job.id === jobId);
			setSelectedJob(job || null);
			setShowBidModal(true);
		}
	};

	// Handler for submitting a bid
	const handleSubmitBid = () => {
		if (!selectedJob || !bidAmount.trim() || !bidTimeframe.trim()) {
			alert("Please fill in all required fields");
			return;
		}

		// Here you would typically send the bid to your backend
		console.log("Submitting bid:", {
			jobId: selectedJob.id,
			amount: bidAmount,
			timeframe: bidTimeframe,
			message: bidMessage,
		});

		alert(`Bid submitted successfully for ${selectedJob.title}!`);

		// Reset form and close modals
		setBidAmount("");
		setBidTimeframe("");
		setBidMessage("");
		setShowBidModal(false);
		setSelectedJob(null);
	};

	return (
		<div className="page-container">
			<div className="page-header">
				<h1 className="page-title">🔍 Browse Jobs</h1>
				<p className="page-subtitle">
					Find automotive repair and maintenance jobs across Nigeria
				</p>
			</div>

			{/* Post Job Form Modal */}
			{showPostJobForm && (
				<PostJobForm onClose={handleCloseForm} onSuccess={handleJobPosted} />
			)}

			{/* Job Details Modal */}
			{selectedJob && !showBidModal && (
				<Modal
					isOpen={!!selectedJob}
					onClose={() => setSelectedJob(null)}
					title="Job Details"
					size="lg">
					<div className="modal-content">
						<h2 className="modal-title">{selectedJob.title}</h2>
						<div className="job-detail-section">
							<p className="modal-description">
								<strong>Description:</strong> {selectedJob.description}
							</p>
							<p className="modal-budget">
								<strong>Budget:</strong> {selectedJob.budget}
							</p>
							<p className="modal-location">
								<strong>Location:</strong> {selectedJob.location}
							</p>
							<p className="modal-timeline">
								<strong>Timeline:</strong> {selectedJob.timeline}
							</p>
							<p className="modal-vehicle">
								<strong>Vehicle Type:</strong> {selectedJob.vehicleType}
							</p>
							<p className="modal-client">
								<strong>Client:</strong> {selectedJob.clientName}
							</p>
							<p className="modal-contact">
								<strong>Contact:</strong> {selectedJob.contactInfo}
							</p>
							<div className="modal-requirements">
								<strong>Requirements:</strong>
								<ul>
									{selectedJob.requirements.map((req, index) => (
										<li key={index}>{req}</li>
									))}
								</ul>
							</div>
						</div>
						<div className="modal-actions">
							{user?.role === "MECHANIC" && (
								<button
									className="modal-action-button primary"
									onClick={() => setShowBidModal(true)}>
									Place Bid
								</button>
							)}
							<button
								className="modal-action-button secondary"
								onClick={() => setSelectedJob(null)}>
								Close
							</button>
						</div>
					</div>
				</Modal>
			)}

			{/* Place Bid Modal */}
			{selectedJob && showBidModal && (
				<Modal
					isOpen={showBidModal}
					onClose={() => {
						setShowBidModal(false);
						setSelectedJob(null);
						setBidAmount("");
						setBidTimeframe("");
						setBidMessage("");
					}}
					title="Place Your Bid"
					size="md">
					<div className="bid-modal-content">
						<h3>Bidding on: {selectedJob.title}</h3>
						<p className="job-budget">Budget: {selectedJob.budget}</p>

						<div className="bid-form">
							<div className="form-group">
								<label htmlFor="bidAmount">Your Bid Amount (₦) *</label>
								<input
									id="bidAmount"
									type="text"
									placeholder="e.g., ₦150,000"
									value={bidAmount}
									onChange={(e) => setBidAmount(e.target.value)}
									className="form-input"
									required
								/>
							</div>

							<div className="form-group">
								<label htmlFor="bidTimeframe">Completion Timeframe *</label>
								<select
									id="bidTimeframe"
									value={bidTimeframe}
									onChange={(e) => setBidTimeframe(e.target.value)}
									className="form-select"
									required>
									<option value="">Select timeframe</option>
									<option value="Same day">Same day</option>
									<option value="1-2 days">1-2 days</option>
									<option value="3-5 days">3-5 days</option>
									<option value="1 week">1 week</option>
									<option value="2 weeks">2 weeks</option>
									<option value="1 month">1 month</option>
								</select>
							</div>

							<div className="form-group">
								<label htmlFor="bidMessage">Additional Message</label>
								<textarea
									id="bidMessage"
									placeholder="Tell the client why you're the right choice for this job..."
									value={bidMessage}
									onChange={(e) => setBidMessage(e.target.value)}
									className="form-textarea"
									rows={4}
								/>
							</div>
						</div>

						<div className="modal-actions">
							<button
								className="modal-action-button primary"
								onClick={handleSubmitBid}>
								Submit Bid
							</button>
							<button
								className="modal-action-button secondary"
								onClick={() => {
									setShowBidModal(false);
									setSelectedJob(null);
									setBidAmount("");
									setBidTimeframe("");
									setBidMessage("");
								}}>
								Cancel
							</button>
						</div>
					</div>
				</Modal>
			)}

			{/* Filters */}
			<div className="filters-container">
				<div className="filter-group">
					<label className="filter-label">Status:</label>
					<select
						value={filterStatus}
						onChange={(e) => setFilterStatus(e.target.value)}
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
						onChange={(e) => setFilterLocation(e.target.value)}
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

				{/* Show button for all users for testing */}
				{true && (
					<div className="post-job-container">
						<button
							className="post-job-button"
							onClick={handlePostJob}
							type="button">
							📝 Post New Job
						</button>
					</div>
				)}
			</div>

			{/* Jobs Grid */}
			<div className="jobs-grid">
				{filteredJobs.map((job) => (
					<div key={job.id} className="job-card">
						<div className="job-header">
							<div className="job-content">
								<h3 className="job-title">{job.title}</h3>
								<p className="job-description">{job.description}</p>
							</div>
							<div className="job-badges">
								<span className={`badge ${getUrgencyClass(job.urgency)}`}>
									{job.urgency}
								</span>
								<span className={`badge ${getStatusClass(job.status)}`}>
									{job.status}
								</span>
							</div>
						</div>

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
						</div>

						<div className="job-footer">
							<div className="job-bids">💼 {job.bidsCount} bids received</div>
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
		</div>
	);
};
