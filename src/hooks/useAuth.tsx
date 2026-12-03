import React, { useState, useEffect, useCallback, useContext, ReactNode, useRef } from 'react';
import AuthContext, { AuthContextType, User as AuthUser, RegisterCredentials } from '../context/AuthContext';

// Use the User type from AuthContext to maintain consistency
export type { AuthUser as User };

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: AuthUser;
  token?: string;
}

// Enhanced local state that adds error handling to your existing auth
interface EnhancedAuthState {
  error: string | null;
  isRefreshing: boolean;
}

// Create enhanced context that extends your existing AuthContextType
interface EnhancedAuthContextType extends AuthContextType {
  error: string | null;
  clearError: () => void;
  refreshToken: () => Promise<boolean>;
  checkAuthStatus: () => Promise<void>;
  isRefreshing: boolean;
}

const EnhancedAuthContext = React.createContext<EnhancedAuthContextType | undefined>(undefined);

// API configuration (should match your AuthContext)
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Token management utilities (matching your AuthContext)
const TOKEN_KEY = 'upwork_mech_token';
const USER_KEY = 'upwork_mech_user';

const getStoredToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

const getStoredUser = (): AuthUser | null => {
  try {
    const storedUser = localStorage.getItem(USER_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
};

const setStoredAuth = (token: string, user: AuthUser): void => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Failed to store auth data:', error);
  }
};

// Enhanced API utilities that match your AuthContext style
const apiRequest = async (endpoint: string, options: RequestInit = {}): Promise<any> => {
  const token = getStoredToken();
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Network error' }));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// Enhanced AuthProvider that wraps and extends your existing AuthContext
export const EnhancedAuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [enhancedState, setEnhancedState] = useState<EnhancedAuthState>({
    error: null,
    isRefreshing: false,
  });

  const enhancedStateRef = useRef(enhancedState);
  const isMountedRef = useRef(true);
  
  enhancedStateRef.current = enhancedState;

  // Get the original auth context
  const originalAuth = useContext(AuthContext);
  
  if (!originalAuth) {
    throw new Error('EnhancedAuthProvider must be used within AuthProvider');
  }

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const safeSetEnhancedState = useCallback((updater: React.SetStateAction<EnhancedAuthState>) => {
    if (isMountedRef.current) {
      setEnhancedState(updater);
    }
  }, []);

  // Clear error function
  const clearError = useCallback(() => {
    safeSetEnhancedState(prev => ({ ...prev, error: null }));
  }, [safeSetEnhancedState]);

  // Enhanced token refresh functionality
  const refreshToken = useCallback(async (): Promise<boolean> => {
    try {
      safeSetEnhancedState(prev => ({ ...prev, isRefreshing: true }));
      
      const storedToken = getStoredToken();
      const storedUser = getStoredUser();
      
      if (!storedToken || !storedUser) {
        return false;
      }

      // Try to refresh token - this endpoint might not exist in your backend yet
      try {
        const response = await apiRequest('/auth/refresh', {
          method: 'POST',
        });

        if (response.token) {
          setStoredAuth(response.token, storedUser);
          safeSetEnhancedState(prev => ({ ...prev, error: null, isRefreshing: false }));
          return true;
        }
      } catch (error) {
        // If refresh endpoint doesn't exist, try to validate current token
        try {
          await apiRequest('/auth/me');
          safeSetEnhancedState(prev => ({ ...prev, error: null, isRefreshing: false }));
          return true;
        } catch (validationError) {
          const errorMessage = validationError instanceof Error ? validationError.message : 'Token refresh failed';
          safeSetEnhancedState(prev => ({ ...prev, error: errorMessage, isRefreshing: false }));
          return false;
        }
      }
      
      safeSetEnhancedState(prev => ({ ...prev, isRefreshing: false }));
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Token refresh failed';
      safeSetEnhancedState(prev => ({ ...prev, error: errorMessage, isRefreshing: false }));
      return false;
    }
  }, [safeSetEnhancedState]);

  // Check authentication status
  const checkAuthStatus = useCallback(async (): Promise<void> => {
    const storedToken = getStoredToken();
    if (!storedToken) return;

    try {
      await originalAuth.refreshUser(); // Use the existing refreshUser method
      safeSetEnhancedState(prev => ({ ...prev, error: null }));
    } catch (error) {
      console.error('Auth status check failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Auth check failed';
      safeSetEnhancedState(prev => ({ ...prev, error: errorMessage }));
    }
  }, [originalAuth, safeSetEnhancedState]);

  // Wrap original methods with error handling
  const enhancedLogin = useCallback(async (credentials: LoginCredentials): Promise<void> => {
    try {
      safeSetEnhancedState(prev => ({ ...prev, error: null }));
      await originalAuth.login(credentials);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      safeSetEnhancedState(prev => ({ ...prev, error: errorMessage }));
      throw error;
    }
  }, [originalAuth, safeSetEnhancedState]);

  const enhancedRegister = useCallback(async (credentials: RegisterCredentials): Promise<void> => {
    try {
      safeSetEnhancedState(prev => ({ ...prev, error: null }));
      await originalAuth.register(credentials);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      safeSetEnhancedState(prev => ({ ...prev, error: errorMessage }));
      throw error;
    }
  }, [originalAuth, safeSetEnhancedState]);

  const enhancedUpdateProfile = useCallback(async (updates: Partial<AuthUser>): Promise<void> => {
    try {
      safeSetEnhancedState(prev => ({ ...prev, error: null }));
      await originalAuth.updateProfile(updates);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Profile update failed';
      safeSetEnhancedState(prev => ({ ...prev, error: errorMessage }));
      throw error;
    }
  }, [originalAuth, safeSetEnhancedState]);

  const enhancedVerifyEmail = useCallback(async (token: string): Promise<void> => {
    try {
      safeSetEnhancedState(prev => ({ ...prev, error: null }));
      await originalAuth.verifyEmail(token);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Email verification failed';
      safeSetEnhancedState(prev => ({ ...prev, error: errorMessage }));
      throw error;
    }
  }, [originalAuth, safeSetEnhancedState]);

  const enhancedResendVerification = useCallback(async (): Promise<void> => {
    try {
      safeSetEnhancedState(prev => ({ ...prev, error: null }));
      await originalAuth.resendVerification();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to resend verification';
      safeSetEnhancedState(prev => ({ ...prev, error: errorMessage }));
      throw error;
    }
  }, [originalAuth, safeSetEnhancedState]);

  // Auto-refresh token periodically
  useEffect(() => {
    if (!originalAuth.isAuthenticated || !originalAuth.token) return;

    const refreshInterval = setInterval(() => {
      if (originalAuth.isAuthenticated && originalAuth.token) {
        refreshToken();
      }
    }, 15 * 60 * 1000); // Refresh every 15 minutes

    return () => clearInterval(refreshInterval);
  }, [originalAuth.isAuthenticated, originalAuth.token, refreshToken]);

  // Create enhanced context value
  const enhancedContextValue: EnhancedAuthContextType = {
    // Original auth state and methods
    ...originalAuth,
    // Enhanced methods with error handling
    login: enhancedLogin,
    register: enhancedRegister,
    updateProfile: enhancedUpdateProfile,
    verifyEmail: enhancedVerifyEmail,
    resendVerification: enhancedResendVerification,
    // Additional enhanced features
    error: enhancedState.error,
    clearError,
    refreshToken,
    checkAuthStatus,
    isRefreshing: enhancedState.isRefreshing,
  };

  return (
    <EnhancedAuthContext.Provider value={enhancedContextValue}>
      {children}
    </EnhancedAuthContext.Provider>
  );
};

// Standard useAuth hook (matches your original exactly)
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Enhanced auth hook with additional features
export const useEnhancedAuth = (): EnhancedAuthContextType => {
  const context = useContext(EnhancedAuthContext);
  if (!context) {
    throw new Error('useEnhancedAuth must be used within EnhancedAuthProvider');
  }
  return context;
};

// Utility hooks that work with your existing User interface
export const useUser = () => {
  const { user } = useAuth();
  return user;
};

export const useIsAuthenticated = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated;
};

