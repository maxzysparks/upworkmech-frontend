import React, { useState, createContext, useContext, useEffect } from "react";
import ClerkAuthContext from "../context/ClerkAuthContext";

// Types matching your backend
interface User {
	id: string;
	email: string;
	role: "CLIENT" | "MECHANIC" | "ADMIN";
	emailVerified: boolean;
	profile?: UserProfile;
}

interface UserProfile {
	firstName: string;
	lastName: string;
	phone?: string;
	avatar?: string;
	location?: string;
}

interface AuthContextType {
	user: User | null;
	token: string | null;
	login: (email: string, password: string) => Promise<void>;
	register: (userData: RegisterData) => Promise<void>;
	logout: () => void;
	isLoading: boolean;
	error: string | null;
}

interface RegisterData {
	email: string;
	password: string;
	role: "CLIENT" | "MECHANIC";
	firstName: string;
	lastName: string;
	phone?: string;
	location?: string;
}

interface LoginResponse {
	user: User;
	token: string;
}

const API_BASE_URL =
	process.env.REACT_APP_API_URL || "http://localhost:5000/api";
console.log("🔍 API_BASE_URL:", API_BASE_URL);
console.log("🔍 REACT_APP_API_URL from env:", process.env.REACT_APP_API_URL);
class AuthService {
	static async login(email: string, password: string): Promise<LoginResponse> {
		console.log("🔑 AuthService.login called with:", {
			email,
			password: "***",
		});
		console.log("🌐 API_BASE_URL:", API_BASE_URL);

		// TEMPORARY: Mock admin login for testing admin dashboard
		if (email === "admin@test.com" && password === "password") {
			console.log("✅ Mock admin login activated");
			return {
				user: {
					id: "admin-123",
					email: "admin@test.com",
					role: "ADMIN",
					emailVerified: true,
					profile: {
						firstName: "Admin",
						lastName: "User",
					},
				},
				token: "mock-admin-token",
			};
		}

		try {
			console.log("📤 Attempting login to:", `${API_BASE_URL}/auth/login`);
			console.log("📋 Request payload:", { email, password: "***" });

			const response = await fetch(`${API_BASE_URL}/auth/login`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ email, password }),
			});

			console.log("📥 Login response status:", response.status);
			console.log("📥 Login response ok:", response.ok);
			console.log(
				"📥 Login response headers:",
				Object.fromEntries(response.headers.entries())
			);

			// Check if response is ok
			if (!response.ok) {
				// Try to parse error response
				let errorMessage = "Login failed";
				try {
					const errorData = await response.json();
					errorMessage =
						errorData.message ||
						errorData.error ||
						`Server error: ${response.status}`;
				} catch (parseError) {
					// If we can't parse the error response, use status text
					errorMessage =
						response.statusText || `Server error: ${response.status}`;
				}
				throw new Error(errorMessage);
			}

			// Try to parse successful response
			try {
				const data = await response.json();
				console.log("Login successful:", data);
				return data;
			} catch (parseError) {
				console.error("Failed to parse login response:", parseError);
				throw new Error(
					"Invalid response from server. Please check if your backend is running."
				);
			}
		} catch (error) {
			console.error("Login error:", error);

			// Handle network errors
			if (error instanceof TypeError && error.message.includes("fetch")) {
				throw new Error(
					"Unable to connect to server. Please check if your backend is running on " +
						API_BASE_URL
				);
			}

			// Re-throw the error if it's already a proper error
			throw error;
		}
	}

	static async register(userData: RegisterData): Promise<LoginResponse> {
		try {
			console.log(
				"Attempting registration to:",
				`${API_BASE_URL}/auth/register`
			);

			const response = await fetch(`${API_BASE_URL}/auth/register`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(userData),
			});

			console.log("Registration response status:", response.status);

			if (!response.ok) {
				let errorMessage = "Registration failed";
				try {
					const errorData = await response.json();
					errorMessage =
						errorData.message ||
						errorData.error ||
						`Server error: ${response.status}`;
				} catch (parseError) {
					errorMessage =
						response.statusText || `Server error: ${response.status}`;
				}
				throw new Error(errorMessage);
			}

			try {
				const data = await response.json();
				console.log("Registration successful:", data);
				return data;
			} catch (parseError) {
				console.error("Failed to parse registration response:", parseError);
				throw new Error(
					"Invalid response from server. Please check if your backend is running."
				);
			}
		} catch (error) {
			console.error("Registration error:", error);

			if (error instanceof TypeError && error.message.includes("fetch")) {
				throw new Error(
					"Unable to connect to server. Please check if your backend is running on " +
						API_BASE_URL
				);
			}

			throw error;
		}
	}

	static async verifyEmail(token: string): Promise<void> {
		try {
			const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ token }),
			});

			if (!response.ok) {
				let errorMessage = "Email verification failed";
				try {
					const errorData = await response.json();
					errorMessage =
						errorData.message ||
						errorData.error ||
						`Server error: ${response.status}`;
				} catch (parseError) {
					errorMessage =
						response.statusText || `Server error: ${response.status}`;
				}
				throw new Error(errorMessage);
			}
		} catch (error) {
			if (error instanceof TypeError && error.message.includes("fetch")) {
				throw new Error(
					"Unable to connect to server. Please check if your backend is running."
				);
			}
			throw error;
		}
	}

	static async forgotPassword(email: string): Promise<void> {
		try {
			const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ email }),
			});

			if (!response.ok) {
				let errorMessage = "Password reset request failed";
				try {
					const errorData = await response.json();
					errorMessage =
						errorData.message ||
						errorData.error ||
						`Server error: ${response.status}`;
				} catch (parseError) {
					errorMessage =
						response.statusText || `Server error: ${response.status}`;
				}
				throw new Error(errorMessage);
			}
		} catch (error) {
			if (error instanceof TypeError && error.message.includes("fetch")) {
				throw new Error(
					"Unable to connect to server. Please check if your backend is running."
				);
			}
			throw error;
		}
	}

	static async resetPassword(
		token: string,
		newPassword: string
	): Promise<void> {
		try {
			const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ token, newPassword }),
			});

			if (!response.ok) {
				let errorMessage = "Password reset failed";
				try {
					const errorData = await response.json();
					errorMessage =
						errorData.message ||
						errorData.error ||
						`Server error: ${response.status}`;
				} catch (parseError) {
					errorMessage =
						response.statusText || `Server error: ${response.status}`;
				}
				throw new Error(errorMessage);
			}
		} catch (error) {
			if (error instanceof TypeError && error.message.includes("fetch")) {
				throw new Error(
					"Unable to connect to server. Please check if your backend is running."
				);
			}
			throw error;
		}
	}
}

