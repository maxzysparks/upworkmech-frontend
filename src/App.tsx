import React, { useState, Suspense, lazy } from "react";
import {
	BrowserRouter as Router,
	Routes,
	Route,
	Link,
	useNavigate,
	useLocation,
} from "react-router-dom";
import { ClerkProvider, SignInButton, SignUpButton, UserButton } from "@clerk/clerk-react";
import { SupportModal } from "./components/ui/SupportModal";
import "./App.css";
import "./components/Auth.css";
import { ClerkAuthProvider, useClerkAuthContext } from "./context/ClerkAuthContext";
import { ChatProvider } from "./context/ChatContext";
import ChatWindow from "./components/chat/ChatWindow";
import { ModernChatWindow } from "./components/chat/ModernChatWindow";
import { FloatingChatButton } from "./components/chat/FloatingChatButton";
import { SettingsModal } from "./components/ui/SettingsModal";

// Get Clerk publishable key
const clerkPubKey = process.env.REACT_APP_CLERK_PUBLISHABLE_KEY || "pk_test_placeholder";

// Only throw error in production
if (!process.env.REACT_APP_CLERK_PUBLISHABLE_KEY && process.env.NODE_ENV === 'production') {
  throw new Error("Missing Clerk Publishable Key in production");
}

// Lazy load components for code splitting
const JobsPage = lazy(() => import("./pages/JobsPage").then(module => ({ default: module.JobsPage })));
const MechanicsPage = lazy(() => import("./components/Pages/MechanicsPage").then(module => ({ default: module.MechanicsPage })));
const DashboardPage = lazy(() => import("./components/Pages/DashboardPage").then(module => ({ default: module.DashboardPage })));
const DisputesPage = lazy(() => import("./pages/DisputesPage").then(module => ({ default: module.DisputesPage })));
const DisputeDemo = lazy(() => import("./pages/DisputeDemo").then(module => ({ default: module.DisputeDemo })));
const WalletPage = lazy(() => import("./pages/WalletPage"));
const MyBidsPage = lazy(() => import("./pages/MyBidsPage"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));

// Loading component for Suspense fallback
const PageLoader: React.FC = () => (
	<div className="page-loader">
		<div className="loader-container">
			<div className="loader-spinner">🔄</div>
			<p className="loader-text">Loading...</p>
		</div>
	</div>
);

// Types
interface ServiceCardData {
	id: string;
	title: string;
	description: string;
	icon: string;
	color: string;
}

interface NavigationItem {
	label: string;
	path: string;
	external?: boolean;
}

interface StatData {
	value: string;
	label: string;
	color: string;
}

// Constants
const SERVICES: ServiceCardData[] = [
	{
		id: "find-mechanics",
		title: "Find Verified Mechanics",
		description:
			"Connect with certified automotive professionals across Nigeria with verified credentials and specializations",
		icon: "🔧",
		color: "blue",
	},
	{
		id: "post-jobs",
		title: "Post Vehicle Jobs",
		description:
			"Create detailed job posts with vehicle information, budget range, and urgency level for quick responses",
		icon: "📝",
		color: "green",
	},
	{
		id: "real-time-chat",
		title: "Real-time Communication",
		description:
			"Chat directly with mechanics, share images, files, and track job progress with instant messaging",
		icon: "💬",
		color: "purple",
	},
];

const NAVIGATION_ITEMS: NavigationItem[] = [
	{ label: "Home", path: "/" },
	{ label: "Browse Jobs", path: "/jobs" },
	{ label: "Find Mechanics", path: "/mechanics" },
	{ label: "My Dashboard", path: "/dashboard" },
	{ label: "Wallet", path: "/wallet" },
	{ label: "Disputes", path: "/disputes" },
];

