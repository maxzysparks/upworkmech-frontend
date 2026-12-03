// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Mock IntersectionObserver
global.IntersectionObserver = class MockIntersectionObserver implements IntersectionObserver {
  root: Element | Document | null = null;
  rootMargin: string = '0px';
  thresholds: ReadonlyArray<number> = [];

  constructor(
    private callback: IntersectionObserverCallback,
    private options?: IntersectionObserverInit
  ) {
    this.root = options?.root || null;
    this.rootMargin = options?.rootMargin || '0px';
    this.thresholds = options?.threshold ? [].concat(options.threshold as any) : [0];
  }

  disconnect(): void {}
  observe(): void {}
  unobserve(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
} as any;

// Mock ResizeObserver
global.ResizeObserver = class MockResizeObserver implements ResizeObserver {
  constructor(private callback: ResizeObserverCallback) {}
  
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
} as any;

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock window.scrollTo
Object.defineProperty(window, 'scrollTo', {
  writable: true,
  value: jest.fn(),
});

// Mock window.location
Object.defineProperty(window, 'location', {
  writable: true,
  value: {
    href: 'http://localhost:3000',
    origin: 'http://localhost:3000',
    pathname: '/',
    search: '',
    hash: '',
    assign: jest.fn(),
    replace: jest.fn(),
    reload: jest.fn(),
  },
});

// Mock navigator.geolocation for location-based features
Object.defineProperty(navigator, 'geolocation', {
  writable: true,
  value: {
    getCurrentPosition: jest.fn((success) =>
      success({
        coords: {
          latitude: 6.5244, // Lagos, Nigeria coordinates
          longitude: 3.3792,
          accuracy: 100,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      })
    ),
    watchPosition: jest.fn(),
    clearWatch: jest.fn(),
  },
});

// Mock navigator.connection for network-related tests
Object.defineProperty(navigator, 'connection', {
  writable: true,
  value: {
    effectiveType: '4g',
    downlink: 10,
    rtt: 100,
    saveData: false,
  },
});

// Mock localStorage for browser storage tests
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
    length: 0,
    key: (index: number) => Object.keys(store)[index] || null,
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock sessionStorage
Object.defineProperty(window, 'sessionStorage', {
  value: localStorageMock,
});

// Mock fetch for API testing
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    status: 200,
    statusText: 'OK',
    json: () => Promise.resolve({}),
    text: () => Promise.resolve(''),
    blob: () => Promise.resolve(new Blob()),
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(0)),
    clone: jest.fn(),
    headers: new Headers(),
    redirected: false,
    type: 'basic',
    url: '',
    body: null,
    bodyUsed: false,
  })
) as jest.Mock;

// Mock console methods to reduce noise in tests
const originalError = console.error;
const originalWarn = console.warn;

beforeAll(() => {
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is deprecated')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };

  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('componentWillMount') ||
        args[0].includes('componentWillReceiveProps'))
    ) {
      return;
    }
    originalWarn.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
  console.warn = originalWarn;
});

// Clean up after each test
afterEach(() => {
  // Clear all mocks
  jest.clearAllMocks();
  
  // Clear localStorage
  localStorageMock.clear();
  
  // Reset fetch mock
  (fetch as jest.Mock).mockClear();
});

// Mock Web Vitals for performance testing
jest.mock('web-vitals', () => ({
  getCLS: jest.fn((callback) => {
    callback({
      name: 'CLS',
      value: 0.1,
      delta: 0.1,
      id: 'test-cls',
      entries: [],
    });
  }),
  getFID: jest.fn((callback) => {
    callback({
      name: 'FID',
      value: 100,
      delta: 100,
      id: 'test-fid',
      entries: [],
    });
  }),
  getFCP: jest.fn((callback) => {
    callback({
      name: 'FCP',
      value: 1500,
      delta: 1500,
      id: 'test-fcp',
      entries: [],
    });
  }),
  getLCP: jest.fn((callback) => {
    callback({
      name: 'LCP',
      value: 2000,
      delta: 2000,
      id: 'test-lcp',
      entries: [],
    });
  }),
  getTTFB: jest.fn((callback) => {
    callback({
      name: 'TTFB',
      value: 500,
      delta: 500,
      id: 'test-ttfb',
      entries: [],
    });
  }),
}));

// Mock environment variables for testing
process.env.REACT_APP_API_BASE_URL = 'http://localhost:3001/api';
process.env.REACT_APP_ANALYTICS_ENDPOINT = 'http://localhost:3001/analytics';
// Note: NODE_ENV is read-only in some environments, so we don't override it here

// Global test utilities
global.testUtils = {
  // Helper to wait for async operations
  waitFor: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // Helper to create mock Nigerian phone numbers
  generateNigerianPhone: () => '+234' + Math.floor(Math.random() * 9000000000 + 1000000000),
  
  // Helper to create mock Nigerian addresses
  generateNigerianAddress: () => ({
    street: `${Math.floor(Math.random() * 100)} Somestreet Road`,
    city: ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt'][Math.floor(Math.random() * 5)],
    state: ['Lagos', 'FCT', 'Kano', 'Oyo', 'Rivers'][Math.floor(Math.random() * 5)],
    country: 'Nigeria',
  }),
  
  // Helper to format Nigerian currency for testing
  formatNaira: (amount: number) => `₦${amount.toLocaleString('en-NG')}`,
};

// Add Nigerian timezone support for date testing
const originalDate = Date;
global.Date = class MockDate extends originalDate {
  constructor(...args: ConstructorParameters<DateConstructor>) {
    if ((args.length as number) === 0) {
      super();
      // Mock current time to be in Lagos timezone for consistent testing
      return new originalDate('2025-06-27T12:00:00.000Z') as any;
    }
    super(...(args as [string | number | Date]));
  }
  
  static now(): number {
    return new originalDate('2025-06-27T12:00:00.000Z').getTime();
  }
} as DateConstructor;

// Type declarations for global test utilities
declare global {
  namespace NodeJS {
    interface Global {
      testUtils: {
        waitFor: (ms: number) => Promise<void>;
        generateNigerianPhone: () => string;
        generateNigerianAddress: () => {
          street: string;
          city: string;
          state: string;
          country: string;
        };
        formatNaira: (amount: number) => string;
      };
    }
  }
  
  var testUtils: {
    waitFor: (ms: number) => Promise<void>;
    generateNigerianPhone: () => string;
    generateNigerianAddress: () => {
      street: string;
      city: string;
      state: string;
      country: string;
    };
    formatNaira: (amount: number) => string;
  };
}

// Setup complete
console.log('🚗 UpworkMech Test Environment Setup Complete');
console.log('📍 Location: Nigeria (Lagos timezone)');
console.log('🧪 All mocks and utilities loaded');