// Auth Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	const [user, setUser] = useState<User | null>(null);
	const [token, setToken] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		// Check for stored auth on mount
		const storedToken = localStorage.getItem("upworkmech_token");
		const storedUser = localStorage.getItem("upworkmech_user");

		if (storedToken && storedUser) {
			setToken(storedToken);
			setUser(JSON.parse(storedUser));
		}
		setIsLoading(false);
	}, []);

	const login = async (email: string, password: string) => {
		setIsLoading(true);
		setError(null);

		try {
			const response = await AuthService.login(email, password);
			setUser(response.user);
			setToken(response.token);

			// Store in localStorage
			localStorage.setItem("upworkmech_token", response.token);
			localStorage.setItem("upworkmech_user", JSON.stringify(response.user));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Login failed");
			throw err;
		} finally {
			setIsLoading(false);
		}
	};

	const register = async (userData: RegisterData) => {
		setIsLoading(true);
		setError(null);

		try {
			const response = await AuthService.register(userData);
			setUser(response.user);
			setToken(response.token);

			// Store in localStorage
			localStorage.setItem("upworkmech_token", response.token);
			localStorage.setItem("upworkmech_user", JSON.stringify(response.user));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Registration failed");
			throw err;
		} finally {
			setIsLoading(false);
		}
	};

	const logout = () => {
		setUser(null);
		setToken(null);
		localStorage.removeItem("upworkmech_token");
		localStorage.removeItem("upworkmech_user");
	};

	return (
		<AuthContext.Provider
			value={{
				user,
				token,
				login,
				register,
				logout,
				isLoading,
				error,
			}}>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => {
	const context = useContext(AuthContext);
	// The app is wrapped in ClerkAuthProvider (see App.tsx), not this legacy
	// AuthProvider. Fall back to the Clerk context so pages such as /jobs,
	// /mechanics and /dashboard no longer crash with a blank screen.
	const clerk = useContext(ClerkAuthContext);

	if (context !== undefined) {
		return context;
	}
	if (clerk !== undefined) {
		const u = clerk.user;
		const adapted: User | null = u
			? {
					id: u.id,
					email: u.email,
					role: u.role,
					emailVerified: u.emailVerified,
					profile: {
						firstName: u.firstName || "",
						lastName: u.lastName || "",
						phone: u.phone,
						avatar: u.avatar,
					},
			  }
			: null;
		const noop = async () => {
			throw new Error("Use the Clerk sign-in flow");
		};
		return {
			user: adapted,
			token: null as string | null,
			login: noop,
			register: noop,
			logout: () => {
				void clerk.signOut();
			},
			isLoading: clerk.isLoading,
			error: null as string | null,
			getToken: clerk.getToken,
		} as AuthContextType & { getToken: () => Promise<string | null> };
	}
	throw new Error("useAuth must be used within an AuthProvider");
};

// Forgot Password Component
export const ForgotPasswordForm: React.FC<{
	onSuccess?: () => void;
	onBack?: () => void;
}> = ({ onSuccess, onBack }) => {
	const [email, setEmail] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);
		setError("");

		try {
			await AuthService.forgotPassword(email);
			setSuccess(true);
			setTimeout(() => {
				onSuccess?.();
			}, 3000); // Auto close after 3 seconds
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Password reset request failed"
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	if (success) {
		return (
			<div className="auth-form-container">
				<div className="auth-form">
					<div className="auth-header">
						<h2>📧 Check Your Email</h2>
						<p>Password reset instructions sent</p>
					</div>

					<div className="auth-success">
						<span>✅ We've sent password reset instructions to {email}</span>
					</div>

					<div className="auth-reset-instructions-container">
						<p className="auth-reset-instructions-text">
							Check your email and click the reset link to create a new
							password.
						</p>
						<button type="button" className="auth-link" onClick={onBack}>
							← Back to Sign In
						</button>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="auth-form-container">
			<div className="auth-form">
				<div className="auth-header">
					<h2>🔐 Reset Password</h2>
					<p>Enter your email to receive reset instructions</p>
				</div>

				{error && (
					<div className="auth-error">
						<span>⚠️ {error}</span>
					</div>
				)}

				<form onSubmit={handleSubmit} className="auth-form-fields">
					<div className="form-field">
						<label htmlFor="reset-email">Email Address</label>
						<input
							id="reset-email"
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							placeholder="Enter your email address"
							required
							disabled={isSubmitting}
						/>
					</div>

					<button
						type="submit"
						className="auth-submit-btn"
						disabled={isSubmitting || !email}>
						{isSubmitting ? "📧 Sending..." : "📧 Send Reset Instructions"}
					</button>
				</form>

				<div className="auth-footer">
					<p>
						<button type="button" className="auth-link" onClick={onBack}>
							← Back to Sign In
						</button>
					</p>
				</div>
			</div>
		</div>
	);
};

// Updated Login Component
export const LoginForm: React.FC<{
	onSuccess?: () => void;
	onSwitchToRegister?: () => void;
	onSwitchToForgotPassword?: () => void;
}> = ({ onSuccess, onSwitchToRegister, onSwitchToForgotPassword }) => {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");

	const { login } = useAuth();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);
		setError("");

		try {
			await login(email, password);
			onSuccess?.();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Login failed");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="auth-form-container">
			<div className="auth-form">
				<div className="auth-header">
					<h2> Welcome Back to UpworkMech</h2>
					<p>Sign in to your account</p>
				</div>

				{error && (
					<div className="auth-error">
						<span>⚠️ {error}</span>
					</div>
				)}

				<form onSubmit={handleSubmit} className="auth-form-fields">
					<div className="form-field">
						<label htmlFor="email">Email Address</label>
						<input
							id="email"
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							placeholder="Enter your email"
							required
							disabled={isSubmitting}
						/>
					</div>

					<div className="form-field">
						<label htmlFor="password">Password</label>
						<div className="password-input">
							<input
								id="password"
								type={showPassword ? "text" : "password"}
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								placeholder="Enter your password"
								required
								disabled={isSubmitting}
							/>
							<button
								type="button"
								className="password-toggle"
								onClick={() => setShowPassword(!showPassword)}>
								{showPassword ? "🙈" : "👁️"}
							</button>
						</div>
					</div>

					<button
						type="submit"
						className="auth-submit-btn"
						disabled={isSubmitting || !email || !password}>
						{isSubmitting ? "🔄 Signing In..." : " Sign In"}
					</button>
				</form>

				<div className="auth-footer">
					<button
						type="button"
						className="auth-link"
						onClick={onSwitchToForgotPassword}>
						Forgot Password?
					</button>
					<p>
						Don't have an account?{" "}
						<button
							type="button"
							className="auth-link"
							onClick={onSwitchToRegister}>
							Sign Up
						</button>
					</p>
				</div>
			</div>
		</div>
	);
};

// Register Component
export const RegisterForm: React.FC<{
	onSuccess?: () => void;
	onSwitchToLogin?: () => void;
}> = ({ onSuccess, onSwitchToLogin }) => {
	const [formData, setFormData] = useState({
		email: "",
		password: "",
		confirmPassword: "",
		firstName: "",
		lastName: "",
		phone: "",
		location: "",
		role: "CLIENT" as "CLIENT" | "MECHANIC",
	});
	const [showPassword, setShowPassword] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");

	const { register } = useAuth();

	const handleInputChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);
		setError("");

		if (formData.password !== formData.confirmPassword) {
			setError("Passwords do not match");
			setIsSubmitting(false);
			return;
		}

		if (formData.password.length < 6) {
			setError("Password must be at least 6 characters");
			setIsSubmitting(false);
			return;
		}

		try {
			const { confirmPassword, ...registerData } = formData;
			await register(registerData);
			onSuccess?.();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Registration failed");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className="auth-form-container">
			<div className="auth-form">
				<div className="auth-header">
					<h2> Join UpworkMech</h2>
					<p>Create your account to get started</p>
				</div>

				{error && (
					<div className="auth-error">
						<span>⚠️ {error}</span>
					</div>
				)}

				<form onSubmit={handleSubmit} className="auth-form-fields">
					<div className="form-row">
						<div className="form-field">
							<label htmlFor="firstName">First Name</label>
							<input
								id="firstName"
								name="firstName"
								type="text"
								value={formData.firstName}
								onChange={handleInputChange}
								placeholder="First name"
								required
								disabled={isSubmitting}
							/>
						</div>
						<div className="form-field">
							<label htmlFor="lastName">Last Name</label>
							<input
								id="lastName"
								name="lastName"
								type="text"
								value={formData.lastName}
								onChange={handleInputChange}
								placeholder="Last name"
								required
								disabled={isSubmitting}
							/>
						</div>
					</div>

					<div className="form-field">
						<label htmlFor="email">Email Address</label>
						<input
							id="email"
							name="email"
							type="email"
							value={formData.email}
							onChange={handleInputChange}
							placeholder="Enter your email"
							required
							disabled={isSubmitting}
						/>
					</div>

					<div className="form-field">
						<label htmlFor="phone">Phone Number</label>
						<input
							id="phone"
							name="phone"
							type="tel"
							value={formData.phone}
							onChange={handleInputChange}
							placeholder="+234 800 123 4567"
							disabled={isSubmitting}
						/>
					</div>

					<div className="form-field">
						<label htmlFor="location">Location (City, State)</label>
						<input
							id="location"
							name="location"
							type="text"
							value={formData.location}
							onChange={handleInputChange}
							placeholder="e.g., Lagos, Lagos State"
							disabled={isSubmitting}
						/>
					</div>

					<div className="form-field">
						<label htmlFor="role">Account Type</label>
						<select
							id="role"
							name="role"
							value={formData.role}
							onChange={handleInputChange}
							required
							disabled={isSubmitting}>
							<option value="CLIENT"> Vehicle Owner (Client)</option>
							<option value="MECHANIC"> Mechanic (Service Provider)</option>
						</select>
					</div>

					<div className="form-field">
						<label htmlFor="password">Password</label>
						<div className="password-input">
							<input
								id="password"
								name="password"
								type={showPassword ? "text" : "password"}
								value={formData.password}
								onChange={handleInputChange}
								placeholder="Create a password (min. 6 characters)"
								required
								disabled={isSubmitting}
							/>
							<button
								type="button"
								className="password-toggle"
								onClick={() => setShowPassword(!showPassword)}>
								{showPassword ? "🙈" : "👁️"}
							</button>
						</div>
					</div>

					<div className="form-field">
						<label htmlFor="confirmPassword">Confirm Password</label>
						<input
							id="confirmPassword"
							name="confirmPassword"
							type="password"
							value={formData.confirmPassword}
							onChange={handleInputChange}
							placeholder="Confirm your password"
							required
							disabled={isSubmitting}
						/>
					</div>

					<button
						type="submit"
						className="auth-submit-btn"
						disabled={
							isSubmitting ||
							!formData.email ||
							!formData.password ||
							!formData.firstName ||
							!formData.lastName
						}>
						{isSubmitting ? "🔄 Creating Account..." : " Create Account"}
					</button>
				</form>

				<div className="auth-footer">
					<p>
						Already have an account?{" "}
						<button
							type="button"
							className="auth-link"
							onClick={onSwitchToLogin}>
							Sign In
						</button>
					</p>
				</div>
			</div>
		</div>
	);
};

