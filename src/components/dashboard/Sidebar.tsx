import React, { useState } from "react";
import {
	Home,
	Briefcase,
	MessageSquare,
	Star,
	Settings,
	User,
	Wrench,
	DollarSign,
	Clock,
	Shield,
	Bell,
	LogOut,
	Menu,
	X,
	Car,
	Users,
	TrendingUp,
	FileText,
	AlertTriangle,
	Search,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

interface SidebarProps {
	userRole: "CLIENT" | "MECHANIC" | "ADMIN";
	userName: string;
	userAvatar?: string;
	isCollapsed?: boolean;
	onToggleCollapse?: () => void;
}

interface NavItem {
	id: string;
	label: string;
	icon: React.ReactNode;
	path: string;
	badge?: number;
	roles: ("CLIENT" | "MECHANIC" | "ADMIN")[];
}

const Sidebar: React.FC<SidebarProps> = ({
	userRole,
	userName,
	userAvatar,
	isCollapsed = false,
	onToggleCollapse,
}) => {
	const navigate = useNavigate();
	const location = useLocation();
	const [hoveredItem, setHoveredItem] = useState<string | null>(null);

	// Mock badge counts - in real app, these would come from props or context
	const badgeCounts = {
		messages: 3,
		notifications: 5,
		pendingJobs: 2,
		activeBids: 4,
	};

	const navigationItems: NavItem[] = [
		{
			id: "dashboard",
			label: "Dashboard",
			icon: <Home size={20} />,
			path: "/dashboard",
			roles: ["CLIENT", "MECHANIC", "ADMIN"],
		},
		{
			id: "jobs",
			label: userRole === "CLIENT" ? "My Jobs" : "Available Jobs",
			icon: <Briefcase size={20} />,
			path: "/dashboard/jobs",
			badge: userRole === "CLIENT" ? badgeCounts.pendingJobs : undefined,
			roles: ["CLIENT", "MECHANIC", "ADMIN"],
		},
		{
			id: "search-jobs",
			label: "Browse Jobs",
			icon: <Search size={20} />,
			path: "/dashboard/search-jobs",
			roles: ["MECHANIC"],
		},
		{
			id: "my-bids",
			label: "My Bids",
			icon: <DollarSign size={20} />,
			path: "/dashboard/bids",
			badge: badgeCounts.activeBids,
			roles: ["MECHANIC"],
		},
		{
			id: "active-jobs",
			label: "Active Jobs",
			icon: <Clock size={20} />,
			path: "/dashboard/active-jobs",
			roles: ["MECHANIC"],
		},
		{
			id: "create-job",
			label: "Post New Job",
			icon: <Car size={20} />,
			path: "/dashboard/create-job",
			roles: ["CLIENT"],
		},
		{
			id: "messages",
			label: "Messages",
			icon: <MessageSquare size={20} />,
			path: "/dashboard/messages",
			badge: badgeCounts.messages,
			roles: ["CLIENT", "MECHANIC", "ADMIN"],
		},
		{
			id: "reviews",
			label: "Reviews",
			icon: <Star size={20} />,
			path: "/dashboard/reviews",
			roles: ["CLIENT", "MECHANIC"],
		},
		{
			id: "disputes",
			label: "Disputes",
			icon: <AlertTriangle size={20} />,
			path: "/disputes",
			roles: ["CLIENT", "MECHANIC"],
		},
		{
			id: "mechanics",
			label: "Mechanics",
			icon: <Wrench size={20} />,
			path: "/dashboard/mechanics",
			roles: ["CLIENT", "ADMIN"],
		},
		{
			id: "clients",
			label: "Clients",
			icon: <Users size={20} />,
			path: "/dashboard/clients",
			roles: ["ADMIN"],
		},
		{
			id: "verification",
			label: "Verification",
			icon: <Shield size={20} />,
			path: "/dashboard/verification",
			roles: ["MECHANIC", "ADMIN"],
		},
		{
			id: "analytics",
			label: "Analytics",
			icon: <TrendingUp size={20} />,
			path: "/dashboard/analytics",
			roles: ["ADMIN"],
		},
		{
			id: "reports",
			label: "Reports",
			icon: <FileText size={20} />,
			path: "/dashboard/reports",
			roles: ["ADMIN"],
		},
		{
			id: "notifications",
			label: "Notifications",
			icon: <Bell size={20} />,
			path: "/dashboard/notifications",
			badge: badgeCounts.notifications,
			roles: ["CLIENT", "MECHANIC", "ADMIN"],
		},
	];

	const bottomItems: NavItem[] = [
		{
			id: "profile",
			label: "Profile",
			icon: <User size={20} />,
			path: "/dashboard/profile",
			roles: ["CLIENT", "MECHANIC", "ADMIN"],
		},
		{
			id: "settings",
			label: "Settings",
			icon: <Settings size={20} />,
			path: "/dashboard/settings",
			roles: ["CLIENT", "MECHANIC", "ADMIN"],
		},
	];

	const filteredNavItems = navigationItems.filter((item) =>
		item.roles.includes(userRole)
	);

	const filteredBottomItems = bottomItems.filter((item) =>
		item.roles.includes(userRole)
	);

	const handleNavigation = (path: string) => {
		navigate(path);
	};

	const handleLogout = () => {
		// Handle logout logic here
		localStorage.removeItem("token");
		navigate("/login");
	};

	const isActive = (path: string) => {
		return location.pathname === path;
	};

	const getRoleColor = (role: string) => {
		switch (role) {
			case "CLIENT":
				return "bg-blue-100 text-blue-800";
			case "MECHANIC":
				return "bg-green-100 text-green-800";
			case "ADMIN":
				return "bg-purple-100 text-purple-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getRoleIcon = (role: string) => {
		switch (role) {
			case "CLIENT":
				return <User size={16} />;
			case "MECHANIC":
				return <Wrench size={16} />;
			case "ADMIN":
				return <Shield size={16} />;
			default:
				return <User size={16} />;
		}
	};

	return (
		<div
			className={`bg-white border-r border-gray-200 h-screen flex flex-col transition-all duration-300 ${
				isCollapsed ? "w-16" : "w-64"
			}`}>
			{/* Header */}
			<div className="p-4 border-b border-gray-200">
				<div className="flex items-center justify-between">
					{!isCollapsed && (
						<div className="flex items-center space-x-2">
							<div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
								<Wrench className="text-white" size={20} />
							</div>
							<span className="font-bold text-xl text-gray-800">MechHub</span>
						</div>
					)}
					{onToggleCollapse && (
						<button
							onClick={onToggleCollapse}
							className="p-1 rounded-md hover:bg-gray-100 transition-colors">
							{isCollapsed ? <Menu size={20} /> : <X size={20} />}
						</button>
					)}
				</div>
			</div>

			{/* User Profile Section */}
			<div className="p-4 border-b border-gray-200">
				<div className="flex items-center space-x-3">
					<div className="relative">
						{userAvatar ? (
							<img
								src={userAvatar}
								alt={userName}
								className="w-10 h-10 rounded-full object-cover"
							/>
						) : (
							<div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
								<User size={20} className="text-gray-600" />
							</div>
						)}
						<div className="absolute -bottom-1 -right-1">
							<div
								className={`w-4 h-4 rounded-full flex items-center justify-center ${getRoleColor(
									userRole
								)}`}>
								{getRoleIcon(userRole)}
							</div>
						</div>
					</div>
					{!isCollapsed && (
						<div className="flex-1 min-w-0">
							<p className="text-sm font-medium text-gray-900 truncate">
								{userName}
							</p>
							<div className="flex items-center space-x-1">
								<span
									className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(
										userRole
									)}`}>
									{userRole.toLowerCase()}
								</span>
							</div>
						</div>
					)}
				</div>
			</div>

			{/* Navigation Items */}
			<nav className="flex-1 overflow-y-auto py-4">
				<div className="px-2 space-y-1">
					{filteredNavItems.map((item) => (
						<button
							key={item.id}
							onClick={() => handleNavigation(item.path)}
							onMouseEnter={() => setHoveredItem(item.id)}
							onMouseLeave={() => setHoveredItem(null)}
							className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 relative ${
								isActive(item.path)
									? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
									: "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
							}`}>
							<div className="flex items-center flex-1">
								<div
									className={`flex items-center justify-center ${
										isCollapsed ? "w-full" : "mr-3"
									}`}>
									{item.icon}
								</div>
								{!isCollapsed && (
									<>
										<span className="flex-1 text-left">{item.label}</span>
										{item.badge && item.badge > 0 && (
											<span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
												{item.badge > 99 ? "99+" : item.badge}
											</span>
										)}
									</>
								)}
							</div>

							{/* Tooltip for collapsed state */}
							{isCollapsed && hoveredItem === item.id && (
								<div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap z-50">
									{item.label}
									{item.badge && item.badge > 0 && (
										<span className="ml-1 bg-red-500 rounded-full px-1">
											{item.badge}
										</span>
									)}
								</div>
							)}
						</button>
					))}
				</div>
			</nav>

			{/* Bottom Section */}
			<div className="border-t border-gray-200 p-2">
				<div className="space-y-1">
					{filteredBottomItems.map((item) => (
						<button
							key={item.id}
							onClick={() => handleNavigation(item.path)}
							onMouseEnter={() => setHoveredItem(item.id)}
							onMouseLeave={() => setHoveredItem(null)}
							className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 relative ${
								isActive(item.path)
									? "bg-blue-50 text-blue-700"
									: "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
							}`}>
							<div className="flex items-center flex-1">
								<div
									className={`flex items-center justify-center ${
										isCollapsed ? "w-full" : "mr-3"
									}`}>
									{item.icon}
								</div>
								{!isCollapsed && (
									<span className="flex-1 text-left">{item.label}</span>
								)}
							</div>

							{/* Tooltip for collapsed state */}
							{isCollapsed && hoveredItem === item.id && (
								<div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap z-50">
									{item.label}
								</div>
							)}
						</button>
					))}

					{/* Logout Button */}
					<button
						onClick={handleLogout}
						onMouseEnter={() => setHoveredItem("logout")}
						onMouseLeave={() => setHoveredItem(null)}
						className="w-full flex items-center px-3 py-2 text-sm font-medium rounded-md text-red-600 hover:bg-red-50 transition-all duration-200 relative">
						<div className="flex items-center flex-1">
							<div
								className={`flex items-center justify-center ${
									isCollapsed ? "w-full" : "mr-3"
								}`}>
								<LogOut size={20} />
							</div>
							{!isCollapsed && <span className="flex-1 text-left">Logout</span>}
						</div>

						{/* Tooltip for collapsed state */}
						{isCollapsed && hoveredItem === "logout" && (
							<div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap z-50">
								Logout
							</div>
						)}
					</button>
				</div>
			</div>
		</div>
	);
};

export default Sidebar;