const STATS: StatData[] = [
	{ value: "500+", label: "Verified Mechanics", color: "blue" },
	{ value: "2,000+", label: "Jobs Completed", color: "green" },
	{ value: "50+", label: "Cities Covered", color: "purple" },
	{ value: "98%", label: "Success Rate", color: "blue" },
	{ value: "24/7", label: "Chat Support", color: "green" },
	{ value: "4.8★", label: "Average Rating", color: "purple" },
];

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const { isAuthenticated, isLoading } = useClerkAuthContext();

	if (isLoading) {
		return <PageLoader />;
	}

	if (!isAuthenticated) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center">
					<h2 className="text-2xl font-bold text-gray-900 mb-4">
						Authentication Required
					</h2>
					<p className="text-gray-600 mb-6">
						Please sign in to access this page.
					</p>
					<div className="auth-gate-buttons">
						<SignInButton mode="modal">
							<button className="btn btn-primary">Sign In</button>
						</SignInButton>
						<SignUpButton mode="modal">
							<button className="btn btn-secondary">Sign Up</button>
						</SignUpButton>
					</div>
				</div>
			</div>
		);
	}

	return <>{children}</>;
};

// User Menu Component
const UserMenu: React.FC = () => {
	const { user, isAuthenticated } = useClerkAuthContext();
	const { signOut } = useClerkAuthContext();
	const navigate = useNavigate();
	const [isOpen, setIsOpen] = useState(false);
	const [isSettingsOpen, setIsSettingsOpen] = useState(false);
	const [isSupportOpen, setIsSupportOpen] = useState(false);

	if (!isAuthenticated || !user) return null;

	const getRoleDisplay = (role: string) => {
		switch (role) {
			case "CLIENT":
				return "👤 Client";
			case "MECHANIC":
				return "🔧 Mechanic";
			case "ADMIN":
				return "⚙️ Admin";
			default:
				return role;
		}
	};

	const handleDashboardClick = () => {
		navigate("/dashboard");
		setIsOpen(false);
	};

	const handleSettings = () => {
		setIsSettingsOpen(true);
		setIsOpen(false);
	};

	const handleSupport = () => {
		setIsSupportOpen(true);
		setIsOpen(false);
	};

	const handleSignOut = async () => {
		await signOut();
		setIsOpen(false);
	};

	return (
		<div className="user-menu">
			<button
				className="user-menu-trigger"
				onClick={() => setIsOpen(!isOpen)}
				aria-label="User menu">
				<div className="user-avatar">
					{user.avatar ? (
						<img src={user.avatar} alt="Avatar" />
					) : (
						<span>
							{user.firstName?.[0] || user.email[0].toUpperCase()}
						</span>
					)}
				</div>
				<span className="user-name">
					{user.firstName || user.email}
				</span>
				<span className="chevron">{isOpen ? "▲" : "▼"}</span>
			</button>

			{isOpen && (
				<div className="user-menu-dropdown">
					<div className="user-menu-header">
						<div className="user-info">
							<p className="user-full-name">
								{user.firstName} {user.lastName}
							</p>
							<p className="user-email">{user.email}</p>
							<span className="user-role">{getRoleDisplay(user.role)}</span>
						</div>
					</div>
					<div className="user-menu-divider" />
					<div className="user-menu-items">
						<button className="user-menu-item" onClick={handleDashboardClick}>
							📊 My Dashboard
						</button>
						<button
							className="user-menu-item"
							onClick={() => {
								navigate("/wallet");
								setIsOpen(false);
							}}>
							💳 My Wallet
						</button>
						<button className="user-menu-item" onClick={handleSettings}>
							⚙️ Settings
						</button>
						<button className="user-menu-item" onClick={handleSupport}>
							🎧 Support
						</button>
						{!user.emailVerified && (
							<button
								className="user-menu-item verification-item"
								onClick={() => setIsOpen(false)}>
								📧 Verify Email
							</button>
						)}
					</div>
					<div className="user-menu-divider" />
					<button
						className="user-menu-item logout-item"
						onClick={handleSignOut}>
						🚪 Sign Out
					</button>
				</div>
			)}

			<SettingsModal
				isOpen={isSettingsOpen}
				onClose={() => setIsSettingsOpen(false)}
			/>

			<SupportModal
				isOpen={isSupportOpen}
				onClose={() => setIsSupportOpen(false)}
			/>
		</div>
	);
};

