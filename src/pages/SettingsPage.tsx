import React, { useState } from "react";
import {
	User,
	Bell,
	Shield,
	CreditCard,
	Globe,
	Moon,
	Sun,
	Monitor,
	Save,
	Eye,
	EyeOff,
	Camera,
	AlertCircle,
	CheckCircle,
	X,
	Edit3,
	Trash2,
	Plus,
} from "lucide-react";

interface SettingsPageProps {
	user: {
		id: string;
		firstName: string;
		lastName: string;
		email: string;
		phone?: string;
		avatar?: string;
		role: "CLIENT" | "MECHANIC" | "ADMIN";
		location?: string;
		bio?: string;
		specializations?: string[];
		hourlyRate?: number;
		emailVerified: boolean;
		phoneVerified: boolean;
	};
	onSave: (settings: any) => void;
	onBack: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({
	user,
	onSave,
	onBack,
}) => {
	const [activeTab, setActiveTab] = useState("profile");
	const [showPassword, setShowPassword] = useState(false);
	const [formData, setFormData] = useState({
		firstName: user.firstName,
		lastName: user.lastName,
		email: user.email,
		phone: user.phone || "",
		location: user.location || "",
		bio: user.bio || "",
		specializations: user.specializations || [],
		hourlyRate: user.hourlyRate || 0,
		currentPassword: "",
		newPassword: "",
		confirmPassword: "",
		// Notification settings
		emailNotifications: true,
		pushNotifications: true,
		smsNotifications: false,
		marketingEmails: false,
		// Privacy settings
		profileVisibility: "public",
		showEmail: false,
		showPhone: false,
		// Theme settings
		theme: "system",
		language: "en",
		timezone: "UTC",
	});

	const [newSpecialization, setNewSpecialization] = useState("");

	const tabs = [
		{ id: "profile", label: "Profile", icon: User },
		{ id: "account", label: "Account & Security", icon: Shield },
		{ id: "notifications", label: "Notifications", icon: Bell },
		{ id: "privacy", label: "Privacy", icon: Eye },
		{ id: "billing", label: "Billing & Payments", icon: CreditCard },
		{ id: "preferences", label: "Preferences", icon: Globe },
	];

	const handleInputChange = (field: string, value: any) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
	};

	const handleAddSpecialization = () => {
		if (
			newSpecialization.trim() &&
			!formData.specializations.includes(newSpecialization.trim())
		) {
			setFormData((prev) => ({
				...prev,
				specializations: [...prev.specializations, newSpecialization.trim()],
			}));
			setNewSpecialization("");
		}
	};

	const handleRemoveSpecialization = (spec: string) => {
		setFormData((prev) => ({
			...prev,
			specializations: prev.specializations.filter((s) => s !== spec),
		}));
	};

	const handleSave = () => {
		onSave(formData);
	};

