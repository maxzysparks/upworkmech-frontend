import React, { useState } from "react";
import { useClerkAuthContext } from "../../context/ClerkAuthContext";
import { Modal } from "./Modal";
import {
	User,
	Mail,
	Phone,
	MapPin,
	Bell,
	Shield,
	Eye,
	EyeOff,
	Save,
	Camera,
	Check,
	AlertCircle,
	Globe,
	Palette,
} from "lucide-react";
import "./SettingsModal.css";

// Settings Modal Component
interface SettingsModalProps {
	isOpen: boolean;
	onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
	isOpen,
	onClose,
}) => {
	const { user } = useClerkAuthContext();
	const [activeTab, setActiveTab] = useState("profile");
	const [showPassword, setShowPassword] = useState({
		current: false,
		new: false,
		confirm: false,
	});
	const [formData, setFormData] = useState({
		firstName: user?.firstName || "",
		lastName: user?.lastName || "",
		phone: user?.phone || "",
		location: "",
		currentPassword: "",
		newPassword: "",
		confirmPassword: "",
		emailNotifications: true,
		smsNotifications: true,
		marketingEmails: false,
		chatNotifications: true,
		twoFactorAuth: false,
		// New preferences
		language: "English",
		theme: "Light",
		timezone: "UTC-5 (Eastern)",
		currency: "USD",
		autoSave: true,
		compactMode: false,
	});

	const [saveStatus, setSaveStatus] = useState<
		"idle" | "saving" | "saved" | "error"
	>("idle");

	if (!isOpen) return null;

	const handleSave = async () => {
		setSaveStatus("saving");
		try {
			// Here you would typically validate and save the form data
			console.log("Saving settings:", formData);

			// Simulate API call
			await new Promise((resolve) => setTimeout(resolve, 1000));

			setSaveStatus("saved");

			// Reset save status after showing success
			setTimeout(() => {
				setSaveStatus("idle");
			}, 2000);
		} catch (error) {
			setSaveStatus("error");
			setTimeout(() => {
				setSaveStatus("idle");
			}, 3000);
		}
	};

	const footerActions = (
		<div className="modal-footer">
			<button onClick={onClose} className="btn-secondary">
				Cancel
			</button>
			<button
				onClick={handleSave}
				className={`btn-primary ${saveStatus === "saving" ? "saving" : ""} ${
					saveStatus === "saved" ? "saved" : ""
				} ${saveStatus === "error" ? "error" : ""}`}
				disabled={saveStatus === "saving"}>
				{saveStatus === "saving" ? (
					<>
						<div className="spinner" />
						Saving...
					</>
				) : saveStatus === "saved" ? (
					<>
						<Check size={16} />
						Saved!
					</>
				) : saveStatus === "error" ? (
					<>
						<AlertCircle size={16} />
						Error
					</>
				) : (
					<>
						<Save size={16} />
						Save Changes
					</>
				)}
			</button>
		</div>
	);

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title="⚙️ Settings"
			size="wide"
			position="center"
			contentClassName="settings-modal"
			footer={footerActions}>
			<div className="settings-tabs">
				<button
					className={`tab ${activeTab === "profile" ? "active" : ""}`}
					onClick={() => setActiveTab("profile")}>
					<User size={18} />
					<span>Profile</span>
				</button>
				<button
					className={`tab ${activeTab === "notifications" ? "active" : ""}`}
					onClick={() => setActiveTab("notifications")}>
					<Bell size={18} />
					<span>Notifications</span>
				</button>
				<button
					className={`tab ${activeTab === "security" ? "active" : ""}`}
					onClick={() => setActiveTab("security")}>
					<Shield size={18} />
					<span>Security</span>
				</button>
				<button
					className={`tab ${activeTab === "preferences" ? "active" : ""}`}
					onClick={() => setActiveTab("preferences")}>
					<Palette size={18} />
					<span>Preferences</span>
				</button>
			</div>

			<div className="modal-body">
				{activeTab === "profile" && (
					<div className="settings-section">
						<div className="section-header">
							<h3>Profile Information</h3>
							<p className="section-description">
								Update your personal information and preferences
							</p>
						</div>

						{/* Profile Picture Section */}
						<div className="profile-picture-section">
							<div className="profile-picture">
								{user?.avatar ? (
									<img src={user.avatar} alt="Profile" />
								) : (
									<div className="avatar-placeholder">
										<User size={40} />
									</div>
								)}
							</div>
							<button className="change-picture-btn">
								<Camera size={16} />
								Change Picture
							</button>
						</div>

						<div className="form-grid">
							<div className="form-group">
								<label htmlFor="email">
									<Mail size={16} />
									Email Address
								</label>
								<input
									id="email"
									type="email"
									value={user?.email || ""}
									disabled
									className="disabled-input"
									title="Email address cannot be changed"
								/>
								<span className="field-note">Email cannot be changed</span>
							</div>

							<div className="form-group">
								<label htmlFor="role">
									<User size={16} />
									Account Type
								</label>
								<input
									id="role"
									type="text"
									value={user?.role || ""}
									disabled
									className="disabled-input"
									title="Account type cannot be changed"
								/>
							</div>

							<div className="form-group">
								<label htmlFor="firstName">
									<User size={16} />
									First Name
								</label>
								<input
									id="firstName"
									type="text"
									value={formData.firstName}
									onChange={(e) =>
										setFormData({ ...formData, firstName: e.target.value })
									}
									placeholder="Enter your first name"
								/>
							</div>

							<div className="form-group">
								<label htmlFor="lastName">
									<User size={16} />
									Last Name
								</label>
								<input
									id="lastName"
									type="text"
									value={formData.lastName}
									onChange={(e) =>
										setFormData({ ...formData, lastName: e.target.value })
									}
									placeholder="Enter your last name"
								/>
							</div>

							<div className="form-group">
								<label htmlFor="phone">
									<Phone size={16} />
									Phone Number
								</label>
								<input
									id="phone"
									type="tel"
									value={formData.phone}
									onChange={(e) =>
										setFormData({ ...formData, phone: e.target.value })
									}
									placeholder="Enter your phone number"
								/>
							</div>

							<div className="form-group">
								<label htmlFor="location">
									<MapPin size={16} />
									Location
								</label>
								<input
									id="location"
									type="text"
									value={formData.location}
									onChange={(e) =>
										setFormData({ ...formData, location: e.target.value })
									}
									placeholder="Enter your location"
								/>
							</div>
						</div>
					</div>
				)}

				{activeTab === "notifications" && (
					<div className="settings-section">
						<div className="section-header">
							<h3>Notification Preferences</h3>
							<p className="section-description">
								Choose how you want to be notified about important updates
							</p>
						</div>

						<div className="notification-groups">
							<div className="notification-group">
								<h4>Job Notifications</h4>
								<div className="toggle-group">
									<label className="toggle-label">
										<span className="toggle-info">
											<strong>Email notifications for new jobs</strong>
											<span className="toggle-description">
												Receive emails when new job opportunities match your
												skills
											</span>
										</span>
										<div className="toggle-switch">
											<input
												type="checkbox"
												checked={formData.emailNotifications}
												onChange={(e) =>
													setFormData({
														...formData,
														emailNotifications: e.target.checked,
													})
												}
											/>
											<span className="toggle-slider"></span>
										</div>
									</label>

									<label className="toggle-label">
										<span className="toggle-info">
											<strong>SMS alerts for urgent updates</strong>
											<span className="toggle-description">
												Get text messages for time-sensitive notifications
											</span>
										</span>
										<div className="toggle-switch">
											<input
												type="checkbox"
												checked={formData.smsNotifications}
												onChange={(e) =>
													setFormData({
														...formData,
														smsNotifications: e.target.checked,
													})
												}
											/>
											<span className="toggle-slider"></span>
										</div>
									</label>
								</div>
							</div>

							<div className="notification-group">
								<h4>Communication</h4>
								<div className="toggle-group">
									<label className="toggle-label">
										<span className="toggle-info">
											<strong>Chat message notifications</strong>
											<span className="toggle-description">
												Get notified when you receive new messages
											</span>
										</span>
										<div className="toggle-switch">
											<input
												type="checkbox"
												checked={formData.chatNotifications}
												onChange={(e) =>
													setFormData({
														...formData,
														chatNotifications: e.target.checked,
													})
												}
											/>
											<span className="toggle-slider"></span>
										</div>
									</label>
								</div>
							</div>

							<div className="notification-group">
								<h4>Marketing</h4>
								<div className="toggle-group">
									<label className="toggle-label">
										<span className="toggle-info">
											<strong>Marketing communications</strong>
											<span className="toggle-description">
												Receive updates about new features and promotions
											</span>
										</span>
										<div className="toggle-switch">
											<input
												type="checkbox"
												checked={formData.marketingEmails}
												onChange={(e) =>
													setFormData({
														...formData,
														marketingEmails: e.target.checked,
													})
												}
											/>
											<span className="toggle-slider"></span>
										</div>
									</label>
								</div>
							</div>
						</div>
					</div>
				)}

				{activeTab === "security" && (
					<div className="settings-section">
						<div className="section-header">
							<h3>Security Settings</h3>
							<p className="section-description">
								Manage your password and security preferences
							</p>
						</div>

						<div className="security-groups">
							<div className="security-group">
								<h4>Change Password</h4>
								<div className="form-grid">
									<div className="form-group">
										<label htmlFor="currentPassword">
											<Shield size={16} />
											Current Password
										</label>
										<div className="password-input">
											<input
												id="currentPassword"
												type={showPassword.current ? "text" : "password"}
												value={formData.currentPassword}
												onChange={(e) =>
													setFormData({
														...formData,
														currentPassword: e.target.value,
													})
												}
												placeholder="Enter current password"
											/>
											<button
												type="button"
												className="password-toggle"
												onClick={() =>
													setShowPassword({
														...showPassword,
														current: !showPassword.current,
													})
												}>
												{showPassword.current ? (
													<EyeOff size={16} />
												) : (
													<Eye size={16} />
												)}
											</button>
										</div>
									</div>

									<div className="form-group">
										<label htmlFor="newPassword">
											<Shield size={16} />
											New Password
										</label>
										<div className="password-input">
											<input
												id="newPassword"
												type={showPassword.new ? "text" : "password"}
												value={formData.newPassword}
												onChange={(e) =>
													setFormData({
														...formData,
														newPassword: e.target.value,
													})
												}
												placeholder="Enter new password"
											/>
											<button
												type="button"
												className="password-toggle"
												onClick={() =>
													setShowPassword({
														...showPassword,
														new: !showPassword.new,
													})
												}>
												{showPassword.new ? (
													<EyeOff size={16} />
												) : (
													<Eye size={16} />
												)}
											</button>
										</div>
									</div>

									<div className="form-group">
										<label htmlFor="confirmPassword">
											<Shield size={16} />
											Confirm New Password
										</label>
										<div className="password-input">
											<input
												id="confirmPassword"
												type={showPassword.confirm ? "text" : "password"}
												value={formData.confirmPassword}
												onChange={(e) =>
													setFormData({
														...formData,
														confirmPassword: e.target.value,
													})
												}
												placeholder="Confirm new password"
											/>
											<button
												type="button"
												className="password-toggle"
												onClick={() =>
													setShowPassword({
														...showPassword,
														confirm: !showPassword.confirm,
													})
												}>
												{showPassword.confirm ? (
													<EyeOff size={16} />
												) : (
													<Eye size={16} />
												)}
											</button>
										</div>
									</div>
								</div>
							</div>

							<div className="security-group">
								<h4>Two-Factor Authentication</h4>
								<div className="toggle-group">
									<label className="toggle-label">
										<span className="toggle-info">
											<strong>Enable two-factor authentication</strong>
											<span className="toggle-description">
												Add an extra layer of security to your account
											</span>
										</span>
										<div className="toggle-switch">
											<input
												type="checkbox"
												checked={formData.twoFactorAuth}
												onChange={(e) =>
													setFormData({
														...formData,
														twoFactorAuth: e.target.checked,
													})
												}
											/>
											<span className="toggle-slider"></span>
										</div>
									</label>
								</div>
							</div>
						</div>
					</div>
				)}

				{activeTab === "preferences" && (
					<div className="settings-section">
						<div className="section-header">
							<h3>Application Preferences</h3>
							<p className="section-description">
								Customize your app experience and display preferences
							</p>
						</div>

						<div className="preference-groups">
							<div className="preference-group">
								<h4>Appearance</h4>
								<div className="form-grid">
									<div className="form-group">
										<label htmlFor="theme">
											<Palette size={16} />
											Theme
										</label>
										<select
											id="theme"
											value={formData.theme}
											onChange={(e) =>
												setFormData({ ...formData, theme: e.target.value })
											}
											className="select-input">
											<option value="Light">Light</option>
											<option value="Dark">Dark</option>
											<option value="Auto">Auto (System)</option>
										</select>
									</div>

									<div className="form-group">
										<label className="toggle-label">
											<span className="toggle-info">
												<strong>Compact mode</strong>
												<span className="toggle-description">
													Use a more compact interface with less spacing
												</span>
											</span>
											<div className="toggle-switch">
												<input
													type="checkbox"
													checked={formData.compactMode}
													onChange={(e) =>
														setFormData({
															...formData,
															compactMode: e.target.checked,
														})
													}
												/>
												<span className="toggle-slider"></span>
											</div>
										</label>
									</div>
								</div>
							</div>

							<div className="preference-group">
								<h4>Localization</h4>
								<div className="form-grid">
									<div className="form-group">
										<label htmlFor="language">
											<Globe size={16} />
											Language
										</label>
										<select
											id="language"
											value={formData.language}
											onChange={(e) =>
												setFormData({ ...formData, language: e.target.value })
											}
											className="select-input">
											<option value="English">English</option>
											<option value="Spanish">Español</option>
											<option value="French">Français</option>
											<option value="German">Deutsch</option>
											<option value="Chinese">中文</option>
										</select>
									</div>

									<div className="form-group">
										<label htmlFor="timezone">
											<Globe size={16} />
											Timezone
										</label>
										<select
											id="timezone"
											value={formData.timezone}
											onChange={(e) =>
												setFormData({ ...formData, timezone: e.target.value })
											}
											className="select-input">
											<option value="UTC-12">
												UTC-12 (International Date Line West)
											</option>
											<option value="UTC-8">UTC-8 (Pacific Time)</option>
											<option value="UTC-5">UTC-5 (Eastern Time)</option>
											<option value="UTC+0">UTC+0 (Greenwich Mean Time)</option>
											<option value="UTC+1">
												UTC+1 (Central European Time)
											</option>
											<option value="UTC+8">UTC+8 (China Standard Time)</option>
											<option value="UTC+9">UTC+9 (Japan Standard Time)</option>
										</select>
									</div>

									<div className="form-group">
										<label htmlFor="currency">
											<span className="currency-icon">$</span>
											Currency
										</label>
										<select
											id="currency"
											value={formData.currency}
											onChange={(e) =>
												setFormData({ ...formData, currency: e.target.value })
											}
											className="select-input">
											<option value="USD">USD - US Dollar</option>
											<option value="EUR">EUR - Euro</option>
											<option value="GBP">GBP - British Pound</option>
											<option value="JPY">JPY - Japanese Yen</option>
											<option value="CAD">CAD - Canadian Dollar</option>
											<option value="AUD">AUD - Australian Dollar</option>
											<option value="NGN">NGN - Nigerian Naira</option>
										</select>
									</div>
								</div>
							</div>

							<div className="preference-group">
								<h4>Productivity</h4>
								<div className="toggle-group">
									<label className="toggle-label">
										<span className="toggle-info">
											<strong>Auto-save drafts</strong>
											<span className="toggle-description">
												Automatically save your work as you type
											</span>
										</span>
										<div className="toggle-switch">
											<input
												type="checkbox"
												checked={formData.autoSave}
												onChange={(e) =>
													setFormData({
														...formData,
														autoSave: e.target.checked,
													})
												}
											/>
											<span className="toggle-slider"></span>
										</div>
									</label>
								</div>
							</div>
						</div>
					</div>
				)}
			</div>
		</Modal>
	);
};

export default SettingsModal;
