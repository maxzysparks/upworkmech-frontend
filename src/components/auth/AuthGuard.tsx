import React, { useEffect, useState, useCallback } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, AlertCircle, Lock } from 'lucide-react';

// Types
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'CLIENT' | 'MECHANIC' | 'ADMIN';
  isVerified: boolean;
  isActive: boolean;
  avatar?: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  allowedRoles?: ('CLIENT' | 'MECHANIC' | 'ADMIN')[];
  requireVerification?: boolean;
  redirectTo?: string;
  fallback?: React.ReactNode;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = React.createContext<AuthContextType | null>(null);

export const useAuth = (): AuthContextType => {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
    error: null,
  });

  const verifyToken = async (token: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/verify', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.ok;
    } catch {
      return false;
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');

    if (authState.token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authState.token}` },
      }).catch(console.error);
    }

    setAuthState({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
      error: null,
    });
  }, [authState.token]);

  const refreshToken = useCallback(async () => {
    try {
      if (!authState.token) return;

      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authState.token}` },
      });

      if (response.ok) {
        const { token, user } = await response.json();
        localStorage.setItem('auth_token', token);
        localStorage.setItem('user_data', JSON.stringify(user));

        setAuthState((prev) => ({ ...prev, token, user }));
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      logout();
    }
  }, [authState.token, logout]);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('auth_token');
      const userData = localStorage.getItem('user_data');

      if (token && userData) {
        const user = JSON.parse(userData);
        const valid = await verifyToken(token);

        if (valid) {
          setAuthState({
            user,
            token,
            isLoading: false,
            isAuthenticated: true,
            error: null,
          });
        } else {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user_data');
          setAuthState((prev) => ({ ...prev, isLoading: false }));
        }
      } else {
        setAuthState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    initializeAuth();
  }, []);

  useEffect(() => {
    if (authState.token && authState.isAuthenticated) {
      const interval = setInterval(() => refreshToken(), 15 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [authState.token, authState.isAuthenticated, refreshToken]);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setAuthState((prev) => ({ ...prev, isLoading: true, error: null }));
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Login failed');
      }

      const { token, user } = await res.json();
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user_data', JSON.stringify(user));

      setAuthState({
        user,
        token,
        isLoading: false,
        isAuthenticated: true,
        error: null,
      });
    } catch (err) {
      setAuthState((prev) => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Login failed',
      }));
      throw err;
    }
  };

  const updateUser = (userData: Partial<User>): void => {
    if (authState.user) {
      const updatedUser = { ...authState.user, ...userData };
      localStorage.setItem('user_data', JSON.stringify(updatedUser));
      setAuthState((prev) => ({ ...prev, user: updatedUser }));
    }
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout, refreshToken, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Spinner
const AuthLoadingSpinner: React.FC = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
      <p className="text-gray-600">Verifying authentication...</p>
    </div>
  </div>
);

// Access Denied UI
const AccessDenied: React.FC<{ reason: string; allowedRoles?: string[]; userRole?: string; onRetry?: () => void }> = ({
  reason,
  allowedRoles,
  userRole,
  onRetry,
}) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
    <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Lock className="w-8 h-8 text-red-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
      <p className="text-gray-600 mb-6">{reason}</p>
      {allowedRoles && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-700 mb-2">Required Role(s):</p>
          <div className="flex flex-wrap justify-center gap-2">
            {allowedRoles.map((role) => (
              <span key={role} className="px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">{role}</span>
            ))}
          </div>
          {userRole && <p className="text-sm text-gray-500 mt-2">Your role: {userRole}</p>}
        </div>
      )}
      <div className="space-y-3">
        {onRetry && (
          <button onClick={onRetry} className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Retry
          </button>
        )}
        <button onClick={() => window.history.back()} className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
          Go Back
        </button>
      </div>
    </div>
  </div>
);
//  MAIN FIXED AuthGuard Component
const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  requireAuth = true,
  allowedRoles,
  requireVerification = false,
  redirectTo = '/login',
  fallback,
}) => {
  const { user, isLoading, isAuthenticated, error } = useAuth();
  const location = useLocation();
  const [retryCount, setRetryCount] = useState(0);

  if (isLoading) {
    return fallback ? <>{fallback}</> : <AuthLoadingSpinner />;
  }

  if (error && retryCount < 3) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Authentication Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => setRetryCount(prev => prev + 1)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry ({retryCount + 1}/3)
          </button>
        </div>
      </div>
    );
  }

  if (requireAuth && !isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (!requireAuth && !isAuthenticated) {
    return <>{children}</>;
  }

  if (isAuthenticated && user) {
    if (!user.isActive) {
      return (
        <AccessDenied
          reason="Your account has been deactivated. Please contact support for assistance."
        />
      );
    }

    if (requireVerification && !user.isVerified) {
      return (
        <AccessDenied
          reason="Please verify your email address to access this page. Check your inbox for the verification link."
        />
      );
    }

    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      return (
        <AccessDenied
          reason="You don't have permission to access this page."
          allowedRoles={allowedRoles}
          userRole={user.role}
        />
      );
    }
  }

  return <>{children}</>;
};

export default AuthGuard;
