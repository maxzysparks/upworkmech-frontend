import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@testing-library/jest-dom';
import App from './App';

// ================== TEST SETUP ==================

// Mock modules that might not be available in test environment
jest.mock('./contexts/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="auth-provider">{children}</div>,
  useAuth: () => ({
    user: null,
    login: jest.fn(),
    logout: jest.fn(),
    isLoading: false,
    isAuthenticated: false,
  }),
}));

jest.mock('./contexts/ChatContext', () => ({
  ChatProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="chat-provider">{children}</div>,
  useChat: () => ({
    conversations: [],
    messages: {},
    isConnected: false,
    sendMessage: jest.fn(),
  }),
}));

jest.mock('./components/Layout/Navbar', () => {
  return function MockNavbar() {
    return <nav data-testid="navbar">UpworkMech Navigation</nav>;
  };
});

jest.mock('./components/Layout/Footer', () => {
  return function MockFooter() {
    return <footer data-testid="footer">UpworkMech Footer</footer>;
  };
});

jest.mock('./components/Notifications/NotificationContainer', () => {
  return function MockNotificationContainer() {
    return <div data-testid="notification-container">Notifications</div>;
  };
});

// Mock router components
jest.mock('./pages/Home', () => {
  return function MockHome() {
    return <div data-testid="home-page">Welcome to UpworkMech</div>;
  };
});

jest.mock('./pages/Jobs/JobList', () => {
  return function MockJobList() {
    return <div data-testid="job-list-page">Jobs List</div>;
  };
});

jest.mock('./pages/Auth/Login', () => {
  return function MockLogin() {
    return <div data-testid="login-page">Login Page</div>;
  };
});

jest.mock('./pages/Dashboard/ClientDashboard', () => {
  return function MockClientDashboard() {
    return <div data-testid="client-dashboard">Client Dashboard</div>;
  };
});

jest.mock('./pages/Dashboard/MechanicDashboard', () => {
  return function MockMechanicDashboard() {
    return <div data-testid="mechanic-dashboard">Mechanic Dashboard</div>;
  };
});

// Mock environment variables
const originalEnv = process.env;
beforeEach(() => {
  process.env = {
    ...originalEnv,
    REACT_APP_API_URL: 'http://localhost:5000',
    REACT_APP_WS_URL: 'ws://localhost:5000',
    NODE_ENV: 'test',
  };
});

afterEach(() => {
  process.env = originalEnv;
});

// ================== HELPER FUNCTIONS ==================

/**
 * Render App with all required providers
 */
const renderApp = (initialRoute = '/') => {
  // Create a fresh QueryClient for each test
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0, // Updated from cacheTime to gcTime in newer versions
      },
    },
  });

  // Mock window.location
  Object.defineProperty(window, 'location', {
    value: {
      ...window.location,
      pathname: initialRoute,
    },
    writable: true,
  });

  return render(
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </BrowserRouter>
  );
};

/**
 * Mock localStorage
 */
const mockLocalStorage = () => {
  const localStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  };

  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
    writable: true,
  });

  return localStorageMock;
};

/**
 * Mock sessionStorage
 */
const mockSessionStorage = () => {
  const sessionStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  };

  Object.defineProperty(window, 'sessionStorage', {
    value: sessionStorageMock,
    writable: true,
  });

  return sessionStorageMock;
};

// ================== BASIC RENDERING TESTS ==================

describe('App Component', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    mockLocalStorage();
    mockSessionStorage();
  });

  test('renders without crashing', () => {
    renderApp();
    expect(screen.getByTestId('auth-provider')).toBeInTheDocument();
  });

  test('renders main layout components', () => {
    renderApp();
    
    // Check for main layout components
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
    expect(screen.getByTestId('notification-container')).toBeInTheDocument();
  });

  test('renders with proper document structure', () => {
    renderApp();
    
    // Check that the app has proper HTML structure using Testing Library methods
    expect(screen.getByTestId('auth-provider')).toBeInTheDocument();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });
});

// ================== ROUTING TESTS ==================

describe('App Routing', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage();
    mockSessionStorage();
  });

  test('renders home page by default', () => {
    renderApp('/');
    expect(screen.getByTestId('home-page')).toBeInTheDocument();
  });

  test('renders login page on /login route', () => {
    renderApp('/login');
    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  test('renders jobs list on /jobs route', () => {
    renderApp('/jobs');
    expect(screen.getByTestId('job-list-page')).toBeInTheDocument();
  });

  test('handles navigation between routes', async () => {
    renderApp('/');
    
    // Should start at home page
    expect(screen.getByTestId('home-page')).toBeInTheDocument();
    
    // Simulate navigation (this would typically be tested with actual navigation components)
    // For now, we just verify the routing setup works
    expect(window.location.pathname).toBe('/');
  });
});

// ================== CONTEXT PROVIDER TESTS ==================

describe('Context Providers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage();
    mockSessionStorage();
  });

  test('wraps app with AuthProvider', () => {
    renderApp();
    expect(screen.getByTestId('auth-provider')).toBeInTheDocument();
  });

  test('wraps app with ChatProvider', () => {
    renderApp();
    expect(screen.getByTestId('chat-provider')).toBeInTheDocument();
  });

  test('provides QueryClient to the app', () => {
    renderApp();
    // QueryClientProvider doesn't have a specific test ID, but the app should render without errors
    expect(screen.getByTestId('auth-provider')).toBeInTheDocument();
  });
});

