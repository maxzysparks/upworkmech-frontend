import { api, ApiError, tokenStorage } from '../api';

// Mock fetch
global.fetch = jest.fn();

describe('API Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Clear localStorage
    localStorage.clear();
  });

  describe('tokenStorage', () => {
    test('should store and retrieve tokens', () => {
      const testToken = 'test-token-123';
      tokenStorage.setToken(testToken);
      expect(tokenStorage.getToken()).toBe(testToken);
    });

    test('should clear tokens', () => {
      tokenStorage.setToken('test-token');
      tokenStorage.setRefreshToken('refresh-token');
      tokenStorage.clearTokens();
      
      expect(tokenStorage.getToken()).toBeNull();
      expect(tokenStorage.getRefreshToken()).toBeNull();
    });

    test('should handle localStorage errors gracefully', () => {
      // Mock localStorage to throw error
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = jest.fn(() => {
        throw new Error('Storage error');
      });

      expect(() => tokenStorage.setToken('test')).not.toThrow();
      
      // Restore
      Storage.prototype.setItem = originalSetItem;
    });
  });

  describe('ApiError', () => {
    test('should create ApiError with correct properties', () => {
      const error = new ApiError('Test error', 400, 'TEST_ERROR', { field: 'test' });
      
      expect(error.message).toBe('Test error');
      expect(error.status).toBe(400);
      expect(error.code).toBe('TEST_ERROR');
      expect(error.details).toEqual({ field: 'test' });
      expect(error.name).toBe('ApiError');
    });
  });

  describe('API Requests', () => {
    test('should handle successful API requests', async () => {
      const mockResponse = { success: true, data: { id: 1 } };
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const result = await api.request('/test');
      expect(result).toEqual(mockResponse);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/test'),
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          })
        })
      );
    });

    test('should handle API errors', async () => {
      const errorResponse = { message: 'Bad request', code: 'INVALID_REQUEST' };
      (fetch as jest.Mock).mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve(errorResponse),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      await expect(api.request('/test')).rejects.toThrow(ApiError);
      await expect(api.request('/test')).rejects.toThrow('Bad request');
    });

    test('should handle network errors', async () => {
      (fetch as jest.Mock).mockRejectedValue(new TypeError('Failed to fetch'));

      await expect(api.request('/test')).rejects.toThrow(ApiError);
      await expect(api.request('/test')).rejects.toThrow('Network error');
    });

    test('should handle timeout', async () => {
      (fetch as jest.Mock).mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 15000))
      );

      await expect(api.request('/test', {}, false, 100)).rejects.toThrow('Request timeout');
    });

    test('should include auth token when required', async () => {
      tokenStorage.setToken('test-token');
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      await api.authenticatedRequest('/test');

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer test-token'
          })
        })
      );
    });
  });

  describe('Health Check', () => {
    test('should perform health check', async () => {
      const healthResponse = { status: 'healthy', timestamp: '2025-01-07T12:00:00Z' };
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(healthResponse),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const result = await api.healthCheck();
      expect(result).toEqual(healthResponse);
    });
  });

  describe('Jobs API', () => {
    test('should get jobs with filters', async () => {
      const jobsResponse = {
        projects: [{ id: '1', title: 'Test Job' }],
        pagination: { currentPage: 1, totalPages: 1, total: 1 }
      };
      
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(jobsResponse),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const result = await api.jobs.getJobs({ search: 'test' });
      
      expect(result.data).toEqual(jobsResponse.projects);
      expect(result.pagination).toEqual(jobsResponse.pagination);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('search=test'),
        expect.any(Object)
      );
    });

    test('should handle empty jobs response', async () => {
      (fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
        headers: new Headers({ 'content-type': 'application/json' })
      });

      const result = await api.jobs.getJobs();
      
      expect(result.data).toEqual([]);
      expect(result.pagination).toEqual({
        currentPage: 1,
        totalPages: 1,
        total: 0,
        hasNext: false,
        hasPrevious: false
      });
    });
  });
});
