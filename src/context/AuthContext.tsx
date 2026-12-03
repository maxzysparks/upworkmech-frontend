import React, {
	createContext,
	useContext,
	useEffect,
	useState,
	ReactNode,
} from "react";

// Types matching your backend Prisma schema
export type UserRole = "CLIENT" | "MECHANIC" | "ADMIN";

export interface User {
	id: string;
	email: string;
	role: UserRole;
	emailVerified: boolean;
	firstName?: string;
	lastName?: string;
	phone?: string;
	avatar?: string;
	createdAt: string;
	updatedAt: string;
	// Mechanic-specific fields
	specializations?: string[];
	experience?: number;
	hourlyRate?: number;
	verificationStatus?: "PENDING" | "APPROVED" | "REJECTED";
	// Client-specific fields
	company?: string;
}

export interface AuthState {
	user: User | null;
	token: string | null;
	isAuthenticated: boolean;
	isLoading: boolean;
	emailVerificationSent: boolean;
}

export interface LoginCredentials {
	email: string;
	password: string;
}

export interface RegisterCredentials {
	email: string;
	password: string;
	firstName: string;
	lastName: string;
	role: UserRole;
	phone?: string;
	// Mechanic-specific registration fields
	specializations?: string[];
	experience?: number;
	hourlyRate?: number;
	// Client-specific registration fields
	company?: string;
}

