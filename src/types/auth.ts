// ================== USER TYPES ==================

/**
 * User roles in the UpworkMech platform
 */
export type UserRole = 'CLIENT' | 'MECHANIC' | 'ADMIN';

/**
 * User verification status for mechanics
 */
export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/**
 * Base user interface representing all user types
 */
export interface User {
  id: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
  location?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  createdAt: string;
  updatedAt: string;
  
  // Mechanic-specific fields
  specializations?: string[];
  experience?: number;
  hourlyRate?: number;
  verificationStatus?: VerificationStatus;
  certifications?: string[];
  bio?: string;
  availableHours?: {
    start: string;
    end: string;
  };
  
  // Client-specific fields
  company?: string;
  companySize?: 'INDIVIDUAL' | 'SMALL' | 'MEDIUM' | 'LARGE';
  
  // Common metadata
  isActive?: boolean;
  lastLoginAt?: string;
  profileCompleted?: boolean;
  rating?: number;
  totalJobs?: number;
  totalEarnings?: number;
}

/**
 * Mechanic-specific user interface
 */
export interface MechanicUser extends User {
  role: 'MECHANIC';
  specializations: string[];
  experience: number;
  hourlyRate: number;
  verificationStatus: VerificationStatus;
  certifications?: string[];
  bio?: string;
  availableHours?: {
    start: string;
    end: string;
  };
  totalJobsCompleted?: number;
  averageRating?: number;
  responseTime?: number; // in minutes
}

/**
 * Client-specific user interface
 */
export interface ClientUser extends User {
  role: 'CLIENT';
  company?: string;
  companySize?: 'INDIVIDUAL' | 'SMALL' | 'MEDIUM' | 'LARGE';
  totalJobsPosted?: number;
  totalSpent?: number;
}

/**
 * Admin-specific user interface
 */
export interface AdminUser extends User {
  role: 'ADMIN';
  permissions?: string[];
  accessLevel?: 'READ' | 'WRITE' | 'FULL';
}

// ================== AUTHENTICATION TYPES ==================

/**
 * Login credentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * Registration credentials for new users
 */
export interface RegisterCredentials {
  email: string;
  password: string;
  confirmPassword?: string;
  firstName: string;
  lastName: string;
  role: UserRole;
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
  bio?: string;
  
  // Client-specific registration fields
  company?: string;
  companySize?: 'INDIVIDUAL' | 'SMALL' | 'MEDIUM' | 'LARGE';
  
  // Terms and conditions
  acceptTerms?: boolean;
  acceptPrivacy?: boolean;
  acceptMarketing?: boolean;
}

/**
 * Password management types
 */
export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword?: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token: string;
  newPassword: string;
  confirmPassword?: string;
}

/**
 * Email verification types
 */
export interface EmailVerificationData {
  token: string;
}

export interface ResendVerificationData {
  email?: string;
}

// ================== AUTH STATE TYPES ==================

/**
 * Authentication state for the application
 */
export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken?: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  emailVerificationSent: boolean;
  error: string | null;
  lastActivity?: string;
}

/**
 * Authentication context type
 */
export interface AuthContextType extends AuthState {
  // Authentication actions
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  
  // User management
  refreshUser: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  
  // Email verification
  verifyEmail: (token: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  
  // Password management
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  
  // Token management (renamed to avoid conflict)
  refreshAuthToken?: () => Promise<boolean>;
  
  // Utility functions
  clearError: () => void;
  checkAuthStatus?: () => Promise<void>;
}

// ================== API RESPONSE TYPES ==================

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
  meta?: {
    timestamp: string;
    requestId?: string;
    version?: string;
  };
}

/**
 * Authentication API response
 */
export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
  refreshToken?: string;
  expiresIn?: number;
  tokenType?: string;
}

/**
 * User profile update response
 */
export interface ProfileUpdateResponse {
  success: boolean;
  message: string;
  user: User;
  changes?: string[];
}

/**
 * Email verification response
 */
export interface EmailVerificationResponse {
  success: boolean;
  message: string;
  user?: User;
  verified?: boolean;
}

// ================== VALIDATION TYPES ==================

/**
 * Validation error type
 */
export interface ValidationError {
  field: string;
  message: string;
  code?: string;
}

/**
 * Form validation result
 */
export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  warnings?: Record<string, string>;
}

/**
 * Field validation rules
 */
export interface ValidationRules {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => string | null;
}

// ================== PERMISSION TYPES ==================

/**
 * User permissions
 */
export type Permission = 
  | 'jobs:read'
  | 'jobs:write'
  | 'jobs:delete'
  | 'bids:read'
  | 'bids:write'
  | 'bids:delete'
  | 'messages:read'
  | 'messages:write'
  | 'reviews:read'
  | 'reviews:write'
  | 'users:read'
  | 'users:write'
  | 'users:delete'
  | 'admin:read'
  | 'admin:write'
  | 'reports:read'
  | 'reports:write';

/**
 * Role-based permissions
 */
export interface RolePermissions {
  role: UserRole;
  permissions: Permission[];
  canAccess: (permission: Permission) => boolean;
}

// ================== SESSION TYPES ==================

/**
 * User session information
 */