export const useIsLoading = () => {
  const { isLoading } = useAuth();
  return isLoading;
};

export const useUserRole = () => {
  const { user } = useAuth();
  return user?.role;
};

export const useIsMechanic = () => {
  const { user } = useAuth();
  return user?.role === 'MECHANIC';
};

export const useIsClient = () => {
  const { user } = useAuth();
  return user?.role === 'CLIENT';
};

export const useIsAdmin = () => {
  const { user } = useAuth();
  return user?.role === 'ADMIN';
};

// Enhanced error handling hook
export const useAuthError = () => {
  const { error, clearError } = useEnhancedAuth();
  return { error, clearError };
};

// Authentication status hooks based on your User interface
export const useIsEmailVerified = () => {
  const { user } = useAuth();
  return user?.emailVerified || false;
};

export const useIsVerifiedMechanic = () => {
  const { user } = useAuth();
  return user?.role === 'MECHANIC' && user?.verificationStatus === 'APPROVED';
};

// Mechanic-specific profile hook (using your existing User interface)
export const useMechanicProfile = () => {
  const { user } = useAuth();
  if (user?.role !== 'MECHANIC') return null;
  
  return {
    specializations: user.specializations || [],
    experience: user.experience || 0,
    hourlyRate: user.hourlyRate || 0,
    verificationStatus: user.verificationStatus || 'PENDING',
  };
};

// Client-specific profile hook
export const useClientProfile = () => {
  const { user } = useAuth();
  if (user?.role !== 'CLIENT') return null;
  
  return {
    company: user.company || null,
  };
};

// Session management hooks
export const useSessionActions = () => {
  const { refreshToken, checkAuthStatus } = useEnhancedAuth();
  const { logout } = useAuth();
  
  return {
    refreshSession: refreshToken,
    checkSession: checkAuthStatus,
    endSession: logout,
  };
};

// Authentication actions hook
export const useAuthActions = () => {
  const { login, register, logout, updateProfile, verifyEmail, resendVerification, forgotPassword, resetPassword, changePassword } = useAuth();
  
  return {
    login,
    register,
    logout,
    updateProfile,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword,
    changePassword,
  };
};

// Hook that provides everything (optional - use if you want all features in one)
export const useCompleteAuth = () => {
  return useEnhancedAuth();
};

export default useAuth;