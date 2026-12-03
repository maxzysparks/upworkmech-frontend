import { User } from '../hooks/useAuth';

// Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'CLIENT' | 'MECHANIC' | 'ADMIN';
  phone?: string;
  location?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  // Mechanic-specific registration fields
  specializations?: string[];
  experience?: number;
  hourlyRate?: number;
  certifications?: string[];
  // Client-specific registration fields
  company?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
  refreshToken?: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetData {
  token: string;
  newPassword: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface EmailVerificationData {
  token: string;
}

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const TIMEOUT_DURATION = 15000; // 15 seconds for auth operations

// Token storage keys
const TOKEN_KEY = 'upwork_mech_token';
const REFRESH_TOKEN_KEY = 'upwork_mech_refresh_token';
const USER_KEY = 'upwork_mech_user';

// Custom error class for authentication errors
export class AuthError extends Error {
  public status: number;
  public code?: string;
  public details?: any;

  constructor(message: string, status: number, code?: string, details?: any) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Storage utilities with error handling
export const authStorage = {
  // Token management
  getToken: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.warn('Failed to get token from storage:', error);
      return null;
    }
  },

  setToken: (token: string): void => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('Failed to store token:', error);
    }
  },

  getRefreshToken: (): string | null => {
    try {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.warn('Failed to get refresh token from storage:', error);
      return null;
    }
  },

  setRefreshToken: (token: string): void => {
    try {
      localStorage.setItem(REFRESH_TOKEN_KEY, token);
    } catch (error) {
      console.error('Failed to store refresh token:', error);
    }
  },

  // User data management
  getUser: (): User | null => {
    try {
      const userData = localStorage.getItem(USER_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.warn('Failed to get user data from storage:', error);
      // Clear corrupted data
      localStorage.removeItem(USER_KEY);
      return null;
    }
  },

  setUser: (user: User): void => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to store user data:', error);
    }
  },

  // Set complete auth data
  setAuthData: (token: string, user: User, refreshToken?: string): void => {
    try {
      authStorage.setToken(token);
      authStorage.setUser(user);
      if (refreshToken) {
        authStorage.setRefreshToken(refreshToken);
      }
    } catch (error) {
      console.error('Failed to store auth data:', error);
    }
  },

  // Clear all auth data
  clearAuthData: (): void => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (error) {
      console.error('Failed to clear auth data:', error);
    }
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!(authStorage.getToken() && authStorage.getUser());
  }
};

// Request timeout utility
const createTimeoutPromise = (timeout: number): Promise<never> => {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new AuthError('Request timeout', 408, 'TIMEOUT'));
    }, timeout);
  });
};

// Core auth request function
async function authRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  requiresAuth: boolean = false,
  timeout: number = TIMEOUT_DURATION
): Promise<T> {
  const token = requiresAuth ? authStorage.getToken() : null;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    // Create fetch promise with timeout
    const fetchPromise = fetch(url, config);
    const timeoutPromise = createTimeoutPromise(timeout);
    
    const response = await Promise.race([fetchPromise, timeoutPromise]);

    // Handle non-JSON responses
    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');

    if (!response.ok) {
      let errorMessage = `Authentication failed`;
      let errorCode = response.status.toString();
      let errorDetails = null;

      if (isJson) {
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || getErrorMessageByStatus(response.status);
          errorCode = errorData.code || errorCode;
          errorDetails = errorData.details || errorData;
        } catch {
          errorMessage = getErrorMessageByStatus(response.status);
        }
      } else {
        errorMessage = getErrorMessageByStatus(response.status);
      }

      throw new AuthError(errorMessage, response.status, errorCode, errorDetails);
    }

    if (!isJson) {
      throw new AuthError('Invalid response format', 422, 'INVALID_RESPONSE');
    }

    return await response.json();
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }

    // Network or other errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new AuthError('Network error - please check your connection', 0, 'NETWORK_ERROR');
    }

    throw new AuthError(
      error instanceof Error ? error.message : 'An unexpected error occurred',
      0,
      'UNKNOWN_ERROR',
      error
    );
  }
}

