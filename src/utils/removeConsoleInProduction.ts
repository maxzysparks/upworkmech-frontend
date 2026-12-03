// Production console removal utility
// This utility removes console statements in production builds

export const removeConsoleInProduction = () => {
  if (process.env.NODE_ENV === 'production') {
    // Override console methods in production
    console.log = () => {};
    console.warn = () => {};
    console.info = () => {};
    console.debug = () => {};
    
    // Keep console.error for critical error reporting
    const originalError = console.error;
    console.error = (...args: any[]) => {
      // Only log critical errors in production
      if (args[0] && typeof args[0] === 'string' && 
          (args[0].includes('Critical') || args[0].includes('Fatal'))) {
        originalError(...args);
      }
    };
  }
};