export interface UserSession {
  id: string;
  userId: string;
  token: string;
  refreshToken?: string;
  device?: string;
  browser?: string;
  ipAddress?: string;
  location?: string;
  isActive: boolean;
  lastActivity: string;
  expiresAt: string;
  createdAt: string;
}

/**
 * Session management
 */
export interface SessionManagement {
  activeSessions: UserSession[];
  currentSession: UserSession;
  revokeSession: (sessionId: string) => Promise<void>;
  revokeAllSessions: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

// ================== SECURITY TYPES ==================

/**
 * Security settings
 */
export interface SecuritySettings {
  twoFactorEnabled: boolean;
  loginNotifications: boolean;
  passwordLastChanged: string;
  securityQuestions?: Array<{
    question: string;
    answer: string;
  }>;
  trustedDevices?: Array<{
    id: string;
    name: string;
    lastUsed: string;
  }>;
}

/**
 * Login attempt tracking
 */
export interface LoginAttempt {
  id: string;
  email: string;
  success: boolean;
  ipAddress: string;
  userAgent: string;
  location?: string;
  timestamp: string;
  failureReason?: string;
}

// ================== SOCIAL AUTH TYPES ==================

/**
 * Social authentication providers
 */
export type SocialProvider = 'google' | 'facebook' | 'twitter' | 'linkedin';

/**
 * Social authentication data
 */
export interface SocialAuthData {
  provider: SocialProvider;
  providerId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  accessToken: string;
  refreshToken?: string;
}

// ================== ONBOARDING TYPES ==================

/**
 * User onboarding steps
 */
export type OnboardingStep = 
  | 'welcome'
  | 'profile-setup'
  | 'verification'
  | 'preferences'
  | 'complete';

/**
 * Onboarding state
 */
export interface OnboardingState {
  currentStep: OnboardingStep;
  completedSteps: OnboardingStep[];
  isComplete: boolean;
  progress: number; // 0-100
}

/**
 * Profile completion status
 */
export interface ProfileCompletion {
  overall: number; // 0-100
  sections: {
    basicInfo: number;
    contactInfo: number;
    professionalInfo: number;
    verification: number;
    preferences: number;
  };
  missingFields: string[];
  recommendations: string[];
}

// ================== NOTIFICATION TYPES ==================

/**
 * Notification preferences
 */
export interface NotificationPreferences {
  email: {
    newJobs: boolean;
    bidUpdates: boolean;
    messages: boolean;
    reviews: boolean;
    marketing: boolean;
  };
  push: {
    newJobs: boolean;
    bidUpdates: boolean;
    messages: boolean;
    reviews: boolean;
  };
  sms: {
    critical: boolean;
    reminders: boolean;
  };
}

// ================== EXPORT TYPES ==================

/**
 * All auth-related types
 */
export type AuthTypes = {
  User: User;
  MechanicUser: MechanicUser;
  ClientUser: ClientUser;
  AdminUser: AdminUser;
  LoginCredentials: LoginCredentials;
  RegisterCredentials: RegisterCredentials;
  AuthState: AuthState;
  AuthContextType: AuthContextType;
  AuthResponse: AuthResponse;
  ValidationResult: ValidationResult;
  UserSession: UserSession;
  SecuritySettings: SecuritySettings;
  OnboardingState: OnboardingState;
  NotificationPreferences: NotificationPreferences;
};

// ================== UTILITY TYPES ==================

/**
 * Type guards for user roles
 */
export const isClient = (user: User | null): user is ClientUser => {
  return user?.role === 'CLIENT';
};

export const isMechanic = (user: User | null): user is MechanicUser => {
  return user?.role === 'MECHANIC';
};

export const isAdmin = (user: User | null): user is AdminUser => {
  return user?.role === 'ADMIN';
};

/**
 * Type guard for authenticated state
 */
export const isAuthenticated = (authState: AuthState): authState is AuthState & { user: User; token: string } => {
  return authState.isAuthenticated && !!authState.user && !!authState.token;
};

/**
 * Extract user display name
 */
export const getUserDisplayName = (user: User | null): string => {
  if (!user) return 'Unknown User';
  
  if (user.firstName && user.lastName) {
    return `${user.firstName} ${user.lastName}`;
  }
  
  if (user.firstName) return user.firstName;
  if (user.lastName) return user.lastName;
  
  return user.email.split('@')[0];
};

/**
 * Get user role display name
 */
export const getRoleDisplayName = (role: UserRole): string => {
  switch (role) {
    case 'CLIENT':
      return 'Client';
    case 'MECHANIC':
      return 'Mechanic';
    case 'ADMIN':
      return 'Administrator';
    default:
      return 'User';
  }
};

/**
 * Check if user profile is complete
 */
export const isProfileComplete = (user: User): boolean => {
  const requiredFields = ['firstName', 'lastName', 'phone'];
  const hasRequiredFields = requiredFields.every(field => user[field as keyof User]);
  
  if (isMechanic(user)) {
    return hasRequiredFields && 
           !!user.specializations?.length && 
           typeof user.experience === 'number' &&
           typeof user.hourlyRate === 'number';
  }
  
  return hasRequiredFields;
};

// Default export
export default AuthTypes;