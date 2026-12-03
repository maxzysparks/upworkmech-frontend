import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth as useClerkAuth, useUser } from '@clerk/clerk-react';

// Types matching your backend Supabase schema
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
  isAuthenticated: boolean;
  isLoading: boolean;
  clerkUser: any; // Clerk user object
  getToken: () => Promise<string | null>;
}

export interface AuthContextType extends AuthState {
  refreshUser: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  signOut: () => Promise<void>;
}

const ClerkAuthContext = createContext<AuthContextType | undefined>(undefined);

// API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Map backend user response (with nested profiles) to frontend User shape
const mapBackendUser = (backendUser: any): User => {
  const profile = backendUser.client_profiles?.[0] || backendUser.mechanic_profiles?.[0] || {};
  return {
    id: backendUser.id,
    email: backendUser.email,
    role: backendUser.role,
    emailVerified: backendUser.email_verified ?? false,
    firstName: profile.first_name,
    lastName: profile.last_name,
    phone: backendUser.phone,
    avatar: backendUser.avatar_url,
    createdAt: backendUser.created_at,
    updatedAt: backendUser.updated_at,
    specializations: profile.specializations
      ? (typeof profile.specializations === 'string' ? profile.specializations.split(',') : profile.specializations)
      : undefined,
    experience: profile.experience_years,
    hourlyRate: profile.hourly_rate,
    verificationStatus: profile.verification_status,
  };
};

// API utilities with Clerk token
const apiRequest = async (
  endpoint: string,
  options: RequestInit = {},
  getToken?: () => Promise<string | null>
): Promise<any> => {
  let token: string | null = null;
  
  if (getToken) {
    try {
      token = await getToken();
    } catch (error) {
      console.warn('Failed to get Clerk token:', error);
    }
  }

  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ 
        message: `HTTP error! status: ${response.status}` 
      }));
      throw new Error(errorData.message || errorData.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
};

export const ClerkAuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isSignedIn, isLoaded, getToken, signOut: clerkSignOut } = useClerkAuth();
  const { user: clerkUser } = useUser();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Sync user data with backend when Clerk user changes
  useEffect(() => {
    const syncUserWithBackend = async () => {
      if (!isLoaded) {
        return;
      }

      setIsLoading(true);

      try {
        if (isSignedIn && clerkUser) {
          // Get or create user in backend (middleware syncs on this authenticated call)
          const backendUser = await apiRequest('/users/profile', {}, getToken);
          setUser(mapBackendUser(backendUser));
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Failed to sync user with backend:', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    syncUserWithBackend();
  }, [isSignedIn, isLoaded, clerkUser, getToken]);

  const refreshUser = async (): Promise<void> => {
    if (!isSignedIn) {
      setUser(null);
      return;
    }

    try {
      const backendUser = await apiRequest('/users/profile', {}, getToken);
      setUser(mapBackendUser(backendUser));
    } catch (error) {
      console.error('Failed to refresh user:', error);
      throw error;
    }
  };

  const updateProfile = async (updates: Partial<User>): Promise<void> => {
    if (!isSignedIn) {
      throw new Error('User not authenticated');
    }

    try {
      const response = await apiRequest('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(updates),
      }, getToken);

      // PUT returns { message, user }
      setUser(mapBackendUser(response.user || response));
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      await clerkSignOut();
    } catch (error) {
      console.error('Clerk sign out failed:', error);
    }
    setUser(null);
  };

  const contextValue: AuthContextType = {
    user,
    isAuthenticated: !!isSignedIn && !!user,
    isLoading: !isLoaded || isLoading,
    clerkUser,
    getToken,
    refreshUser,
    updateProfile,
    signOut,
  };

  return (
    <ClerkAuthContext.Provider value={contextValue}>
      {children}
    </ClerkAuthContext.Provider>
  );
};

// Custom hook for using Clerk auth context
export const useClerkAuthContext = (): AuthContextType => {
  const context = useContext(ClerkAuthContext);
  if (context === undefined) {
    throw new Error('useClerkAuthContext must be used within a ClerkAuthProvider');
  }
  return context;
};

// Higher-order component for protecting routes
export const withClerkAuth = <P extends object>(
  Component: React.ComponentType<P>,
  requiredRoles?: UserRole[]
) => {
  return (props: P) => {
    const { isAuthenticated, user, isLoading } = useClerkAuthContext();

    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    if (!isAuthenticated || !user) {
      // Redirect to sign-in - Clerk will handle this
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Authentication Required
            </h2>
            <p className="text-gray-600">
              Please sign in to access this page.
            </p>
          </div>
        </div>
      );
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

export default ClerkAuthContext;