// Header Component
const Header: React.FC = () => {
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
	const { user, isAuthenticated } = useClerkAuthContext();
	const navigate = useNavigate();
	const location = useLocation();

	const handleNavigation = (item: NavigationItem) => {
		setIsMobileMenuOpen(false);

		if (item.external) {
			window.open(item.path, "_blank", "noopener,noreferrer");
		} else {
			navigate(item.path);
		}
	};

	const toggleMobileMenu = () => {
		setIsMobileMenuOpen(!isMobileMenuOpen);
	};

	return (
		<header>
			<div className="header-container">
				<div>
					<Link to="/" className="logo" aria-label="UpworkMech Home">
						<span className="blue">Upwork</span>
						<span className="green">Mech</span>
					</Link>
				</div>

				<nav className="nav-desktop">
					{NAVIGATION_ITEMS.map((item) => (
						<button
							key={item.label}
							type="button"
							onClick={() => handleNavigation(item)}
							className={`nav-item ${
								location.pathname === item.path ? "active" : ""
							}`}>
							{item.label}
						</button>
					))}

					{isAuthenticated ? (
						<UserMenu />
					) : (
						<div className="auth-buttons">
							<SignInButton mode="modal">
								<button className="btn btn-secondary">Sign In</button>
							</SignInButton>
							<SignUpButton mode="modal">
								<button className="btn btn-primary">Join UpworkMech</button>
							</SignUpButton>
						</div>
					)}
				</nav>

				<div>
					<button
						type="button"
						onClick={toggleMobileMenu}
						className="mobile-menu-btn"
						aria-label={
							isMobileMenuOpen ? "Close mobile menu" : "Open mobile menu"
						}>
						<svg
							width="24"
							height="24"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor">
							{isMobileMenuOpen ? (
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M6 18L18 6M6 6l12 12"
								/>
							) : (
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M4 6h16M4 12h16M4 18h16"
								/>
							)}
						</svg>
					</button>
				</div>
			</div>

			{isMobileMenuOpen && (
				<div className="mobile-menu">
					<div className="mobile-nav">
						{NAVIGATION_ITEMS.map((item) => (
							<button
								key={item.label}
								type="button"
								onClick={() => handleNavigation(item)}
								className={`mobile-nav-item ${
									location.pathname === item.path ? "active" : ""
								}`}>
								{item.label}
							</button>
						))}

						{isAuthenticated ? (
							<div className="mobile-user-section">
								<div className="mobile-user-info">
									<span>👋 Hello, {user?.firstName || user?.email}</span>
									<span className="mobile-user-role">
										{user?.role === "CLIENT" ? "👤 Client" : "🔧 Mechanic"}
									</span>
								</div>
								<button
									className="mobile-nav-item"
									onClick={() => {
										navigate("/dashboard");
										setIsMobileMenuOpen(false);
									}}>
									📊 Dashboard
								</button>
								<UserButton afterSignOutUrl="/" />
							</div>
						) : (
							<div className="mobile-auth-buttons">
								<SignInButton mode="modal">
									<button className="btn btn-secondary btn-mobile-menu">Sign In</button>
								</SignInButton>
								<SignUpButton mode="modal">
									<button className="btn btn-primary btn-mobile-menu">Join UpworkMech</button>
								</SignUpButton>
							</div>
						)}
					</div>
				</div>
			)}
		</header>
	);
};

// Other components
const ServiceCard: React.FC<{ service: ServiceCardData }> = ({ service }) => (
	<div className="service-card">
		<div className={`service-icon ${service.color}`}>{service.icon}</div>
		<h3>{service.title}</h3>
		<p>{service.description}</p>
	</div>
);

const StatusBadge: React.FC<{
	status: string;
	variant: "open" | "progress" | "completed";
}> = ({ status, variant }) => (
	<span className={`status-badge status-${variant}`}>{status}</span>
);

const PricingDisplay: React.FC = () => (
	<div className="pricing-display">
		<div className="pricing-icon">₦</div>
		<div className="pricing-amount">₦50,000 - ₦5,000,000</div>
		<p className="pricing-sample-text">
			Flexible budget ranges in Nigerian Naira
		</p>
		<p className="pricing-description">
			Set your budget and get competitive bids from verified mechanics
		</p>
	</div>
);

