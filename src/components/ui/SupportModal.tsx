import React, { useState } from "react";
import { Modal } from "./Modal";
import "./SupportModal.css";

// Support Modal Component
interface SupportModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({
	isOpen,
	onClose,
}) => {
	const [activeTab, setActiveTab] = useState("help");
	const [ticketForm, setTicketForm] = useState({
		subject: "",
		category: "general",
		priority: "medium",
		description: "",
	});

	if (!isOpen) return null;

	const handleSubmitTicket = () => {
		if (!ticketForm.subject || !ticketForm.description) {
			alert("Please fill in all required fields!");
			return;
		}

		alert(
			`Support ticket submitted successfully!\n\nTicket ID: SUP-${Date.now()}\nSubject: ${
				ticketForm.subject
			}\n\nOur team will respond within 24 hours.`
		);
		setTicketForm({
			subject: "",
			category: "general",
			priority: "medium",
			description: "",
		});
		onClose();
	};

	const footerActions = (
		<div className="support-actions">
			<button
				onClick={() => window.open("mailto:support@upworkmech.ng")}
				className="btn-secondary">
				📧 Email Support
			</button>
			<button
				onClick={() => window.open("tel:+2348001234567")}
				className="btn-secondary">
				📞 Call Support
			</button>
			<button onClick={onClose} className="btn-primary">
				Close
			</button>
		</div>
	);

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title="🎧 Support Center"
			size="wide"
			position="center"
			contentClassName="support-modal-container"
			footer={footerActions}>
			<div className="support-modal">
				<div className="support-tabs">
					<button
						className={`tab ${activeTab === "help" ? "active" : ""}`}
						onClick={() => setActiveTab("help")}>
						📚 Help & FAQ
					</button>
					<button
						className={`tab ${activeTab === "contact" ? "active" : ""}`}
						onClick={() => setActiveTab("contact")}>
						📧 Contact Us
					</button>
					<button
						className={`tab ${activeTab === "ticket" ? "active" : ""}`}
						onClick={() => setActiveTab("ticket")}>
						🎫 Submit Ticket
					</button>
					<button
						className={`tab ${activeTab === "status" ? "active" : ""}`}
						onClick={() => setActiveTab("status")}>
						📊 Service Status
					</button>
				</div>

				<div className="support-content">
					{activeTab === "help" && (
						<div className="help-section">
							<h3>🔍 Frequently Asked Questions</h3>

							<div className="faq-category">
								<h4>💰 Payments & Billing</h4>
								<div className="faq-item">
									<strong>How do I get paid?</strong>
									<p>
										Payments are processed within 24-48 hours after job
										completion. We support bank transfers and mobile money.
									</p>
								</div>
								<div className="faq-item">
									<strong>What are the service fees?</strong>
									<p>
										We charge a 5% service fee on completed jobs. This covers
										platform maintenance and support.
									</p>
								</div>
							</div>

							<div className="faq-category">
								<h4>🔧 For Mechanics</h4>
								<div className="faq-item">
									<strong>How do I bid on jobs?</strong>
									<p>
										Browse available jobs, click "Place Bid", enter your price
										and timeline, then submit your proposal.
									</p>
								</div>
								<div className="faq-item">
									<strong>How do I verify my credentials?</strong>
									<p>
										Go to your profile settings and upload your certification
										documents for verification.
									</p>
								</div>
							</div>

							<div className="faq-category">
								<h4>👥 For Clients</h4>
								<div className="faq-item">
									<strong>How do I post a job?</strong>
									<p>
										Click "Post Job", fill in the details about your vehicle
										issue, set your budget, and publish.
									</p>
								</div>
								<div className="faq-item">
									<strong>How do I choose the right mechanic?</strong>
									<p>
										Review mechanic profiles, ratings, past work, and compare
										bids before making your selection.
									</p>
								</div>
							</div>
						</div>
					)}

					{activeTab === "contact" && (
						<div className="contact-section">
							<h3>📞 Get in Touch</h3>

							<div className="contact-methods">
								<div className="contact-method">
									<div className="contact-icon">📧</div>
									<div className="contact-info">
										<h4>Email Support</h4>
										<p>support@upworkmech.ng</p>
										<span className="response-time">
											Response within 2-4 hours
										</span>
									</div>
								</div>

								<div className="contact-method">
									<div className="contact-icon">📱</div>
									<div className="contact-info">
										<h4>WhatsApp Support</h4>
										<p>+234 (0) 800 UPWORK</p>
										<span className="response-time">Available 24/7</span>
									</div>
								</div>

								<div className="contact-method">
									<div className="contact-icon">💬</div>
									<div className="contact-info">
										<h4>Live Chat</h4>
										<p>Chat with our support team</p>
										<span className="response-time">
											Average response: 3 minutes
										</span>
									</div>
								</div>

								<div className="contact-method">
									<div className="contact-icon">🏢</div>
									<div className="contact-info">
										<h4>Office Address</h4>
										<p>
											123 Tech Avenue, Victoria Island
											<br />
											Lagos, Nigeria
										</p>
										<span className="response-time">Mon-Fri: 9AM-6PM</span>
									</div>
								</div>
							</div>
						</div>
					)}

					{activeTab === "ticket" && (
						<div className="ticket-section">
							<h3>🎫 Submit Support Ticket</h3>

							<div className="ticket-form">
								<div className="form-group">
									<label>Subject *</label>
									<input
										type="text"
										value={ticketForm.subject}
										onChange={(e) =>
											setTicketForm({ ...ticketForm, subject: e.target.value })
										}
										placeholder="Brief description of your issue"
										className="form-input"
									/>
								</div>

								<div className="form-row">
									<div className="form-group">
										<label>Category</label>
										<select
											value={ticketForm.category}
											onChange={(e) =>
												setTicketForm({
													...ticketForm,
													category: e.target.value,
												})
											}
											className="form-select"
											title="Select issue category"
											aria-label="Select issue category">
											<option value="general">General Support</option>
											<option value="technical">Technical Issue</option>
											<option value="billing">Billing & Payments</option>
											<option value="account">Account Management</option>
											<option value="job">Job Related</option>
											<option value="feature">Feature Request</option>
										</select>
									</div>

									<div className="form-group">
										<label>Priority</label>
										<select
											value={ticketForm.priority}
											onChange={(e) =>
												setTicketForm({
													...ticketForm,
													priority: e.target.value,
												})
											}
											className="form-select"
											title="Select priority level"
											aria-label="Select priority level">
											<option value="low">Low</option>
											<option value="medium">Medium</option>
											<option value="high">High</option>
											<option value="urgent">Urgent</option>
										</select>
									</div>
								</div>

								<div className="form-group">
									<label>Description *</label>
									<textarea
										value={ticketForm.description}
										onChange={(e) =>
											setTicketForm({
												...ticketForm,
												description: e.target.value,
											})
										}
										placeholder="Please provide detailed information about your issue..."
										className="form-textarea"
										rows={5}
									/>
								</div>

								<div className="form-actions">
									<button onClick={handleSubmitTicket} className="btn-primary">
										Submit Ticket
									</button>
									<button onClick={onClose} className="btn-secondary">
										Cancel
									</button>
								</div>
							</div>
						</div>
					)}

					{activeTab === "status" && (
						<div className="status-section">
							<h3>📊 Service Status</h3>

							<div className="status-overview">
								<div className="status-indicator operational">
									<div className="status-dot"></div>
									<span>All Systems Operational</span>
								</div>
							</div>

							<div className="service-statuses">
								<div className="service-status">
									<div className="service-info">
										<h4>🌐 Website & App</h4>
										<span className="status operational">Operational</span>
									</div>
									<div className="status-details">
										<span>Response time: 120ms</span>
									</div>
								</div>

								<div className="service-status">
									<div className="service-info">
										<h4>💳 Payment Processing</h4>
										<span className="status operational">Operational</span>
									</div>
									<div className="status-details">
										<span>Processing normally</span>
									</div>
								</div>

								<div className="service-status">
									<div className="service-info">
										<h4>📱 SMS Notifications</h4>
										<span className="status operational">Operational</span>
									</div>
									<div className="status-details">
										<span>Delivery rate: 99.8%</span>
									</div>
								</div>

								<div className="service-status">
									<div className="service-info">
										<h4>📧 Email System</h4>
										<span className="status operational">Operational</span>
									</div>
									<div className="status-details">
										<span>Delivery rate: 99.9%</span>
									</div>
								</div>
							</div>

							<div className="maintenance-schedule">
								<h4>🔧 Scheduled Maintenance</h4>
								<p>No scheduled maintenance at this time.</p>
								<p className="next-maintenance">
									Next maintenance window: Sunday, July 7th, 2:00 AM - 4:00 AM
									WAT
								</p>
							</div>
						</div>
					)}
				</div>
			</div>
		</Modal>
	);
};