	const renderProfileTab = () => (
		<div className="space-y-6">
			<div className="bg-white rounded-lg shadow p-6">
				<h3 className="text-lg font-medium text-gray-900 mb-4">
					Profile Information
				</h3>

				{/* Avatar */}
				<div className="flex items-center space-x-4 mb-6">
					<div className="relative">
						{user.avatar ? (
							<img
								src={user.avatar}
								alt="Profile"
								className="w-20 h-20 rounded-full object-cover"
							/>
						) : (
							<div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium text-xl">
								{user.firstName.charAt(0)}
								{user.lastName.charAt(0)}
							</div>
						)}
						<button
							className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
							title="Upload profile photo"
							aria-label="Upload profile photo">
							<Camera className="w-4 h-4" />
						</button>
					</div>
					<div>
						<h4 className="text-sm font-medium text-gray-900">Profile Photo</h4>
						<p className="text-sm text-gray-500">JPG, GIF or PNG. 1MB max.</p>
					</div>
				</div>

				{/* Basic Info */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
					<div>
						<label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
							First Name
						</label>
						<input
							id="firstName"
							type="text"
							value={formData.firstName}
							onChange={(e) => handleInputChange("firstName", e.target.value)}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							aria-label="First Name"
						/>
					</div>
					<div>
						<label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
							Last Name
						</label>
						<input
							id="lastName"
							type="text"
							value={formData.lastName}
							onChange={(e) => handleInputChange("lastName", e.target.value)}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							aria-label="Last Name"
						/>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
					<div>
						<label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
							Email
						</label>
						<div className="relative">
							<input
								id="email"
								type="email"
								value={formData.email}
								onChange={(e) => handleInputChange("email", e.target.value)}
								className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								aria-label="Email Address"
							/>
							<div className="absolute inset-y-0 right-0 pr-3 flex items-center">
								{user.emailVerified ? (
									<CheckCircle className="w-5 h-5 text-green-500" />
								) : (
									<AlertCircle className="w-5 h-5 text-yellow-500" />
								)}
							</div>
						</div>
						{!user.emailVerified && (
							<p className="text-sm text-yellow-600 mt-1">Email not verified</p>
						)}
					</div>
					<div>
						<label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
							Phone
						</label>
						<div className="relative">
							<input
								id="phone"
								type="tel"
								value={formData.phone}
								onChange={(e) => handleInputChange("phone", e.target.value)}
								className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								aria-label="Phone Number"
							/>
							<div className="absolute inset-y-0 right-0 pr-3 flex items-center">
								{user.phoneVerified ? (
									<CheckCircle className="w-5 h-5 text-green-500" />
								) : (
									<AlertCircle className="w-5 h-5 text-yellow-500" />
								)}
							</div>
						</div>
					</div>
				</div>

				<div className="mb-6">
					<label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
						Location
					</label>
					<input
						id="location"
						type="text"
						value={formData.location}
						onChange={(e) => handleInputChange("location", e.target.value)}
						placeholder="City, State, Country"
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						aria-label="Location"
					/>
				</div>

				<div className="mb-6">
					<label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
						Bio
					</label>
					<textarea
						id="bio"
						value={formData.bio}
						onChange={(e) => handleInputChange("bio", e.target.value)}
						rows={4}
						placeholder="Tell us about yourself..."
						className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
						aria-label="Bio"
					/>
				</div>

				{/* Mechanic-specific fields */}
				{user.role === "MECHANIC" && (
					<>
						<div className="mb-6">
							<label htmlFor="hourlyRate" className="block text-sm font-medium text-gray-700 mb-1">
								Hourly Rate ($)
							</label>
							<input
								id="hourlyRate"
								type="number"
								value={formData.hourlyRate}
								onChange={(e) =>
									handleInputChange(
										"hourlyRate",
										parseFloat(e.target.value) || 0
									)
								}
								min="0"
								step="0.01"
								className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								aria-label="Hourly Rate in Dollars"
							/>
						</div>

						<div className="mb-6">
							<label className="block text-sm font-medium text-gray-700 mb-2">
								Specializations
							</label>
							<div className="flex flex-wrap gap-2 mb-3">
								{formData.specializations.map((spec, index) => (
									<span
										key={index}
										className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
										{spec}
										<button
											onClick={() => handleRemoveSpecialization(spec)}
											className="ml-2 text-blue-600 hover:text-blue-800"
											title={`Remove ${spec} specialization`}
											aria-label={`Remove ${spec} specialization`}>
											<X className="w-3 h-3" />
										</button>
									</span>
								))}
							</div>
							<div className="flex gap-2">
								<label htmlFor="newSpecialization" className="sr-only">
									Add new specialization
								</label>
								<input
									id="newSpecialization"
									type="text"
									value={newSpecialization}
									onChange={(e) => setNewSpecialization(e.target.value)}
									placeholder="Add specialization"
									className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
									onKeyPress={(e) =>
										e.key === "Enter" && handleAddSpecialization()
									}
									aria-label="New specialization"
								/>
								<button
									onClick={handleAddSpecialization}
									className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
									title="Add specialization"
									aria-label="Add specialization">
									<Plus className="w-4 h-4" />
								</button>
							</div>
						</div>
					</>
				)}
			</div>
		</div>
	);

	const renderAccountTab = () => (
		<div className="space-y-6">
			<div className="bg-white rounded-lg shadow p-6">
				<h3 className="text-lg font-medium text-gray-900 mb-4">
					Change Password
				</h3>
				<div className="space-y-4">
					<div>
						<label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
							Current Password
						</label>
						<input
							id="currentPassword"
							type="password"
							value={formData.currentPassword}
							onChange={(e) =>
								handleInputChange("currentPassword", e.target.value)
							}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							aria-label="Current Password"
						/>
					</div>
					<div>
						<label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
							New Password
						</label>
						<div className="relative">
							<input
								id="newPassword"
								type={showPassword ? "text" : "password"}
								value={formData.newPassword}
								onChange={(e) =>
									handleInputChange("newPassword", e.target.value)
								}
								className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
								aria-label="New Password"
							/>
							<button
								type="button"
								onClick={() => setShowPassword(!showPassword)}
								className="absolute inset-y-0 right-0 pr-3 flex items-center"
								title={showPassword ? "Hide password" : "Show password"}
								aria-label={showPassword ? "Hide password" : "Show password"}>
								{showPassword ? (
									<EyeOff className="w-5 h-5 text-gray-400" />
								) : (
									<Eye className="w-5 h-5 text-gray-400" />
								)}
							</button>
						</div>
					</div>
					<div>
						<label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
							Confirm New Password
						</label>
						<input
							id="confirmPassword"
							type="password"
							value={formData.confirmPassword}
							onChange={(e) =>
								handleInputChange("confirmPassword", e.target.value)
							}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							aria-label="Confirm New Password"
						/>
					</div>
				</div>
			</div>

			<div className="bg-white rounded-lg shadow p-6">
				<h3 className="text-lg font-medium text-gray-900 mb-4">
					Two-Factor Authentication
				</h3>
				<div className="flex items-center justify-between">
					<div>
						<p className="text-sm text-gray-900">
							Secure your account with 2FA
						</p>
						<p className="text-sm text-gray-500">
							Add an extra layer of security to your account
						</p>
					</div>
					<button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
						Enable 2FA
					</button>
				</div>
			</div>
		</div>
	);

	const renderNotificationsTab = () => (
		<div className="space-y-6">
			<div className="bg-white rounded-lg shadow p-6">
				<h3 className="text-lg font-medium text-gray-900 mb-4">
					Notification Preferences
				</h3>
				<div className="space-y-4">
					{[
						{
							key: "emailNotifications",
							label: "Email Notifications",
							description: "Receive notifications via email",
						},
						{
							key: "pushNotifications",
							label: "Push Notifications",
							description: "Receive push notifications in your browser",
						},
						{
							key: "smsNotifications",
							label: "SMS Notifications",
							description: "Receive notifications via SMS",
						},
						{
							key: "marketingEmails",
							label: "Marketing Emails",
							description: "Receive promotional emails and updates",
						},
					].map((item) => (
						<div key={item.key} className="flex items-center justify-between">
							<div>
								<p className="text-sm font-medium text-gray-900">
									{item.label}
								</p>
								<p className="text-sm text-gray-500">{item.description}</p>
							</div>
							<label className="relative inline-flex items-center cursor-pointer">
								<span className="sr-only">{item.label}</span>
								<input
									type="checkbox"
									checked={
										formData[item.key as keyof typeof formData] as boolean
									}
									onChange={(e) =>
										handleInputChange(item.key, e.target.checked)
									}
									className="sr-only peer"
									aria-label={item.label}
								/>
								<div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
							</label>
						</div>
					))}
				</div>
			</div>
		</div>
	);

	const renderPrivacyTab = () => (
		<div className="space-y-6">
			<div className="bg-white rounded-lg shadow p-6">
				<h3 className="text-lg font-medium text-gray-900 mb-4">
					Privacy Settings
				</h3>
				<div className="space-y-4">
					<div>
						<label htmlFor="profileVisibility" className="block text-sm font-medium text-gray-700 mb-2">
							Profile Visibility
						</label>
						<select
							id="profileVisibility"
							value={formData.profileVisibility}
							onChange={(e) =>
								handleInputChange("profileVisibility", e.target.value)
							}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							aria-label="Profile Visibility Setting">
							<option value="public">
								Public - Anyone can see your profile
							</option>
							<option value="private">
								Private - Only you can see your profile
							</option>
							<option value="contacts">
								Contacts Only - Only your contacts can see your profile
							</option>
						</select>
					</div>

					<div className="space-y-3">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm font-medium text-gray-900">
									Show Email Address
								</p>
								<p className="text-sm text-gray-500">
									Allow others to see your email address
								</p>
							</div>
							<label className="relative inline-flex items-center cursor-pointer">
								<span className="sr-only">Show Email Address</span>
								<input
									type="checkbox"
									checked={formData.showEmail}
									onChange={(e) =>
										handleInputChange("showEmail", e.target.checked)
									}
									className="sr-only peer"
									aria-label="Show Email Address"
								/>
								<div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
							</label>
						</div>

						<div className="flex items-center justify-between">
							<div>
								<p className="text-sm font-medium text-gray-900">
									Show Phone Number
								</p>
								<p className="text-sm text-gray-500">
									Allow others to see your phone number
								</p>
							</div>
							<label className="relative inline-flex items-center cursor-pointer">
								<span className="sr-only">Show Phone Number</span>
								<input
									type="checkbox"
									checked={formData.showPhone}
									onChange={(e) =>
										handleInputChange("showPhone", e.target.checked)
									}
									className="sr-only peer"
									aria-label="Show Phone Number"
								/>
								<div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
							</label>
						</div>
					</div>
				</div>
			</div>
		</div>
	);

	const renderBillingTab = () => (
		<div className="space-y-6">
			<div className="bg-white rounded-lg shadow p-6">
				<h3 className="text-lg font-medium text-gray-900 mb-4">
					Payment Methods
				</h3>
				<div className="space-y-4">
					<div className="border border-gray-200 rounded-lg p-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<div className="w-10 h-6 bg-blue-600 rounded flex items-center justify-center text-white text-xs font-bold">
									VISA
								</div>
								<div>
									<p className="text-sm font-medium text-gray-900">
										•••• •••• •••• 4242
									</p>
									<p className="text-sm text-gray-500">Expires 12/25</p>
								</div>
							</div>
							<div className="flex space-x-2">
								<button 
									className="text-blue-600 hover:text-blue-800"
									title="Edit payment method"
									aria-label="Edit payment method"
								>
									<Edit3 className="w-4 h-4" />
								</button>
								<button 
									className="text-red-600 hover:text-red-800"
									title="Delete payment method"
									aria-label="Delete payment method"
								>
									<Trash2 className="w-4 h-4" />
								</button>
							</div>
						</div>
					</div>
					<button 
						className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors"
						title="Add new payment method"
						aria-label="Add new payment method"
					>
						<Plus className="w-5 h-5 mx-auto mb-2" />
						Add New Payment Method
					</button>
				</div>
			</div>

			<div className="bg-white rounded-lg shadow p-6">
				<h3 className="text-lg font-medium text-gray-900 mb-4">
					Billing History
				</h3>
				<div className="space-y-3">
					{[
						{
							date: "2024-01-15",
							amount: "$29.99",
							description: "Premium Subscription",
							status: "Paid",
						},
						{
							date: "2023-12-15",
							amount: "$29.99",
							description: "Premium Subscription",
							status: "Paid",
						},
						{
							date: "2023-11-15",
							amount: "$29.99",
							description: "Premium Subscription",
							status: "Paid",
						},
					].map((item, index) => (
						<div
							key={index}
							className="flex items-center justify-between py-2 border-b border-gray-100">
							<div>
								<p className="text-sm font-medium text-gray-900">
									{item.description}
								</p>
								<p className="text-sm text-gray-500">{item.date}</p>
							</div>
							<div className="text-right">
								<p className="text-sm font-medium text-gray-900">
									{item.amount}
								</p>
								<span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
									{item.status}
								</span>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);

	const renderPreferencesTab = () => (
		<div className="space-y-6">
			<div className="bg-white rounded-lg shadow p-6">
				<h3 className="text-lg font-medium text-gray-900 mb-4">
					Display Preferences
				</h3>
				<div className="space-y-4">
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-2">
							Theme
						</label>
						<div className="grid grid-cols-3 gap-3">
							{[
								{ value: "light", label: "Light", icon: Sun },
								{ value: "dark", label: "Dark", icon: Moon },
								{ value: "system", label: "System", icon: Monitor },
							].map((theme) => {
								const Icon = theme.icon;
								return (
									<button
										key={theme.value}
										onClick={() => handleInputChange("theme", theme.value)}
										className={`flex flex-col items-center p-3 border rounded-lg transition-colors ${
											formData.theme === theme.value
												? "border-blue-500 bg-blue-50 text-blue-700"
												: "border-gray-300 hover:border-gray-400"
										}`}
										title={`Select ${theme.label} theme`}
										aria-label={`Select ${theme.label} theme`}
									>
										<Icon className="w-6 h-6 mb-2" />
										<span className="text-sm font-medium">{theme.label}</span>
									</button>
								);
							})}
						</div>
					</div>

					<div>
						<label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-2">
							Language
						</label>
						<select
							id="language"
							value={formData.language}
							onChange={(e) => handleInputChange("language", e.target.value)}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							aria-label="Language Selection"
						>
							<option value="en">English</option>
							<option value="es">Spanish</option>
							<option value="fr">French</option>
							<option value="de">German</option>
						</select>
					</div>

					<div>
						<label htmlFor="timezone" className="block text-sm font-medium text-gray-700 mb-2">
							Timezone
						</label>
						<select
							id="timezone"
							value={formData.timezone}
							onChange={(e) => handleInputChange("timezone", e.target.value)}
							className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
							aria-label="Timezone Selection"
						>
							<option value="UTC">UTC</option>
							<option value="America/New_York">Eastern Time</option>
							<option value="America/Chicago">Central Time</option>
							<option value="America/Denver">Mountain Time</option>
							<option value="America/Los_Angeles">Pacific Time</option>
						</select>
					</div>
				</div>
			</div>
		</div>
	);

	const renderTabContent = () => {
		switch (activeTab) {
			case "profile":
				return renderProfileTab();
			case "account":
				return renderAccountTab();
			case "notifications":
				return renderNotificationsTab();
			case "privacy":
				return renderPrivacyTab();
			case "billing":
				return renderBillingTab();
			case "preferences":
				return renderPreferencesTab();
			default:
				return renderProfileTab();
		}
	};

	return (
		<div className="min-h-screen bg-gray-50">
			{/* Header */}
			<div className="bg-white shadow">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="flex items-center justify-between h-16">
						<div className="flex items-center space-x-4">
							<button
								onClick={onBack}
								className="text-gray-500 hover:text-gray-700 transition-colors"
								title="Go back"
								aria-label="Go back"
							>
								<X className="w-6 h-6" />
							</button>
							<h1 className="text-xl font-semibold text-gray-900">Settings</h1>
						</div>
						<button
							onClick={handleSave}
							className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors">
							<Save className="w-4 h-4 mr-2" />
							Save Changes
						</button>
					</div>
				</div>
			</div>

			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
				<div className="flex flex-col lg:flex-row gap-8">
					{/* Sidebar */}
					<div className="lg:w-64 flex-shrink-0">
						<nav className="bg-white rounded-lg shadow p-4">
							<ul className="space-y-1">
								{tabs.map((tab) => {
									const Icon = tab.icon;
									return (
										<li key={tab.id}>
											<button
												onClick={() => setActiveTab(tab.id)}
												className={`w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
													activeTab === tab.id
														? "bg-blue-100 text-blue-700"
														: "text-gray-700 hover:bg-gray-100"
												}`}>
												<Icon className="w-5 h-5" />
												<span>{tab.label}</span>
											</button>
										</li>
									);
								})}
							</ul>
						</nav>
					</div>

					{/* Main content */}
					<div className="flex-1">{renderTabContent()}</div>
				</div>
			</div>
		</div>
	);
};

export default SettingsPage;