// Get user-friendly error messages by status code
function getErrorMessageByStatus(status: number): string {
  switch (status) {
    case 400:
      return 'Invalid request. Please check your input and try again.';
    case 401:
      return 'Invalid credentials. Please check your email and password.';
    case 403:
      return 'Access denied. You do not have permission to perform this action.';
    case 404:
      return 'Service not found. Please try again later.';
    case 409:
      return 'Email already exists. Please use a different email or try logging in.';
    case 422:
      return 'Invalid data provided. Please check your input.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
      return 'Server error. Please try again later.';
    case 503:
      return 'Service temporarily unavailable. Please try again later.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

// Validation utilities
export const authValidation = {
  validateEmail: (email: string): string | null => {
    if (!email || !email.trim()) {
      return 'Email is required';
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return 'Please enter a valid email address';
    }
    
    return null;
  },

  validatePassword: (password: string): string | null => {
    if (!password) {
      return 'Password is required';
    }
    
    if (password.length < 6) {
      return 'Password must be at least 6 characters long';
    }
    
    if (password.length > 100) {
      return 'Password must be less than 100 characters';
    }
    
    return null;
  },

  validateName: (name: string): string | null => {
    if (!name || !name.trim()) {
      return 'Name is required';
    }
    
    if (name.trim().length < 2) {
      return 'Name must be at least 2 characters long';
    }
    
    if (name.trim().length > 50) {
      return 'Name must be less than 50 characters';
    }
    
    return null;
  },

  validatePhone: (phone: string): string | null => {
    if (!phone || !phone.trim()) {
      return null; // Phone is optional
    }
    
    // Nigerian phone number validation
    const phoneRegex = /^(\+234|234|0)?[789][01]\d{8}$/;
    if (!phoneRegex.test(phone.replace(/\s+/g, ''))) {
      return 'Please enter a valid Nigerian phone number';
    }
    
    return null;
  },

  validateRegistration: (data: RegisterCredentials): Record<string, string> => {
    const errors: Record<string, string> = {};
    
    const emailError = authValidation.validateEmail(data.email);
    if (emailError) errors.email = emailError;
    
    const passwordError = authValidation.validatePassword(data.password);
    if (passwordError) errors.password = passwordError;
    
    const firstNameError = authValidation.validateName(data.firstName);
    if (firstNameError) errors.firstName = firstNameError;
    
    const lastNameError = authValidation.validateName(data.lastName);
    if (lastNameError) errors.lastName = lastNameError;
    
    const phoneError = authValidation.validatePhone(data.phone || '');
    if (phoneError) errors.phone = phoneError;
    
    if (!data.role || !['CLIENT', 'MECHANIC', 'ADMIN'].includes(data.role)) {
      errors.role = 'Please select a valid role';
    }
    
    // Mechanic-specific validation
    if (data.role === 'MECHANIC') {
      if (data.experience !== undefined && (data.experience < 0 || data.experience > 50)) {
        errors.experience = 'Experience must be between 0 and 50 years';
      }
      
      if (data.hourlyRate !== undefined && (data.hourlyRate < 1000 || data.hourlyRate > 50000)) {
        errors.hourlyRate = 'Hourly rate must be between ₦1,000 and ₦50,000';
      }
    }
    
    return errors;
  }
};

// Main Auth Service
export class AuthService {
  // Login user
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Validate input
      const emailError = authValidation.validateEmail(credentials.email);
      if (emailError) {
        throw new AuthError(emailError, 400, 'VALIDATION_ERROR');
      }
      
      const passwordError = authValidation.validatePassword(credentials.password);
      if (passwordError) {
        throw new AuthError(passwordError, 400, 'VALIDATION_ERROR');
      }

      const response = await authRequest<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: credentials.email.trim().toLowerCase(),
          password: credentials.password
        }),
      });

      // Store auth data if login successful
      if (response.success && response.user && response.token) {
        authStorage.setAuthData(response.token, response.user, response.refreshToken);
      }

      return response;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Register new user
  static async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    try {
      // Validate input
      const validationErrors = authValidation.validateRegistration(credentials);
      if (Object.keys(validationErrors).length > 0) {
        const firstError = Object.values(validationErrors)[0];
        throw new AuthError(firstError, 400, 'VALIDATION_ERROR', validationErrors);
      }

      const response = await authRequest<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          ...credentials,
          email: credentials.email.trim().toLowerCase(),
          firstName: credentials.firstName.trim(),
          lastName: credentials.lastName.trim(),
          phone: credentials.phone?.trim(),
          company: credentials.company?.trim()
        }),
      });

      // Store auth data if registration includes auto-login
      if (response.success && response.user && response.token) {
        authStorage.setAuthData(response.token, response.user, response.refreshToken);
      }

      return response;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  // Logout user
  static async logout(): Promise<void> {
    try {
      // Try to notify server about logout
      if (authStorage.isAuthenticated()) {
        await authRequest('/auth/logout', {
          method: 'POST',
        }, true).catch(() => {
          // Ignore server errors on logout
          console.warn('Server logout failed, proceeding with local logout');
        });
      }
    } finally {
      // Always clear local storage
      authStorage.clearAuthData();
    }
  }

  // Get current user
  static async getCurrentUser(): Promise<User> {
    try {
      const response = await authRequest<{ user: User }>('/auth/me', {}, true);
      
      // Update stored user data
      if (response.user) {
        authStorage.setUser(response.user);
      }
      
      return response.user;
    } catch (error) {
      console.error('Get current user error:', error);
      throw error;
    }
  }

  // Update user profile
  static async updateProfile(updates: Partial<User>): Promise<User> {
    try {
      const response = await authRequest<{ user: User }>('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(updates),
      }, true);

      // Update stored user data
      if (response.user) {
        authStorage.setUser(response.user);
      }

      return response.user;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  }

  // Verify email
  static async verifyEmail(token: string): Promise<AuthResponse> {
    try {
      if (!token || !token.trim()) {
        throw new AuthError('Verification token is required', 400, 'VALIDATION_ERROR');
      }

      const response = await authRequest<AuthResponse>('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token: token.trim() }),
      });

      // Update stored user data if verification successful
      if (response.success && response.user) {
        const currentUser = authStorage.getUser();
        if (currentUser && currentUser.id === response.user.id) {
          authStorage.setUser(response.user);
        }
      }

      return response;
    } catch (error) {
      console.error('Email verification error:', error);
      throw error;
    }
  }

  // Resend verification email
  static async resendVerification(): Promise<AuthResponse> {
    try {
      return await authRequest<AuthResponse>('/auth/resend-verification', {
        method: 'POST',
      }, true);
    } catch (error) {
      console.error('Resend verification error:', error);
      throw error;
    }
  }

  // Forgot password
  static async forgotPassword(email: string): Promise<AuthResponse> {
    try {
      const emailError = authValidation.validateEmail(email);
      if (emailError) {
        throw new AuthError(emailError, 400, 'VALIDATION_ERROR');
      }

      return await authRequest<AuthResponse>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
    } catch (error) {
      console.error('Forgot password error:', error);
      throw error;
    }
  }

  // Reset password
  static async resetPassword(data: PasswordResetData): Promise<AuthResponse> {
    try {
      if (!data.token || !data.token.trim()) {
        throw new AuthError('Reset token is required', 400, 'VALIDATION_ERROR');
      }

      const passwordError = authValidation.validatePassword(data.newPassword);
      if (passwordError) {
        throw new AuthError(passwordError, 400, 'VALIDATION_ERROR');
      }

      return await authRequest<AuthResponse>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token: data.token.trim(),
          newPassword: data.newPassword
        }),
      });
    } catch (error) {
      console.error('Reset password error:', error);
      throw error;
    }
  }

  // Change password
  static async changePassword(data: ChangePasswordData): Promise<AuthResponse> {
    try {
      const currentPasswordError = authValidation.validatePassword(data.currentPassword);
      if (currentPasswordError) {
        throw new AuthError(currentPasswordError, 400, 'VALIDATION_ERROR');
      }

      const newPasswordError = authValidation.validatePassword(data.newPassword);
      if (newPasswordError) {
        throw new AuthError(newPasswordError, 400, 'VALIDATION_ERROR');
      }

      if (data.currentPassword === data.newPassword) {
        throw new AuthError('New password must be different from current password', 400, 'VALIDATION_ERROR');
      }

      return await authRequest<AuthResponse>('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify(data),
      }, true);
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  }

  // Refresh auth token
  static async refreshToken(): Promise<string | null> {
    try {
      const refreshToken = authStorage.getRefreshToken();
      
      if (!refreshToken) {
        return null;
      }

      const response = await authRequest<{ token: string; refreshToken?: string }>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });

      // Update stored tokens
      authStorage.setToken(response.token);
      
      if (response.refreshToken) {
        authStorage.setRefreshToken(response.refreshToken);
      }

      return response.token;
    } catch (error) {
      console.error('Token refresh error:', error);
      // Clear auth data if refresh fails
      authStorage.clearAuthData();
      return null;
    }
  }

  // Check if user is authenticated
  static isAuthenticated(): boolean {
    return authStorage.isAuthenticated();
  }

  // Get stored user data
  static getStoredUser(): User | null {
    return authStorage.getUser();
  }

  // Get stored token
  static getStoredToken(): string | null {
    return authStorage.getToken();
  }

  // Health check for auth service
  static async healthCheck(): Promise<{ status: string; authenticated: boolean }> {
    try {
      const response = await authRequest<{ status: string }>('/auth/health');
      return {
        status: response.status,
        authenticated: authStorage.isAuthenticated()
      };
    } catch (error) {
      return {
        status: 'error',
        authenticated: authStorage.isAuthenticated()
      };
    }
  }
}

// Export utilities and main service
export default AuthService;

// Export for convenience
export const authService = AuthService;
