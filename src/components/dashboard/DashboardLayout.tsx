import React, { useState, useEffect } from "react";
import {
	Menu,
	X,
	Home,
	Briefcase,
	MessageSquare,
	Star,
	Settings,
	LogOut,
	Bell,
	Search,
	Wrench,
	Users,
	BarChart3,
	Shield,
	CheckCircle,
	AlertCircle,
	Plus,
	AlertTriangle,
} from "lucide-react";

interface DashboardUser {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	role: "CLIENT" | "MECHANIC" | "ADMIN";
	avatar?: string;
	emailVerified: boolean;
	// For mechanics
	verificationStatus?: "PENDING" | "VERIFIED" | "REJECTED";
	specializations?: string[];
}

interface NotificationItem {
	id: string;
	title: string;
	message: string;
	type: "info" | "success" | "warning" | "error";
	createdAt: string;
	read: boolean;
}

interface DashboardLayoutProps {
	children: React.ReactNode;
	user: DashboardUser;
	notifications?: NotificationItem[];
	onLogout: () => void;
	onProfileClick?: () => void;
	onNotificationClick?: (notification: NotificationItem) => void;
	onMarkAllNotificationsRead?: () => void;
	currentPath?: string;
}

interface NavigationItem {
	id: string;
	label: string;
	icon: React.ComponentType<{ className?: string }>;
	href: string;
	roles: ("CLIENT" | "MECHANIC" | "ADMIN")[];
	badge?: number;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
	children,
	user,
	notifications = [],
	onLogout,
	onProfileClick,
	onNotificationClick,
	onMarkAllNotificationsRead,
	currentPath = "",
}) => {
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [notificationsOpen, setNotificationsOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");

	// Navigation items based on user role
	const getNavigationItems = (): NavigationItem[] => {
		const baseItems: NavigationItem[] = [
			{
				id: "dashboard",
				label: "Dashboard",
				icon: Home,
				href: "/dashboard",
				roles: ["CLIENT", "MECHANIC", "ADMIN"],
			},
			{
				id: "jobs",
				label: user.role === "CLIENT" ? "My Jobs" : "Browse Jobs",
				icon: Briefcase,
				href: "/dashboard/jobs",
				roles: ["CLIENT", "MECHANIC"],
			},
			{
				id: "messages",
				label: "Messages",
				icon: MessageSquare,
				href: "/dashboard/messages",
				roles: ["CLIENT", "MECHANIC"],
				badge: notifications.filter((n) => !n.read && n.type === "info").length,
			},
			{
				id: "reviews",
				label: "Reviews",
				icon: Star,
				href: "/dashboard/reviews",
				roles: ["CLIENT", "MECHANIC"],
			},
			{
				id: "disputes",
				label: "Disputes",
				icon: AlertTriangle,
				href: "/disputes",
				roles: ["CLIENT", "MECHANIC"],
			},
		];

		// Client-specific items
		if (user.role === "CLIENT") {
			baseItems.splice(1, 0, {
				id: "post-job",
				label: "Post New Job",
				icon: Plus,
				href: "/dashboard/jobs/new",
				roles: ["CLIENT"],
			});
		}

		// Mechanic-specific items
		if (user.role === "MECHANIC") {
			baseItems.push({
				id: "profile",
				label: "My Profile",
				icon: Wrench,
				href: "/dashboard/profile",
				roles: ["MECHANIC"],
			});
		}

		// Admin-specific items
		if (user.role === "ADMIN") {
			baseItems.push(
				{
					id: "users",
					label: "Users",
					icon: Users,
					href: "/dashboard/users",
					roles: ["ADMIN"],
				},
				{
					id: "analytics",
					label: "Analytics",
					icon: BarChart3,
					href: "/dashboard/analytics",
					roles: ["ADMIN"],
				},
				{
					id: "verification",
					label: "Verifications",
					icon: Shield,
					href: "/dashboard/verifications",
					roles: ["ADMIN"],
					badge: notifications.filter((n) => !n.read && n.type === "warning")
						.length,
				}
			);
		}

		baseItems.push({
			id: "settings",
			label: "Settings",
			icon: Settings,
			href: "/dashboard/settings",
			roles: ["CLIENT", "MECHANIC", "ADMIN"],
		});

		return baseItems.filter((item) => item.roles.includes(user.role));
	};

	const navigationItems = getNavigationItems();
	const unreadNotifications = notifications.filter((n) => !n.read).length;

	const getUserDisplayName = (): string => {
		return `${user.firstName} ${user.lastName}`.trim() || user.email;
	};

	const getUserInitials = (): string => {
		const firstName = user.firstName || "";
		const lastName = user.lastName || "";
		return (
			`${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() ||
			user.email.charAt(0).toUpperCase()
		);
	};

	const getVerificationStatus = () => {
		if (user.role !== "MECHANIC") return null;

		switch (user.verificationStatus) {
			case "VERIFIED":
				return (
					<div className="flex items-center text-green-600 text-xs">
						<CheckCircle className="w-3 h-3 mr-1" />
						Verified
					</div>
				);
			case "PENDING":
				return (
					<div className="flex items-center text-yellow-600 text-xs">
						<AlertCircle className="w-3 h-3 mr-1" />
						Pending
					</div>
				);
			case "REJECTED":
				return (
					<div className="flex items-center text-red-600 text-xs">
						<X className="w-3 h-3 mr-1" />
						Rejected
					</div>
				);
			default:
				return (
					<div className="flex items-center text-gray-500 text-xs">
						<AlertCircle className="w-3 h-3 mr-1" />
						Unverified
					</div>
				);
		}
	};

	const formatNotificationTime = (dateString: string): string => {
		const date = new Date(dateString);
		const now = new Date();
		const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60);

		if (diffInMinutes < 1) return "Just now";
		if (diffInMinutes < 60) return `${Math.floor(diffInMinutes)}m ago`;
		if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
		return `${Math.floor(diffInMinutes / 1440)}d ago`;
	};

	const getNotificationIcon = (type: string) => {
		switch (type) {
			case "success":
				return <CheckCircle className="w-4 h-4 text-green-500" />;
			case "warning":
				return <AlertCircle className="w-4 h-4 text-yellow-500" />;
			case "error":
				return <AlertCircle className="w-4 h-4 text-red-500" />;
			default:
				return <Bell className="w-4 h-4 text-blue-500" />;
		}
	};

	// Close dropdowns when clicking outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			const target = event.target as Element;
			if (!target.closest(".notifications-dropdown")) {
				setNotificationsOpen(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const Sidebar = () => (
		<div className="flex flex-col h-full">
			{/* Logo */}
			<div className="flex items-center justify-between p-4 border-b">
				<div className="flex items-center space-x-2">
					<Wrench className="w-8 h-8 text-blue-600" />
					<span className="text-xl font-bold text-gray-900">MechMarket</span>
				</div>
				{sidebarOpen && (
					<button
						onClick={() => setSidebarOpen(false)}
						className="lg:hidden p-1 rounded-md hover:bg-gray-100"
						title="Close sidebar"
						aria-label="Close sidebar">
						<X className="w-6 h-6" />
					</button>
				)}
			</div>

			{/* User info */}
			<div className="p-4 border-b">
				<div className="flex items-center space-x-3">
					{user.avatar ? (
						<img
							src={user.avatar}
							alt={getUserDisplayName()}
							className="w-10 h-10 rounded-full object-cover"
						/>
					) : (
						<div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">
							{getUserInitials()}
						</div>
					)}
					<div className="flex-1 min-w-0">
						<p className="text-sm font-medium text-gray-900 truncate">
							{getUserDisplayName()}
						</p>
						<div className="flex items-center justify-between">
							<span className="text-xs text-gray-500 capitalize">
								{user.role.toLowerCase()}
							</span>
							{getVerificationStatus()}
						</div>
					</div>
				</div>
			</div>

			{/* Navigation */}
			<nav className="flex-1 p-4 space-y-1">
				{navigationItems.map((item) => {
					const isActive =
						currentPath === item.href ||
						currentPath.startsWith(item.href + "/");
					const Icon = item.icon;

					return (
						<a
							key={item.id}
							href={item.href}
							className={`flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
								isActive
									? "bg-blue-100 text-blue-700"
									: "text-gray-700 hover:bg-gray-100"
							}`}>
							<div className="flex items-center space-x-3">
								<Icon className="w-5 h-5" />
								<span>{item.label}</span>
							</div>
							{item.badge && item.badge > 0 && (
								<span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[1.25rem] h-5 flex items-center justify-center">
									{item.badge > 99 ? "99+" : item.badge}
								</span>
							)}
						</a>
					);
				})}
			</nav>

			{/* Logout */}
			<div className="p-4 border-t">
				<button
					onClick={onLogout}
					className="flex items-center space-x-3 w-full px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
					<LogOut className="w-5 h-5" />
					<span>Logout</span>
				</button>
			</div>
		</div>
	);

	return (
		<div className="flex h-screen bg-gray-50">
			{/* Sidebar */}
			<div
				className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
					sidebarOpen ? "translate-x-0" : "-translate-x-full"
				}`}>
				<Sidebar />
			</div>

			{/* Overlay for mobile */}
			{sidebarOpen && (
				<div
					className="fixed inset-0 bg-gray-600 bg-opacity-75 z-40 lg:hidden"
					onClick={() => setSidebarOpen(false)}
				/>
			)}

			{/* Main content */}
			<div className="flex-1 flex flex-col overflow-hidden">
				{/* Top bar */}
				<header className="bg-white shadow-sm border-b px-4 py-3 lg:px-6">
					<div className="flex items-center justify-between">
						<div className="flex items-center space-x-4">
							<button
								onClick={() => setSidebarOpen(true)}
								className="lg:hidden p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
								title="Open sidebar"
								aria-label="Open sidebar">
								<Menu className="w-6 h-6" />
							</button>

							{/* Search bar */}
							<div className="hidden md:block relative">
								<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
									<Search className="h-5 w-5 text-gray-400" />
								</div>
								<input
									type="text"
									placeholder="Search jobs, messages..."
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									className="block w-64 pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
								/>
							</div>
						</div>

						<div className="flex items-center space-x-4">
							{/* Notifications */}
							<div className="relative notifications-dropdown">
								<button
									onClick={() => setNotificationsOpen(!notificationsOpen)}
									className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md"
									title="View notifications"
									aria-label="View notifications">
									<Bell className="w-6 h-6" />
									{unreadNotifications > 0 && (
										<span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[1.25rem] h-5 flex items-center justify-center">
											{unreadNotifications > 99 ? "99+" : unreadNotifications}
										</span>
									)}
								</button>

								{/* Notifications dropdown */}
								{notificationsOpen && (
									<div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border z-50 max-h-96 overflow-y-auto">
										<div className="p-3 border-b flex items-center justify-between">
											<h3 className="text-sm font-medium text-gray-900">
												Notifications
											</h3>
											{unreadNotifications > 0 &&
												onMarkAllNotificationsRead && (
													<button
														onClick={onMarkAllNotificationsRead}
														className="text-xs text-blue-600 hover:text-blue-800">
														Mark all read
													</button>
												)}
										</div>

										{notifications.length === 0 ? (
											<div className="p-4 text-center text-gray-500 text-sm">
												No notifications yet
											</div>
										) : (
											<div className="max-h-64 overflow-y-auto">
												{notifications.slice(0, 10).map((notification) => (
													<div
														key={notification.id}
														onClick={() => onNotificationClick?.(notification)}
														className={`p-3 border-b hover:bg-gray-50 cursor-pointer ${
															!notification.read ? "bg-blue-50" : ""
														}`}>
														<div className="flex items-start space-x-3">
															{getNotificationIcon(notification.type)}
															<div className="flex-1 min-w-0">
																<p className="text-sm font-medium text-gray-900">
																	{notification.title}
																</p>
																<p className="text-sm text-gray-600 truncate">
																	{notification.message}
																</p>
																<p className="text-xs text-gray-500 mt-1">
																	{formatNotificationTime(
																		notification.createdAt
																	)}
																</p>
															</div>
															{!notification.read && (
																<div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-2" />
															)}
														</div>
													</div>
												))}
											</div>
										)}
									</div>
								)}
							</div>

							{/* Profile */}
							<button
								onClick={onProfileClick}
								className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100"
								title="View profile"
								aria-label="View profile">
								{user.avatar ? (
									<img
										src={user.avatar}
										alt={getUserDisplayName()}
										className="w-8 h-8 rounded-full object-cover"
									/>
								) : (
									<div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium text-sm">
										{getUserInitials()}
									</div>
								)}
								<div className="hidden md:block text-left">
									<p className="text-sm font-medium text-gray-900">
										{getUserDisplayName()}
									</p>
								</div>
							</button>
						</div>
					</div>
				</header>

				{/* Main content area */}
				<main className="flex-1 overflow-auto">{children}</main>
			</div>
		</div>
	);
};

export default DashboardLayout;
