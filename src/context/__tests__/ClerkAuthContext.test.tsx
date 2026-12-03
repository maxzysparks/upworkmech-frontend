import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { ClerkAuthProvider, useClerkAuthContext } from '../ClerkAuthContext';

// Mock Clerk hooks
const mockUseAuth = {
  isSignedIn: false,
  isLoaded: false,
  getToken: jest.fn()
};

const mockUseUser = {
  user: null as any
};

jest.mock('@clerk/clerk-react', () => ({
  ClerkProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="clerk-provider">{children}</div>,
  useAuth: () => mockUseAuth,
  useUser: () => mockUseUser
}));

// Mock API requests
global.fetch = jest.fn();

// Test component that uses the auth context
const TestComponent = () => {
  const { user, isAuthenticated, isLoading } = useClerkAuthContext();
  
  return (
    <div data-testid="test-component">
      <div data-testid="auth-status">
        {isLoading ? 'Loading' : isAuthenticated ? 'Authenticated' : 'Not Authenticated'}
      </div>
      {user && <div data-testid="user-info">{user.email}</div>}
    </div>
  );
};

const renderWithProvider = (children: React.ReactNode) => {
  return render(
    <ClerkAuthProvider>
      {children}
    </ClerkAuthProvider>
  );
};

describe('ClerkAuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset mock states
    mockUseAuth.isSignedIn = false;
    mockUseAuth.isLoaded = false;
    mockUseAuth.getToken = jest.fn();
    mockUseUser.user = null;
    
    // Mock successful API response
    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        user: {
          id: 'user-123',
          email: 'test@example.com',
          role: 'CLIENT',
          emailVerified: true,
          firstName: 'Test',
          lastName: 'User'
        }
      })
    });
  });

  test('should render loading state initially', () => {
    mockUseAuth.isLoaded = false;
    
    renderWithProvider(<TestComponent />);
    
    expect(screen.getByTestId('auth-status')).toHaveTextContent('Loading');
  });

  test('should render not authenticated when user is not signed in', async () => {
    mockUseAuth.isLoaded = true;
    mockUseAuth.isSignedIn = false;
    
    renderWithProvider(<TestComponent />);
    
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('Not Authenticated');
    });
  });

  test('should authenticate user when signed in', async () => {
    mockUseAuth.isLoaded = true;
    mockUseAuth.isSignedIn = true;
    mockUseAuth.getToken = jest.fn().mockResolvedValue('mock-token');
    mockUseUser.user = { id: 'clerk-123', emailAddresses: [{ emailAddress: 'test@example.com' }] };
    
    renderWithProvider(<TestComponent />);
    
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('Authenticated');
      expect(screen.getByTestId('user-info')).toHaveTextContent('test@example.com');
    });
    
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/users/me'),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Authorization': 'Bearer mock-token'
        })
      })
    );
  });

  test('should handle API errors gracefully', async () => {
    mockUseAuth.isLoaded = true;
    mockUseAuth.isSignedIn = true;
    mockUseAuth.getToken = jest.fn().mockResolvedValue('mock-token');
    
    // Mock API error
    (fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.resolve({ message: 'Server error' })
    });
    
    renderWithProvider(<TestComponent />);
    
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('Not Authenticated');
    });
  });

  test('should handle token retrieval errors', async () => {
    mockUseAuth.isLoaded = true;
    mockUseAuth.isSignedIn = true;
    mockUseAuth.getToken = jest.fn().mockRejectedValue(new Error('Token error'));
    
    renderWithProvider(<TestComponent />);
    
    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent('Not Authenticated');
    });
  });

  test('should provide refresh user function', async () => {
    mockUseAuth.isLoaded = true;
    mockUseAuth.isSignedIn = true;
    mockUseAuth.getToken = jest.fn().mockResolvedValue('mock-token');
    
    const RefreshTestComponent = () => {
      const { refreshUser } = useClerkAuthContext();
      
      return (
        <button 
          data-testid="refresh-button" 
          onClick={() => refreshUser()}
        >
          Refresh
        </button>
      );
    };
    
    renderWithProvider(<RefreshTestComponent />);
    
    const refreshButton = screen.getByTestId('refresh-button');
    refreshButton.click();
    
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/users/me'),
        expect.any(Object)
      );
    });
  });

  test('should handle profile update', async () => {
    mockUseAuth.isLoaded = true;
    mockUseAuth.isSignedIn = true;
    mockUseAuth.getToken = jest.fn().mockResolvedValue('mock-token');
    
    const updateResponse = {
      user: {
        id: 'user-123',
        email: 'updated@example.com',
        firstName: 'Updated',
        lastName: 'User',
        role: 'CLIENT'
      }
    };
    
    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updateResponse)
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(updateResponse)
      });
    
    const UpdateTestComponent = () => {
      const { updateProfile } = useClerkAuthContext();
      
      return (
        <button 
          data-testid="update-button" 
          onClick={() => updateProfile({ firstName: 'Updated' })}
        >
          Update
        </button>
      );
    };
    
    renderWithProvider(<UpdateTestComponent />);
    
    const updateButton = screen.getByTestId('update-button');
    updateButton.click();
    
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/users/profile'),
        expect.objectContaining({
          method: 'PUT',
          body: JSON.stringify({ firstName: 'Updated' })
        })
      );
    });
  });

  test('should throw error when used outside provider', () => {
    // Suppress console errors for this test
    const originalError = console.error;
    console.error = jest.fn();
    
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useClerkAuthContext must be used within a ClerkAuthProvider');
    
    console.error = originalError;
  });

  test('should handle unauthenticated profile update', async () => {
    mockUseAuth.isLoaded = true;
    mockUseAuth.isSignedIn = false;
    
    const UpdateTestComponent = () => {
      const { updateProfile } = useClerkAuthContext();
      
      React.useEffect(() => {
        updateProfile({ firstName: 'Test' }).catch(error => {
          expect(error.message).toBe('User not authenticated');
        });
      }, [updateProfile]);
      
      return <div data-testid="update-test">Test</div>;
    };
    
    renderWithProvider(<UpdateTestComponent />);
    
    await waitFor(() => {
      expect(screen.getByTestId('update-test')).toBeInTheDocument();
    });
  });

  test('should handle refresh user when not authenticated', async () => {
    mockUseAuth.isLoaded = true;
    mockUseAuth.isSignedIn = false;
    
    const RefreshTestComponent = () => {
      const { refreshUser, user } = useClerkAuthContext();
      
      React.useEffect(() => {
        refreshUser();
      }, [refreshUser]);
      
      return (
        <div data-testid="refresh-test">
          {user ? 'User exists' : 'No user'}
        </div>
      );
    };
    
    renderWithProvider(<RefreshTestComponent />);
    
    await waitFor(() => {
      expect(screen.getByTestId('refresh-test')).toHaveTextContent('No user');
    });
  });
});