const StatCard: React.FC<{ stat: StatData }> = ({ stat }) => (
	<div className="stat-card">
		<div className={`stat-value ${stat.color}`}>{stat.value}</div>
		<div className="stat-label">{stat.label}</div>
	</div>
);

const MainContent: React.FC = () => {
	const { user, isAuthenticated } = useClerkAuthContext();
	const navigate = useNavigate();
	const [isChatOpen, setIsChatOpen] = useState(false);

	const handleFindMechanic = () => {
		if (isAuthenticated) {
			navigate("/mechanics");
		} else {
			// Clerk will handle showing sign-in modal
		}
	};

	const handleJoinAsMechanic = () => {
		if (isAuthenticated && user?.role === "MECHANIC") {
			navigate("/dashboard");
		} else {
			// Show mechanic registration
		}
	};

	const handleContactUs = () => {
		if (isAuthenticated) {
			setIsChatOpen(true);
		} else {
			const shouldLogin = window.confirm(
				"🚀 Join UpworkMech to start chatting with our support team!\n\n" +
					"Get instant help with:\n" +
					"• Finding the perfect mechanic\n" +
					"• Posting your vehicle needs\n" +
					"• Live support 24/7\n\n" +
					"Would you like to sign up or login now?"
			);

			if (shouldLogin) {
				// Clerk will handle this
			}
		}
	};

	return (
		<main>
			<div>
				{/* Hero Section */}
				<div className="hero">
					<h1>
						Welcome to <span className="gradient-text">UpworkMech</span>
						{user && (
							<div className="hero-welcome">
								<span className="welcome-text">
									👋 Welcome back, {user.firstName || user.email}!
								</span>
							</div>
						)}
					</h1>
					<p>
						Nigeria's Premier Automotive Service Marketplace - Connecting
						vehicle owners with certified mechanics nationwide 🇳🇬
					</p>

					<div className="hero-buttons">
						<button
							className="btn btn-primary btn-large"
							onClick={handleFindMechanic}>
							🔍 Find a Mechanic
						</button>
						<button
							className="btn btn-secondary btn-large"
							onClick={handleJoinAsMechanic}>
							🔧 Join as Mechanic
						</button>
					</div>
				</div>

				{/* Services Grid */}
				<div className="services-grid">
					{SERVICES.map((service) => (
						<ServiceCard key={service.id} service={service} />
					))}
				</div>

				{/* Pricing Display */}
				<PricingDisplay />

				{/* Status Section */}
				<div className="status-section">
					<h3>🚦 Real-time Job Tracking</h3>
					<div className="status-badges">
						<StatusBadge status="Open for Bids" variant="open" />
						<StatusBadge status="Assigned to Mechanic" variant="progress" />
						<StatusBadge status="Work in Progress" variant="progress" />
						<StatusBadge status="Completed & Reviewed" variant="completed" />
					</div>
					<p className="status-description">
						Track your vehicle service from job posting to completion with
						real-time updates and chat
					</p>
				</div>

				{/* Stats Section */}
				<div className="stats-section">
					<h3>📊 Our Impact Across Nigeria</h3>
					<div className="stats-grid">
						{STATS.map((stat, index) => (
							<StatCard key={index} stat={stat} />
						))}
					</div>
				</div>

				{/* CTA Section */}
				<div className="cta-section">
					<h3>Ready to Transform Your Vehicle Maintenance?</h3>
					<p>
						Join thousands of satisfied vehicle owners and mechanics across
						Nigeria
					</p>
					<div className="cta-buttons">
						<SignUpButton mode="modal">
							<button className="btn-cta-primary">
								📱 Get Started Now
							</button>
						</SignUpButton>
						<button
							className="btn-cta-secondary modern-chat-btn"
							onClick={handleContactUs}>
							<span className="chat-icon">💬</span>
							<span className="chat-text">Start Live Chat</span>
							<span className="chat-status">• Online</span>
						</button>
					</div>
				</div>

				{/* User-specific sections */}
				{user && (
					<div className="user-specific-section">
						<h3>Your UpworkMech Dashboard Preview</h3>
						<div className="dashboard-preview">
							{user.role === "CLIENT" ? (
								<div className="client-preview">
									<h4>👤 Client Dashboard</h4>
									<p>
										Manage your vehicle service requests, track job progress,
										and communicate with mechanics.
									</p>
									<button
										className="btn btn-primary"
										onClick={() => navigate("/dashboard")}>
										Go to Dashboard
									</button>
								</div>
							) : (
								<div className="mechanic-preview">
									<h4>🔧 Mechanic Dashboard</h4>
									<p>
										Browse available jobs, manage your bids, and grow your
										automotive service business.
									</p>
									<button
										className="btn btn-primary"
										onClick={() => navigate("/dashboard")}>
										Go to Dashboard
									</button>
								</div>
							)}
						</div>
					</div>
				)}
			</div>

			{/* Chat Window */}
			{isChatOpen && user && (
				<ChatWindow
					chatId="support-chat"
					currentUserId={user.id}
					onClose={() => setIsChatOpen(false)}
				/>
			)}

			{/* Modern Floating Chat */}
			<FloatingChatButton
				onClick={handleContactUs}
				isActive={isChatOpen}
				unreadCount={isAuthenticated ? 0 : 1}
			/>

			{/* Modern Chat Window */}
			<ModernChatWindow
				isOpen={isChatOpen}
				onClose={() => setIsChatOpen(false)}
				chatId="support-chat"
			/>
		</main>
	);
};