// Updated Auth Modal Component with Forgot Password
export const AuthModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
	isOpen,
	onClose,
}) => {
	const [authMode, setAuthMode] = useState<
		"login" | "register" | "forgot-password"
	>("login");

	// Prevent body scroll when modal is open
	useEffect(() => {
		if (isOpen) {
			document.body.classList.add("modal-open");
			document.body.style.overflow = "hidden";
			document.body.style.position = "fixed";
			document.body.style.width = "100%";
			document.body.style.height = "100%";
		} else {
			document.body.classList.remove("modal-open");
			document.body.style.overflow = "";
			document.body.style.position = "";
			document.body.style.width = "";
			document.body.style.height = "";
		}

		return () => {
			document.body.classList.remove("modal-open");
			document.body.style.overflow = "";
			document.body.style.position = "";
			document.body.style.width = "";
			document.body.style.height = "";
		};
	}, [isOpen]);

	// Handle escape key
	useEffect(() => {
		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === "Escape" && isOpen) {
				onClose();
			}
		};

		if (isOpen) {
			document.addEventListener("keydown", handleEscape);
		}

		return () => {
			document.removeEventListener("keydown", handleEscape);
		};
	}, [isOpen, onClose]);

	// Reset to login mode when modal opens
	useEffect(() => {
		if (isOpen) {
			setAuthMode("login");
		}
	}, [isOpen]);

	if (!isOpen) return null;

	const handleSuccess = () => {
		onClose();
	};

	const handleOverlayClick = (e: React.MouseEvent) => {
		if (e.target === e.currentTarget) {
			onClose();
		}
	};

	return (
		<div className="auth-modal-overlay" onClick={handleOverlayClick}>
			<div className="auth-modal-content" onClick={(e) => e.stopPropagation()}>
				<button
					className="auth-modal-close"
					onClick={onClose}
					aria-label="Close modal"
					type="button">
					✕
				</button>

				{authMode === "login" && (
					<LoginForm
						onSuccess={handleSuccess}
						onSwitchToRegister={() => setAuthMode("register")}
						onSwitchToForgotPassword={() => setAuthMode("forgot-password")}
					/>
				)}

				{authMode === "register" && (
					<RegisterForm
						onSuccess={handleSuccess}
						onSwitchToLogin={() => setAuthMode("login")}
					/>
				)}

				{authMode === "forgot-password" && (
					<ForgotPasswordForm
						onSuccess={handleSuccess}
						onBack={() => setAuthMode("login")}
					/>
				)}
			</div>
		</div>
	);
};

// Protected Route Component
export const ProtectedRoute: React.FC<{
	children: React.ReactNode;
	requiredRole?: "CLIENT" | "MECHANIC" | "ADMIN";
	requireVerified?: boolean;
}> = ({ children, requiredRole, requireVerified = false }) => {
	const { user, isLoading } = useAuth();

	if (isLoading) {
		return (
			<div className="auth-loading">
				<div className="loading-spinner">🔄</div>
				<p>Loading...</p>
			</div>
		);
	}

	if (!user) {
		return (
			<div className="auth-required">
				<div className="auth-required-content">
					<h2>🔐 Authentication Required</h2>
					<p>Please sign in to access this page</p>
					<AuthModal isOpen={true} onClose={() => {}} />
				</div>
			</div>
		);
	}

	if (requiredRole && user.role !== requiredRole) {
		return (
			<div className="auth-unauthorized">
				<h2>🚫 Access Denied</h2>
				<p>You don't have permission to access this page</p>
			</div>
		);
	}

	if (requireVerified && !user.emailVerified) {
		return (
			<div className="auth-verification-required">
				<h2>📧 Email Verification Required</h2>
				<p>Please verify your email address to continue</p>
			</div>
		);
	}

	return <>{children}</>;
};