export interface AuthContextType extends AuthState {
	login: (credentials: LoginCredentials) => Promise<void>;
	register: (credentials: RegisterCredentials) => Promise<void>;
	logout: () => void;
	refreshUser: () => Promise<void>;
	updateProfile: (updates: Partial<User>) => Promise<void>;
	verifyEmail: (token: string) => Promise<void>;
	resendVerification: () => Promise<void>;
	forgotPassword: (email: string) => Promise<void>;
	resetPassword: (token: string, newPassword: string) => Promise<void>;
	changePassword: (
		currentPassword: string,
		newPassword: string
	) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// API configuration - adjust the base URL to match your backend
const API_BASE_URL =
	process.env.REACT_APP_API_URL || "http://localhost:3001/api";

// Token storage utilities
const TOKEN_KEY = "upwork_mech_token";
const USER_KEY = "upwork_mech_user";

const getStoredToken = (): string | null => {
	try {
		return localStorage.getItem(TOKEN_KEY);
	} catch {
		return null;
	}
};

const getStoredUser = (): User | null => {
	try {
		const storedUser = localStorage.getItem(USER_KEY);
		return storedUser ? JSON.parse(storedUser) : null;
	} catch {
		return null;
	}
};

const setStoredAuth = (token: string, user: User): void => {
	try {
		localStorage.setItem(TOKEN_KEY, token);
		localStorage.setItem(USER_KEY, JSON.stringify(user));
	} catch (error) {
		console.error("Failed to store auth data:", error);
	}
};

const clearStoredAuth = (): void => {
	try {
		localStorage.removeItem(TOKEN_KEY);
		localStorage.removeItem(USER_KEY);
	} catch (error) {
		console.error("Failed to clear auth data:", error);
	}
};

// API utilities with mock fallback for development
const apiRequest = async (
	endpoint: string,
	options: RequestInit = {}
): Promise<any> => {
	const token = getStoredToken();

	// Force mock mode for development - you can disable this when backend is ready
	const FORCE_MOCK_MODE = true;

	console.log("🔍 API_BASE_URL:", API_BASE_URL);
	console.log("🔍 REACT_APP_API_URL from env:", process.env.REACT_APP_API_URL);

	if (FORCE_MOCK_MODE) {
		console.log("🧪 Using mock authentication mode");
		console.log("🧪 Mock auth called for endpoint:", endpoint);
		console.log("🧪 Request options:", options);
		return handleMockAuth(endpoint, options);
	}

	const config: RequestInit = {
		headers: {
			"Content-Type": "application/json",
			...(token && { Authorization: `Bearer ${token}` }),
			...options.headers,
		},
		...options,
	};

	try {
		const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

		if (!response.ok) {
			// If backend is not available, fall back to mock auth for development
			if (response.status === 0 || !response.status) {
				console.log("🔄 Backend unavailable, falling back to mock auth");
				return handleMockAuth(endpoint, options);
			}
			const errorData = await response
				.json()
				.catch(() => ({ message: "Network error" }));
			throw new Error(
				errorData.message || `HTTP error! status: ${response.status}`
			);
		}

		return response.json();
	} catch (error) {
		// If network error (backend not running), use mock auth
		if (error instanceof TypeError && error.message.includes("fetch")) {
			console.warn("🔄 Backend not available, using mock authentication");
			return handleMockAuth(endpoint, options);
		}
		throw error;
	}
};

// Mock authentication for development
const handleMockAuth = (endpoint: string, options: RequestInit): any => {
	console.log("🧪 Mock auth called for endpoint:", endpoint);
	const body = options.body ? JSON.parse(options.body as string) : null;
	console.log("📥 Request body:", body);

	// Mock users for testing
	const mockUsers = [
		{
			id: "1",
			email: "client@test.com",
			role: "CLIENT" as UserRole,
			emailVerified: true,
			firstName: "John",
			lastName: "Client",
			phone: "+2348012345678",
			company: "Test Company",
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: "2",
			email: "mechanic@test.com",
			role: "MECHANIC" as UserRole,
			emailVerified: true,
			firstName: "Mike",
			lastName: "Mechanic",
			phone: "+2348087654321",
			specializations: ["Engine Repair", "Electrical"],
			experience: 5,
			hourlyRate: 5000,
			verificationStatus: "APPROVED" as const,
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
		{
			id: "3",
			email: "admin@test.com",
			role: "ADMIN" as UserRole,
			emailVerified: true,
			firstName: "Admin",
			lastName: "User",
			phone: "+2348012345679",
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		},
	];

	switch (endpoint) {
		case "/auth/login":
			if (body && body.email && body.password) {
				console.log("🔍 Looking for user with email:", body.email);
				// Mock login - accept any password for demo users
				const user = mockUsers.find(
					(u) => u.email.toLowerCase() === body.email.toLowerCase()
				);
				console.log("👤 Found user:", user);
				console.log("🔑 Password provided:", body.password);

				if (user && body.password === "password") {
					const response = {
						success: true,
						message: "Login successful",
						user,
						token: `mock-token-${user.id}`,
					};
					console.log("✅ Mock login successful:", response);
					return response;
				}
			}
			const errorMsg =
				"Invalid email or password. Try: client@test.com, mechanic@test.com, or admin@test.com with password: password";
			console.error("❌ Mock login failed:", errorMsg);
			throw new Error(errorMsg);

		case "/auth/register":
			if (body && body.email && body.password) {
				const newUser = {
					id: Date.now().toString(),
					email: body.email,
					role: body.role || "CLIENT",
					emailVerified: false,
					firstName: body.firstName,
					lastName: body.lastName,
					phone: body.phone,
					company: body.company,
					specializations: body.specializations,
					experience: body.experience,
					hourlyRate: body.hourlyRate,
					verificationStatus: "PENDING" as const,
					createdAt: new Date().toISOString(),
					updatedAt: new Date().toISOString(),
				};
				return {
					success: true,
					message: "Registration successful",
					user: newUser,
					token: `mock-token-${newUser.id}`,
				};
			}
			throw new Error("Registration failed");

		case "/auth/me":
			const token = getStoredToken();
			if (token && token.startsWith("mock-token-")) {
				const userId = token.split("-")[2];
				const user = mockUsers.find((u) => u.id === userId);
				if (user) {
					return { user };
				}
			}
			throw new Error("Invalid token");

		default:
			throw new Error(`Mock endpoint ${endpoint} not implemented`);
	}
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	const [authState, setAuthState] = useState<AuthState>({
		user: null,
		token: null,
		isAuthenticated: false,
		isLoading: true,
		emailVerificationSent: false,
	});

	// Initialize auth state from localStorage
	useEffect(() => {
		const initializeAuth = async () => {
			try {
				const storedToken = getStoredToken();
				const storedUser = getStoredUser();

				if (storedToken && storedUser) {
					// Verify token is still valid by fetching current user
					try {
						const userData = await apiRequest("/auth/me");
						setAuthState({
							user: userData.user,
							token: storedToken,
							isAuthenticated: true,
							isLoading: false,
							emailVerificationSent: false,
						});
					} catch (error) {
						// Token is invalid, clear stored data
						clearStoredAuth();
						setAuthState((prev) => ({
							...prev,
							isLoading: false,
						}));
					}
				} else {
					setAuthState((prev) => ({
						...prev,
						isLoading: false,
					}));
				}
			} catch (error) {
				console.error("Auth initialization error:", error);
				setAuthState((prev) => ({
					...prev,
					isLoading: false,
				}));
			}
		};

		initializeAuth();
	}, []);

	const login = async (credentials: LoginCredentials): Promise<void> => {
		try {
			const response = await apiRequest("/auth/login", {
				method: "POST",
				body: JSON.stringify(credentials),
			});

			const { user, token } = response;

			setStoredAuth(token, user);
			setAuthState({
				user,
				token,
				isAuthenticated: true,
				isLoading: false,
				emailVerificationSent: false,
			});
		} catch (error) {
			console.error("Login error:", error);
			throw error;
		}
	};

	const register = async (credentials: RegisterCredentials): Promise<void> => {
		try {
			const response = await apiRequest("/auth/register", {
				method: "POST",
				body: JSON.stringify(credentials),
			});

			// Registration successful, but user needs to verify email
			setAuthState((prev) => ({
				...prev,
				emailVerificationSent: true,
				isLoading: false,
			}));

			// If the backend returns a token immediately (auto-login after registration)
			if (response.token && response.user) {
				const { user, token } = response;
				setStoredAuth(token, user);
				setAuthState({
					user,
					token,
					isAuthenticated: true,
					isLoading: false,
					emailVerificationSent: false,
				});
			}
		} catch (error) {
			console.error("Registration error:", error);
			throw error;
		}
	};

	const logout = (): void => {
		clearStoredAuth();
		setAuthState({
			user: null,
			token: null,
			isAuthenticated: false,
			isLoading: false,
			emailVerificationSent: false,
		});
	};

	const refreshUser = async (): Promise<void> => {
		try {
			const response = await apiRequest("/auth/me");
			const updatedUser = response.user;

			setAuthState((prev) => ({
				...prev,
				user: updatedUser,
			}));

			// Update stored user data
			if (authState.token) {
				setStoredAuth(authState.token, updatedUser);
			}
		} catch (error) {
			console.error("Refresh user error:", error);
			// If refresh fails, user might need to re-authenticate
			logout();
			throw error;
		}
	};

	const updateProfile = async (updates: Partial<User>): Promise<void> => {
		try {
			const response = await apiRequest("/auth/profile", {
				method: "PUT",
				body: JSON.stringify(updates),
			});

			const updatedUser = response.user;

			setAuthState((prev) => ({
				...prev,
				user: updatedUser,
			}));

			// Update stored user data
			if (authState.token) {
				setStoredAuth(authState.token, updatedUser);
			}
		} catch (error) {
			console.error("Update profile error:", error);
			throw error;
		}
	};

	const verifyEmail = async (token: string): Promise<void> => {
		try {
			const response = await apiRequest("/auth/verify-email", {
				method: "POST",
				body: JSON.stringify({ token }),
			});

			// If verification returns updated user data
			if (response.user && authState.user) {
				const updatedUser = { ...authState.user, emailVerified: true };
				setAuthState((prev) => ({
					...prev,
					user: updatedUser,
				}));

				if (authState.token) {
					setStoredAuth(authState.token, updatedUser);
				}
			}
		} catch (error) {
			console.error("Email verification error:", error);
			throw error;
		}
	};

	const resendVerification = async (): Promise<void> => {
		try {
			await apiRequest("/auth/resend-verification", {
				method: "POST",
			});

			setAuthState((prev) => ({
				...prev,
				emailVerificationSent: true,
			}));
		} catch (error) {
			console.error("Resend verification error:", error);
			throw error;
		}
	};

	const forgotPassword = async (email: string): Promise<void> => {
		try {
			await apiRequest("/auth/forgot-password", {
				method: "POST",
				body: JSON.stringify({ email }),
			});
		} catch (error) {
			console.error("Forgot password error:", error);
			throw error;
		}
	};

	const resetPassword = async (
		token: string,
		newPassword: string
	): Promise<void> => {
		try {
			await apiRequest("/auth/reset-password", {
				method: "POST",
				body: JSON.stringify({ token, newPassword }),
			});
		} catch (error) {
			console.error("Reset password error:", error);
			throw error;
		}
	};

	const changePassword = async (
		currentPassword: string,
		newPassword: string
	): Promise<void> => {
		try {
			await apiRequest("/auth/change-password", {
				method: "POST",
				body: JSON.stringify({ currentPassword, newPassword }),
			});
		} catch (error) {
			console.error("Change password error:", error);
			throw error;
		}
	};

	const contextValue: AuthContextType = {
		...authState,
		login,
		register,
		logout,
		refreshUser,
		updateProfile,
		verifyEmail,
		resendVerification,
		forgotPassword,
		resetPassword,
		changePassword,
	};

	return (
		<AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
	);
};

// Custom hook for using auth context
export const useAuth = (): AuthContextType => {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
};

// Higher-order component for protecting routes
export const withAuth = <P extends object>(
	Component: React.ComponentType<P>,
	requiredRoles?: UserRole[]
) => {
	return (props: P) => {
		const { isAuthenticated, user, isLoading } = useAuth();

		if (isLoading) {
			return (
				<div className="flex items-center justify-center min-h-screen">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
				</div>
			);
		}

		if (!isAuthenticated || !user) {
			// Redirect to login - you might want to use your router here
			window.location.href = "/login";
			return null;
		}

		if (requiredRoles && !requiredRoles.includes(user.role)) {
			return (
				<div className="flex items-center justify-center min-h-screen">
					<div className="text-center">
						<h2 className="text-2xl font-bold text-gray-900 mb-2">
							Access Denied
						</h2>
						<p className="text-gray-600">
							You don't have permission to access this page.
						</p>
					</div>
				</div>
			);
		}

		return <Component {...props} />;
	};
};

export default AuthContext;