const Footer: React.FC = () => {
	return (
		<footer>
			<div className="footer-content">
				<div className="footer-section">
					<h3>UpworkMech</h3>
					<p>
						Nigeria's trusted automotive service marketplace, connecting vehicle
						owners with certified mechanics nationwide.
					</p>
					<p className="footer-made-in-ng">
						Made with ❤️ in Nigeria by{" "}
						<span className="footer-author">Maxzysparks</span>
					</p>
				</div>

				<div className="footer-section">
					<h4>Quick Links</h4>
					<ul className="footer-links">
						<li>
							<a href="/about">About Us</a>
						</li>
						<li>
							<a href="/services">Services</a>
						</li>
						<li>
							<a href="/contact">Contact</a>
						</li>
						<li>
							<a href="/support">Support</a>
						</li>
					</ul>
				</div>

				<div className="footer-section">
					<h4>Legal</h4>
					<ul className="footer-links">
						<li>
							<a href="/privacy">Privacy Policy</a>
						</li>
						<li>
							<a href="/terms">Terms of Service</a>
						</li>
						<li>
							<a href="/cookies">Cookie Policy</a>
						</li>
					</ul>
				</div>
			</div>

			<div className="footer-bottom">
				<p>&copy; 2025 UpworkMech. All rights reserved. 🇳🇬</p>
			</div>
		</footer>
	);
};

// Main App Component with Clerk and Router
const App: React.FC = () => {
	return (
		<ClerkProvider publishableKey={clerkPubKey}>
			<Router>
				<ClerkAuthProvider>
					<ChatProvider>
						<div className="app-container">
							<Header />
							<Suspense fallback={<PageLoader />}>
								<Routes>
									<Route path="/" element={<MainContent />} />
									<Route path="/jobs" element={<JobsPage />} />
									<Route path="/mechanics" element={<MechanicsPage />} />
									<Route path="/dashboard" element={<DashboardPage />} />
									<Route
										path="/wallet"
										element={
											<ProtectedRoute>
												<WalletPage />
											</ProtectedRoute>
										}
									/>
									<Route
										path="/my-bids"
										element={
											<ProtectedRoute>
												<MyBidsPage />
											</ProtectedRoute>
										}
									/>
									<Route
										path="/reports"
										element={
											<ProtectedRoute>
												<ReportsPage />
											</ProtectedRoute>
										}
									/>
									<Route
										path="/disputes"
										element={
											<ProtectedRoute>
												<DisputesPage />
											</ProtectedRoute>
										}
									/>
									<Route path="/dispute-demo" element={<DisputeDemo />} />
								</Routes>
							</Suspense>
							<Footer />
						</div>
					</ChatProvider>
				</ClerkAuthProvider>
			</Router>
		</ClerkProvider>
	);
};

export default App;
