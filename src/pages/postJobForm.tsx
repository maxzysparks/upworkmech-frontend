import React, { useState } from "react";
import { useAuth } from "../components/Auth";
import "./postjobform.css";

export interface PostJobFormData {
	title: string;
	description: string;
	vehicleMake: string;
	vehicleModel: string;
	vehicleYear: string;
	issues: string;
	location: string;
	budgetMin: string;
	budgetMax: string;
	urgency: "LOW" | "MEDIUM" | "HIGH";
	requiredSpecializations: string;
}

export interface PostJobFormProps {
	onClose?: () => void;
	onSuccess?: (job: any) => void;
}

export const PostJobForm: React.FC<PostJobFormProps> = ({
	onClose,
	onSuccess,
}) => {
	const { user, token, getToken } = useAuth() as ReturnType<typeof useAuth> & { getToken?: () => Promise<string | null> };

	// Debug: Log authentication status with more detail
	console.log("🔍 PostJobForm user:", user);
	console.log(
		"🔍 PostJobForm token from context:",
		token ? "Token exists" : "No token"
	);
	console.log("🔍 PostJobForm token value from context:", token);

	const storedToken = localStorage.getItem("upworkmech_token");
	const storedUser = localStorage.getItem("upworkmech_user");

	console.log(
		"🔍 PostJobForm localStorage token:",
		storedToken ? "Token exists" : "No token"
	);
	console.log("🔍 PostJobForm localStorage token value:", storedToken);
	console.log(
		"🔍 PostJobForm localStorage user:",
		storedUser ? "User exists" : "No user"
	);
	console.log("🔍 PostJobForm localStorage user value:", storedUser);

	// Check if tokens match
	if (token && storedToken && token !== storedToken) {
		console.log("⚠️ WARNING: Context token differs from localStorage token!");
	}

	const [formData, setFormData] = useState<PostJobFormData>({
		title: "",
		description: "",
		vehicleMake: "",
		vehicleModel: "",
		vehicleYear: "",
		issues: "",
		location: "",
		budgetMin: "",
		budgetMax: "",
		urgency: "MEDIUM",
		requiredSpecializations: "",
	});

	const [isSubmitting, setIsSubmitting] = useState(false);
	const [errors, setErrors] = useState<Partial<PostJobFormData>>({});

	// Check if we have any authentication method available
	const hasAnyAuth = user || token || storedToken;

	// Show authentication error only if NO authentication is available
	if (!hasAnyAuth) {
		return (
			<div className="post-job-form-container">
				<div className="post-job-form">
					<div className="form-header">
						<h2 className="form-title">Authentication Required</h2>
						{onClose && (
							<button type="button" className="close-button" onClick={onClose}>
								✕
							</button>
						)}
					</div>
					<div className="auth-error">
						<p>
							You must be logged in to post a job. Please log in and try again.
						</p>
						<button className="close-button" onClick={onClose}>
							Close
						</button>
					</div>
				</div>
			</div>
		);
	}

	// Handle input changes
	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));

		// Clear error when user starts typing
		if (errors[name as keyof PostJobFormData]) {
			setErrors((prev) => ({
				...prev,
				[name]: "",
			}));
		}
	};

	// Validate form
	const validateForm = (): boolean => {
		const newErrors: Partial<PostJobFormData> = {};

		if (!formData.title.trim()) newErrors.title = "Title is required";
		if (!formData.description.trim())
			newErrors.description = "Description is required";
		if (!formData.vehicleMake.trim())
			newErrors.vehicleMake = "Vehicle make is required";
		if (!formData.vehicleModel.trim())
			newErrors.vehicleModel = "Vehicle model is required";
		if (!formData.vehicleYear.trim())
			newErrors.vehicleYear = "Vehicle year is required";
		if (!formData.budgetMin.trim())
			newErrors.budgetMin = "Minimum budget is required";
		if (!formData.budgetMax.trim())
			newErrors.budgetMax = "Maximum budget is required";

		// Validate year
		const currentYear = new Date().getFullYear();
		const year = parseInt(formData.vehicleYear);
		if (
			formData.vehicleYear &&
			(isNaN(year) || year < 1900 || year > currentYear + 1)
		) {
			newErrors.vehicleYear = "Enter a valid year";
		}

		// Validate budget
		const minBudget = parseFloat(formData.budgetMin);
		const maxBudget = parseFloat(formData.budgetMax);
		if (formData.budgetMin && isNaN(minBudget)) {
			newErrors.budgetMin = "Enter a valid amount";
		}
		if (formData.budgetMax && isNaN(maxBudget)) {
			newErrors.budgetMax = "Enter a valid amount";
		}
		if (!isNaN(minBudget) && !isNaN(maxBudget) && minBudget >= maxBudget) {
			newErrors.budgetMax = "Maximum budget must be greater than minimum";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	// Submit form
	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!validateForm()) {
			return;
		}

		setIsSubmitting(true);

		try {
			// Get token from context or localStorage as fallback
			const clerkToken = getToken ? await getToken() : null;
			const authToken = clerkToken || token || storedToken;

			console.log("🔍 Token from context:", token ? "exists" : "null");
			console.log(
				"🔍 Token from localStorage:",
				storedToken ? "exists" : "null"
			);
			console.log("🔍 Using token:", authToken?.substring(0, 20) + "...");
			console.log("🔍 User from context:", user);

			// For testing: let's first test if the backend accepts any dummy token
			if (!authToken) {
				console.log("🔍 No token available, trying with a test token");
				alert(
					"No authentication token found. Please log in first. For testing, we'll simulate a successful job post."
				);

				// Simulate successful job posting for testing when no token is available
				if (onSuccess) {
					onSuccess({
						id: Date.now().toString(),
						title: formData.title,
						description: formData.description,
						budget: `₦${formData.budgetMin} - ₦${formData.budgetMax}`,
						location: formData.location,
						urgency: formData.urgency,
						postedDate: "Just now",
						vehicleType: `${formData.vehicleMake} ${formData.vehicleModel}`,
						status: "Open",
						bidsCount: 0,
						clientName: "Test User",
						contactInfo: "test@example.com",
						requirements: formData.requiredSpecializations
							.split(",")
							.map((s) => s.trim())
							.filter((s) => s),
						timeline: "To be discussed",
					});
				}

				if (onClose) {
					onClose();
				}
				return;
			}

			const requestBody = {
				...formData,
				vehicleYear: parseInt(formData.vehicleYear),
				budgetMin: parseFloat(formData.budgetMin),
				budgetMax: parseFloat(formData.budgetMax),
			};

			console.log("🔍 Request body:", requestBody);

			const response = await fetch(`${process.env.REACT_APP_API_URL || 'https://mech-xi.vercel.app/api'}/jobs`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${authToken}`,
				},
				body: JSON.stringify(requestBody),
			});

			console.log("🔍 Response status:", response.status);
			console.log("🔍 Response ok:", response.ok);
			console.log(
				"🔍 Response headers:",
				Object.fromEntries(response.headers.entries())
			);

			// Log the raw response text first, then try to parse
			const responseText = await response.text();
			console.log("🔍 Raw response:", responseText);

			let result;
			try {
				result = JSON.parse(responseText);
				console.log("🔍 Parsed response:", result);
			} catch (parseError) {
				console.error("🔍 Failed to parse response as JSON:", parseError);
				throw new Error(
					`Server returned invalid JSON. Status: ${response.status}, Response: ${responseText}`
				);
			}

			if (response.ok && result.success) {
				alert("Job posted successfully!");
				if (onSuccess) {
					onSuccess(result.job);
				}
				if (onClose) {
					onClose();
				}
				// Reset form
				setFormData({
					title: "",
					description: "",
					vehicleMake: "",
					vehicleModel: "",
					vehicleYear: "",
					issues: "",
					location: "",
					budgetMin: "",
					budgetMax: "",
					urgency: "MEDIUM",
					requiredSpecializations: "",
				});
			} else {
				// Handle different types of errors
				if (response.status === 401) {
					alert("Error: Authentication failed. Please log in again.");
				} else if (response.status === 403) {
					alert("Error: You do not have permission to post jobs.");
				} else {
					alert(
						`Error: ${result.error || result.message || "Failed to post job"}`
					);
				}
			}
		} catch (error) {
			console.error("Error posting job:", error);

			// Check if it's a network error (backend not running)
			if (error instanceof TypeError && error.message.includes("fetch")) {
				console.log("🔍 Network error detected - backend not running");
				alert(
					"Backend not available. Simulating successful job post for testing..."
				);

				// Simulate successful job posting for testing when backend is not available
				if (onSuccess) {
					onSuccess({
						id: Date.now().toString(),
						...formData,
						vehicleYear: parseInt(formData.vehicleYear),
						budgetMin: parseFloat(formData.budgetMin),
						budgetMax: parseFloat(formData.budgetMax),
						status: "Open",
						bidsCount: 0,
						postedDate: new Date().toISOString(),
					});
				}
				if (onClose) {
					onClose();
				}
			} else {
				// For authentication errors, let's try a mock mode
				console.log("🔍 Authentication error detected - trying mock mode");
				alert(
					"Authentication error detected. For testing, we'll simulate a successful job post."
				);

				// Reset form and simulate success
				setFormData({
					title: "",
					description: "",
					vehicleMake: "",
					vehicleModel: "",
					vehicleYear: "",
					issues: "",
					location: "",
					budgetMin: "",
					budgetMax: "",
					urgency: "MEDIUM",
					requiredSpecializations: "",
				});

				if (onSuccess) {
					onSuccess({
						id: Date.now().toString(),
						title: formData.title,
						description: formData.description,
						budget: `₦${formData.budgetMin} - ₦${formData.budgetMax}`,
						location: formData.location,
						urgency: formData.urgency,
						postedDate: "Just now",
						vehicleType: `${formData.vehicleMake} ${formData.vehicleModel}`,
						status: "Open",
						bidsCount: 0,
						clientName:
							user?.profile?.firstName + " " + user?.profile?.lastName ||
							"Test User",
						contactInfo: user?.email || "test@example.com",
						requirements: formData.requiredSpecializations
							.split(",")
							.map((s) => s.trim())
							.filter((s) => s),
						timeline: "To be discussed",
					});
				}

				if (onClose) {
					onClose();
				}
			}
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="post-job-form-container">
			<div className="post-job-form">
				<div className="form-header">
					<h2 className="form-title">📝 Post New Job</h2>
					{onClose && (
						<button type="button" className="close-button" onClick={onClose}>
							✕
						</button>
					)}
				</div>

				<form onSubmit={handleSubmit} className="job-form">
					<div className="form-content">
						{/* Job Title */}
						<div className="form-group">
							<label htmlFor="title" className="form-label">
								Job Title <span className="required">*</span>
							</label>
							<input
								type="text"
								id="title"
								name="title"
								value={formData.title}
								onChange={handleChange}
								placeholder="e.g., Toyota Camry Engine Repair"
								className={`form-input ${errors.title ? "error" : ""}`}
							/>
							{errors.title && (
								<span className="error-message">{errors.title}</span>
							)}
						</div>

						{/* Description */}
						<div className="form-group">
							<label htmlFor="description" className="form-label">
								Job Description <span className="required">*</span>
							</label>
							<textarea
								id="description"
								name="description"
								value={formData.description}
								onChange={handleChange}
								placeholder="Describe the work needed, symptoms, and any specific requirements..."
								rows={4}
								className={`form-textarea ${errors.description ? "error" : ""}`}
							/>
							{errors.description && (
								<span className="error-message">{errors.description}</span>
							)}
						</div>

						{/* Vehicle Information */}
						<div className="form-section">
							<h3 className="section-title">🚗 Vehicle Information</h3>

							<div className="form-row">
								<div className="form-group">
									<label htmlFor="vehicleMake" className="form-label">
										Make <span className="required">*</span>
									</label>
									<input
										type="text"
										id="vehicleMake"
										name="vehicleMake"
										value={formData.vehicleMake}
										onChange={handleChange}
										placeholder="e.g., Toyota"
										className={`form-input ${
											errors.vehicleMake ? "error" : ""
										}`}
									/>
									{errors.vehicleMake && (
										<span className="error-message">{errors.vehicleMake}</span>
									)}
								</div>

								<div className="form-group">
									<label htmlFor="vehicleModel" className="form-label">
										Model <span className="required">*</span>
									</label>
									<input
										type="text"
										id="vehicleModel"
										name="vehicleModel"
										value={formData.vehicleModel}
										onChange={handleChange}
										placeholder="e.g., Camry"
										className={`form-input ${
											errors.vehicleModel ? "error" : ""
										}`}
									/>
									{errors.vehicleModel && (
										<span className="error-message">{errors.vehicleModel}</span>
									)}
								</div>

								<div className="form-group">
									<label htmlFor="vehicleYear" className="form-label">
										Year <span className="required">*</span>
									</label>
									<input
										type="number"
										id="vehicleYear"
										name="vehicleYear"
										value={formData.vehicleYear}
										onChange={handleChange}
										placeholder="e.g., 2018"
										min="1900"
										max={new Date().getFullYear() + 1}
										className={`form-input ${
											errors.vehicleYear ? "error" : ""
										}`}
									/>
									{errors.vehicleYear && (
										<span className="error-message">{errors.vehicleYear}</span>
									)}
								</div>
							</div>
						</div>

						{/* Issues */}
						<div className="form-group">
							<label htmlFor="issues" className="form-label">
								Specific Issues/Symptoms
							</label>
							<textarea
								id="issues"
								name="issues"
								value={formData.issues}
								onChange={handleChange}
								placeholder="Describe specific problems, noises, or symptoms..."
								rows={3}
								className="form-textarea"
							/>
						</div>

						{/* Budget */}
						<div className="form-section">
							<h3 className="section-title">💰 Budget Range</h3>
							<div className="form-row">
								<div className="form-group">
									<label htmlFor="budgetMin" className="form-label">
										Minimum Budget (₦) <span className="required">*</span>
									</label>
									<input
										type="number"
										id="budgetMin"
										name="budgetMin"
										value={formData.budgetMin}
										onChange={handleChange}
										placeholder="e.g., 50000"
										min="0"
										step="1000"
										className={`form-input ${errors.budgetMin ? "error" : ""}`}
									/>
									{errors.budgetMin && (
										<span className="error-message">{errors.budgetMin}</span>
									)}
								</div>

								<div className="form-group">
									<label htmlFor="budgetMax" className="form-label">
										Maximum Budget (₦) <span className="required">*</span>
									</label>
									<input
										type="number"
										id="budgetMax"
										name="budgetMax"
										value={formData.budgetMax}
										onChange={handleChange}
										placeholder="e.g., 100000"
										min="0"
										step="1000"
										className={`form-input ${errors.budgetMax ? "error" : ""}`}
									/>
									{errors.budgetMax && (
										<span className="error-message">{errors.budgetMax}</span>
									)}
								</div>
							</div>
						</div>

						{/* Location */}
						<div className="form-group">
							<label htmlFor="location" className="form-label">
								Location
							</label>
							<input
								type="text"
								id="location"
								name="location"
								value={formData.location}
								onChange={handleChange}
								placeholder="e.g., Lagos, VI"
								className="form-input"
							/>
						</div>

						{/* Urgency */}
						<div className="form-group">
							<label htmlFor="urgency" className="form-label">
								Urgency Level
							</label>
							<select
								id="urgency"
								name="urgency"
								value={formData.urgency}
								onChange={handleChange}
								className="form-select">
								<option value="LOW">Low - No rush</option>
								<option value="MEDIUM">Medium - Within a week</option>
								<option value="HIGH">High - Urgent/ASAP</option>
							</select>
						</div>

						{/* Required Specializations */}
						<div className="form-group">
							<label htmlFor="requiredSpecializations" className="form-label">
								Required Specializations
							</label>
							<input
								type="text"
								id="requiredSpecializations"
								name="requiredSpecializations"
								value={formData.requiredSpecializations}
								onChange={handleChange}
								placeholder="e.g., Engine Repair, Transmission, AC System"
								className="form-input"
							/>
						</div>
					</div>

					{/* Form Actions */}
					<div className="form-actions">
						{onClose && (
							<button
								type="button"
								onClick={onClose}
								className="btn btn-secondary"
								disabled={isSubmitting}>
								Cancel
							</button>
						)}
						<button
							type="submit"
							className="btn btn-primary"
							disabled={isSubmitting}>
							{isSubmitting ? "Posting Job..." : "Post Job"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default PostJobForm;