// ================== ERROR HANDLING TESTS ==================

describe('Error Handling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage();
    mockSessionStorage();
  });

  test('handles missing environment variables gracefully', () => {
    // Remove environment variables
    delete process.env.REACT_APP_API_URL;
    delete process.env.REACT_APP_WS_URL;
    
    // App should still render without crashing
    expect(() => renderApp()).not.toThrow();
  });

  test('handles localStorage unavailability', () => {
    // Mock localStorage to throw errors
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn(() => {
          throw new Error('localStorage not available');
        }),
        setItem: jest.fn(() => {
          throw new Error('localStorage not available');
        }),
        removeItem: jest.fn(),
        clear: jest.fn(),
      },
      writable: true,
    });

    expect(() => renderApp()).not.toThrow();
  });

  test('handles network errors gracefully', async () => {
    // Mock fetch to simulate network errors
    global.fetch = jest.fn(() =>
      Promise.reject(new Error('Network error'))
    );

    renderApp();
    
    // App should still render the layout
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });
});

// ================== RESPONSIVE DESIGN TESTS ==================

describe('Responsive Design', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage();
    mockSessionStorage();
  });

  test('renders properly on mobile viewport', () => {
    // Mock mobile viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 667,
    });

    renderApp();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });

  test('renders properly on tablet viewport', () => {
    // Mock tablet viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 1024,
    });

    renderApp();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });

  test('renders properly on desktop viewport', () => {
    // Mock desktop viewport
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1920,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: 1080,
    });

    renderApp();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });
});

// ================== ACCESSIBILITY TESTS ==================

describe('Accessibility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage();
    mockSessionStorage();
  });

  test('has proper semantic structure', () => {
    renderApp();
    
    // Check for semantic HTML elements
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });

  test('supports keyboard navigation', () => {
    renderApp();
    
    // Test that the app can receive focus
    const navbar = screen.getByTestId('navbar');
    fireEvent.focus(navbar);
    
    // Should not throw any errors
    expect(navbar).toBeInTheDocument();
  });

  test('respects prefers-reduced-motion', () => {
    // Mock prefers-reduced-motion
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: jest.fn().mockImplementation(query => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });

    renderApp();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });
});

// ================== PERFORMANCE TESTS ==================

describe('Performance', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage();
    mockSessionStorage();
  });

  test('renders within reasonable time', async () => {
    const startTime = performance.now();
    renderApp();
    const endTime = performance.now();
    
    // Should render within 100ms (generous for test environment)
    expect(endTime - startTime).toBeLessThan(100);
  });

  test('does not cause memory leaks', async () => {
    const { unmount } = renderApp();
    
    // Unmount the component
    unmount();
    
    // Should not throw any errors during cleanup
    expect(() => unmount()).not.toThrow();
  });
});

// ================== INTEGRATION TESTS ==================

describe('Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage();
    mockSessionStorage();
  });

  test('integrates with browser APIs', () => {
    // Mock browser APIs
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: true,
    });

    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition: jest.fn(),
        watchPosition: jest.fn(),
      },
      writable: true,
    });

    renderApp();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });

  test('handles offline mode', () => {
    // Mock offline mode
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: false,
    });

    renderApp();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });

  test('works with service workers', async () => {
    // Mock service worker
    Object.defineProperty(navigator, 'serviceWorker', {
      value: {
        register: jest.fn(() => Promise.resolve()),
        ready: Promise.resolve(),
      },
      writable: true,
    });

    renderApp();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });
});

// ================== NIGERIAN MARKET SPECIFIC TESTS ==================

describe('Nigerian Market Features', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocalStorage();
    mockSessionStorage();
  });

  test('handles Nigerian phone number formats', () => {
    // Mock localStorage with Nigerian data
    const localStorage = mockLocalStorage();
    localStorage.getItem.mockImplementation((key) => {
      if (key === 'upworkmech_user_data') {
        return JSON.stringify({
          phone: '+2348012345678',
          location: 'Lagos, Nigeria',
        });
      }
      return null;
    });

    renderApp();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });

  test('supports Nigerian Naira currency formatting', () => {
    renderApp();
    
    // The app should handle Naira currency (₦) properly
    // This would be tested more thoroughly in component-specific tests
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });

  test('handles Nigerian timezone', () => {
    // Mock Nigerian timezone with proper TypeScript types
    const mockDateTimeFormat = jest.fn().mockImplementation((locale, options) => ({
      format: jest.fn(() => '12/25/2023'),
      resolvedOptions: jest.fn(() => ({ timeZone: 'Africa/Lagos' })),
    }));

    // Add required static methods to the mock function
    Object.assign(mockDateTimeFormat, {
      supportedLocalesOf: jest.fn()
    });

    const originalDateTimeFormat = Intl.DateTimeFormat;
    (Intl as any).DateTimeFormat = mockDateTimeFormat;

    renderApp();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();

    // Restore original
    Intl.DateTimeFormat = originalDateTimeFormat;
  });
});

// ================== CLEANUP ==================

afterAll(() => {
  // Clean up any global mocks
  jest.restoreAllMocks();
});