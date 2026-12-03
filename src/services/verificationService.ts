import { 
  DocumentVerification, 
  BackgroundCheck, 
  BankAccountVerification, 
  PhoneVerification, 
  Badge, 
  UserBadge, 
  TrustScore, 
  VerificationProcess,
  VerificationSummary,
  VerificationApiResponse,
  DocumentUploadResponse,
  DocumentType,
  BackgroundCheckType
} from '../types/verification';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

/**
 * Custom error class for verification service errors
 */
export class VerificationServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public errorCode: string = 'VERIFICATION_ERROR',
    public details?: any
  ) {
    super(message);
    this.name = 'VerificationServiceError';
  }
}

/**
 * Get authentication token from storage
 */
function getAuthToken(): string | null {
  return localStorage.getItem('auth_token');
}

/**
 * Create timeout promise for request timeout
 */
function createTimeoutPromise(timeout: number): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Request timeout')), timeout);
  });
}

/**
 * Mock verification API handler for development
 */
async function handleMockVerificationAPI<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
  
  const method = options.method?.toUpperCase() || 'GET';
  const body = options.body ? JSON.parse(options.body as string) : null;
  
  console.log(`🔐 Mock Verification API: ${method} ${endpoint}`, body);
  
  // Parse query parameters from endpoint
  const [path, queryString] = endpoint.split('?');
  const params = new URLSearchParams(queryString);
  
  // Route to appropriate mock handler
  switch (true) {
    // Document Verification
    case path === '/verification/documents':
      return handleDocumentVerificationMock(method, body, params) as T;
    case path.startsWith('/verification/documents/'):
      const docId = path.split('/')[3];
      return handleDocumentDetailMock(method, docId, body) as T;
    
    // Background Checks
    case path === '/verification/background-checks':
      return handleBackgroundCheckMock(method, body, params) as T;
    case path.startsWith('/verification/background-checks/'):
      const checkId = path.split('/')[3];
      return handleBackgroundCheckDetailMock(method, checkId, body) as T;
    
    // Bank Verification
    case path === '/verification/bank-account':
      return handleBankVerificationMock(method, body) as T;
    case path === '/verification/bank-account/verify':
      return handleBankVerifyMock(body) as T;
    
    // Phone Verification
    case path === '/verification/phone':
      return handlePhoneVerificationMock(method, body) as T;
    case path === '/verification/phone/verify':
      return handlePhoneVerifyMock(body) as T;
    
    // Badges
    case path === '/verification/badges':
      return handleBadgesMock(method, body, params) as T;
    case path === '/verification/user-badges':
      return handleUserBadgesMock(method, body, params) as T;
    
    // Trust Score
    case path === '/verification/trust-score':
      return handleTrustScoreMock(params) as T;
    case path === '/verification/trust-score/recalculate':
      return handleTrustScoreRecalculateMock() as T;
    
    // Verification Process
    case path === '/verification/process':
      return handleVerificationProcessMock(method, body) as T;
    case path === '/verification/summary':
      return handleVerificationSummaryMock() as T;
    
    default:
      console.warn(`🔐 Mock Verification API: Unhandled endpoint ${endpoint}`);
      return { success: false, data: [], message: 'Mock endpoint not implemented' } as T;
  }
}

/**
 * Main verification request function
 */
async function verificationRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  requiresAuth: boolean = true,
  timeout: number = 15000
): Promise<T> {
  const token = requiresAuth ? getAuthToken() : null;
  
  // Force mock mode for development - you can disable this when backend is ready
  const FORCE_MOCK_MODE = true;
  
  if (FORCE_MOCK_MODE) {
    console.log("🔐 Using mock verification API for endpoint:", endpoint);
    return handleMockVerificationAPI(endpoint, options);
  }
  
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
    const fetchPromise = fetch(url, config);
    const timeoutPromise = createTimeoutPromise(timeout);
    
    const response = await Promise.race([fetchPromise, timeoutPromise]);

    if (!response.ok) {
      // Fallback to mock if backend is not available
      if (response.status === 0 || response.status >= 500) {
        console.log("🔄 Backend unavailable, falling back to mock verification API");
        return handleMockVerificationAPI(endpoint, options);
      }
      
      let errorMessage = `HTTP error! status: ${response.status}`;
      let errorDetails;

      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
        errorDetails = errorData.details;
      } catch {
        // JSON parsing failed, use default message
      }

      throw new VerificationServiceError(
        errorMessage,
        response.status,
        response.status === 401 ? 'UNAUTHORIZED' : 'API_ERROR',
        errorDetails
      );
    }

    return await response.json();
  } catch (error) {
    if (error instanceof VerificationServiceError) {
      throw error;
    }
    
    // If network error, use mock API
    if (error instanceof TypeError && error.message.includes('fetch')) {
      console.warn("🔄 Backend not available, using mock verification API");
      return handleMockVerificationAPI(endpoint, options);
    }
    
    console.error('Verification request error:', error);
    throw new VerificationServiceError(
      'Network error occurred',
      0,
      'NETWORK_ERROR'
    );
  }
}

/**
 * Verification Service Class
 */
export class VerificationService {
  
  // ================== DOCUMENT VERIFICATION ==================
  
  /**
   * Upload document for verification
   */
  static async uploadDocument(
    documentType: DocumentType,
    files: File[]
  ): Promise<DocumentUploadResponse> {
    try {
      const formData = new FormData();
      formData.append('documentType', documentType);
      files.forEach((file, index) => {
        formData.append(`document_${index}`, file);
      });

      const response = await verificationRequest<VerificationApiResponse<DocumentUploadResponse>>('/verification/documents', {
        method: 'POST',
        body: formData,
        headers: {}, // Remove Content-Type to let browser set it for FormData
      });

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to upload document', 400, 'UPLOAD_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Document upload error:', error);
      throw error;
    }
  }

  /**
   * Get document verification status
   */
  static async getDocumentVerification(documentId: string): Promise<DocumentVerification> {
    try {
      const response = await verificationRequest<VerificationApiResponse<DocumentVerification>>(`/verification/documents/${documentId}`);

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Document not found', 404, 'DOCUMENT_NOT_FOUND');
      }

      return response.data;
    } catch (error) {
      console.error('Get document verification error:', error);
      throw error;
    }
  }

  /**
   * Get all user document verifications
   */
  static async getUserDocuments(): Promise<DocumentVerification[]> {
    try {
      const response = await verificationRequest<VerificationApiResponse<DocumentVerification[]>>('/verification/documents');

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to get documents', 400, 'GET_DOCUMENTS_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get user documents error:', error);
      throw error;
    }
  }

  /**
   * Delete a document
   */
  static async deleteDocument(documentId: string): Promise<void> {
    try {
      const response = await verificationRequest<VerificationApiResponse<void>>(`/verification/documents/${documentId}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new VerificationServiceError(response.message || 'Failed to delete document', 400, 'DELETE_FAILED');
      }
    } catch (error) {
      console.error('Delete document error:', error);
      throw error;
    }
  }

  // ================== BACKGROUND CHECKS ==================

  /**
   * Request background check
   */
  static async requestBackgroundCheck(checkType: BackgroundCheckType): Promise<BackgroundCheck> {
    try {
      const response = await verificationRequest<VerificationApiResponse<BackgroundCheck>>('/verification/background-checks', {
        method: 'POST',
        body: JSON.stringify({ checkType }),
      });

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to request background check', 400, 'BACKGROUND_CHECK_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Background check request error:', error);
      throw error;
    }
  }

  /**
   * Get background check status
   */
  static async getBackgroundCheck(checkId: string): Promise<BackgroundCheck> {
    try {
      const response = await verificationRequest<VerificationApiResponse<BackgroundCheck>>(`/verification/background-checks/${checkId}`);

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Background check not found', 404, 'CHECK_NOT_FOUND');
      }

      return response.data;
    } catch (error) {
      console.error('Get background check error:', error);
      throw error;
    }
  }

  /**
   * Get all user background checks
   */
  static async getUserBackgroundChecks(): Promise<BackgroundCheck[]> {
    try {
      const response = await verificationRequest<VerificationApiResponse<BackgroundCheck[]>>('/verification/background-checks');

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to get background checks', 400, 'GET_CHECKS_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get user background checks error:', error);
      throw error;
    }
  }

  // ================== BANK ACCOUNT VERIFICATION ==================

  /**
   * Add bank account for verification
   */
  static async addBankAccount(accountData: {
    bankName: string;
    accountNumber: string;
    bankCode: string;
  }): Promise<BankAccountVerification> {
    try {
      const response = await verificationRequest<VerificationApiResponse<BankAccountVerification>>('/verification/bank-account', {
        method: 'POST',
        body: JSON.stringify(accountData),
      });

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to add bank account', 400, 'ADD_BANK_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Add bank account error:', error);
      throw error;
    }
  }

  /**
   * Verify bank account with code/amounts
   */
  static async verifyBankAccount(verificationData: {
    verificationId: string;
    code?: string;
    amounts?: number[];
  }): Promise<BankAccountVerification> {
    try {
      const response = await verificationRequest<VerificationApiResponse<BankAccountVerification>>('/verification/bank-account/verify', {
        method: 'POST',
        body: JSON.stringify(verificationData),
      });

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to verify bank account', 400, 'VERIFY_BANK_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Verify bank account error:', error);
      throw error;
    }
  }

  /**
   * Delete a bank account
   */
  static async deleteBankAccount(accountId: string): Promise<void> {
    try {
      const response = await verificationRequest<VerificationApiResponse<void>>(`/verification/bank-account/${accountId}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new VerificationServiceError(response.message || 'Failed to delete bank account', 400, 'DELETE_FAILED');
      }
    } catch (error) {
      console.error('Delete bank account error:', error);
      throw error;
    }
  }

  // ================== PHONE VERIFICATION ==================

  /**
   * Send phone verification code
   */
  static async sendPhoneVerification(phoneNumber: string, countryCode: string): Promise<PhoneVerification> {
    try {
      const response = await verificationRequest<VerificationApiResponse<PhoneVerification>>('/verification/phone', {
        method: 'POST',
        body: JSON.stringify({ phoneNumber, countryCode }),
      });

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to send verification code', 400, 'SEND_CODE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Send phone verification error:', error);
      throw error;
    }
  }

  /**
   * Verify phone with code
   */
  static async verifyPhone(verificationId: string, code: string): Promise<PhoneVerification> {
    try {
      const response = await verificationRequest<VerificationApiResponse<PhoneVerification>>('/verification/phone/verify', {
        method: 'POST',
        body: JSON.stringify({ verificationId, code }),
      });

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to verify phone', 400, 'VERIFY_PHONE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Verify phone error:', error);
      throw error;
    }
  }

  /**
   * Update phone number
   */
  static async updatePhoneNumber(phoneNumber: string, countryCode: string = '+234'): Promise<PhoneVerification> {
    try {
      const response = await verificationRequest<VerificationApiResponse<PhoneVerification>>('/verification/phone/update', {
        method: 'PUT',
        body: JSON.stringify({ phoneNumber, countryCode }),
      });

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to update phone number', 400, 'UPDATE_PHONE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Update phone number error:', error);
      throw error;
    }
  }

  // ================== BADGE SYSTEM ==================

  /**
   * Get available badges
   */
  static async getAvailableBadges(): Promise<Badge[]> {
    try {
      const response = await verificationRequest<VerificationApiResponse<Badge[]>>('/verification/badges');

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to get badges', 400, 'GET_BADGES_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get available badges error:', error);
      throw error;
    }
  }

  /**
   * Get user badges
   */
  static async getUserBadges(): Promise<UserBadge[]> {
    try {
      const response = await verificationRequest<VerificationApiResponse<UserBadge[]>>('/verification/user-badges');

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to get user badges', 400, 'GET_USER_BADGES_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get user badges error:', error);
      throw error;
    }
  }

  /**
   * Take skill test for badge
   */
  static async takeSkillTest(badgeId: string, answers: any[]): Promise<UserBadge> {
    try {
      const response = await verificationRequest<VerificationApiResponse<UserBadge>>('/verification/skill-test', {
        method: 'POST',
        body: JSON.stringify({ badgeId, answers }),
      });

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to submit skill test', 400, 'SKILL_TEST_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Take skill test error:', error);
      throw error;
    }
  }

  // ================== TRUST SCORE ==================

  /**
   * Get user trust score
   */
  static async getTrustScore(): Promise<TrustScore> {
    try {
      const response = await verificationRequest<VerificationApiResponse<TrustScore>>('/verification/trust-score');

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to get trust score', 400, 'GET_TRUST_SCORE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get trust score error:', error);
      throw error;
    }
  }

  /**
   * Recalculate trust score
   */
  static async recalculateTrustScore(): Promise<TrustScore> {
    try {
      const response = await verificationRequest<VerificationApiResponse<TrustScore>>('/verification/trust-score/recalculate', {
        method: 'POST',
      });

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to recalculate trust score', 400, 'RECALCULATE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Recalculate trust score error:', error);
      throw error;
    }
  }

  // ================== VERIFICATION PROCESS ==================

  /**
   * Start verification process
   */
  static async startVerificationProcess(processType: string): Promise<VerificationProcess> {
    try {
      const response = await verificationRequest<VerificationApiResponse<VerificationProcess>>('/verification/process', {
        method: 'POST',
        body: JSON.stringify({ processType }),
      });

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to start verification process', 400, 'START_PROCESS_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Start verification process error:', error);
      throw error;
    }
  }

  /**
   * Get verification summary
   */
  static async getVerificationSummary(): Promise<VerificationSummary> {
    try {
      const response = await verificationRequest<VerificationApiResponse<VerificationSummary>>('/verification/summary');

      if (!response.success || !response.data) {
        throw new VerificationServiceError(response.message || 'Failed to get verification summary', 400, 'GET_SUMMARY_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get verification summary error:', error);
      throw error;
    }
  }
}

// ================== MOCK API HANDLERS ==================

function handleDocumentVerificationMock(method: string, body: any, params: URLSearchParams) {
  if (method === 'GET') {
    return {
      success: true,
      data: [
        {
          id: 'doc_1',
          userId: 'user_current',
          documentType: 'NATIONAL_ID',
          documentNumber: '12345678901',
          documentImages: ['/mock-images/id-front.jpg', '/mock-images/id-back.jpg'],
          extractedData: {
            fullName: 'John Doe',
            dateOfBirth: '1990-01-15',
            address: '123 Main St, Lagos, Nigeria',
            issueDate: '2020-01-01',
            expiryDate: '2030-01-01',
            issuingAuthority: 'NIMC'
          },
          verificationStatus: 'APPROVED',
          verifiedBy: 'admin_1',
          verifiedAt: new Date().toISOString(),
          confidenceScore: 95,
          flags: [],
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date().toISOString()
        }
      ],
      message: 'Documents retrieved successfully'
    };
  } else if (method === 'POST') {
    return {
      success: true,
      data: {
        documentId: 'doc_' + Date.now(),
        uploadUrls: ['/mock-uploads/doc1.jpg', '/mock-uploads/doc2.jpg'],
        extractedData: {
          fullName: 'John Doe',
          documentNumber: '12345678901'
        },
        flags: [],
        nextSteps: ['Wait for manual review', 'Check back in 24-48 hours']
      },
      message: 'Document uploaded successfully'
    };
  }
  return { success: false, data: null, message: 'Method not supported' };
}

function handleDocumentDetailMock(method: string, docId: string, body: any) {
  const document = {
    id: docId,
    userId: 'user_current',
    documentType: 'NATIONAL_ID',
    documentNumber: '12345678901',
    documentImages: ['/mock-images/id-front.jpg', '/mock-images/id-back.jpg'],
    extractedData: {
      fullName: 'John Doe',
      dateOfBirth: '1990-01-15',
      address: '123 Main St, Lagos, Nigeria'
    },
    verificationStatus: 'APPROVED',
    verifiedAt: new Date().toISOString(),
    confidenceScore: 95,
    flags: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  return {
    success: true,
    data: document,
    message: 'Document retrieved successfully'
  };
}

function handleBackgroundCheckMock(method: string, body: any, params: URLSearchParams) {
  if (method === 'GET') {
    return {
      success: true,
      data: [
        {
          id: 'bg_1',
          userId: 'user_current',
          checkType: 'CRIMINAL_RECORD',
          provider: 'Sterling',
          requestedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          completedAt: new Date().toISOString(),
          status: 'APPROVED',
          result: {
            overall: 'CLEAR',
            details: {
              criminalRecord: {
                found: false,
                records: []
              }
            }
          },
          validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          cost: 5000,
          currency: 'NGN'
        }
      ],
      message: 'Background checks retrieved successfully'
    };
  } else if (method === 'POST') {
    return {
      success: true,
      data: {
        id: 'bg_' + Date.now(),
        userId: 'user_current',
        checkType: body.checkType,
        provider: 'Sterling',
        requestedAt: new Date().toISOString(),
        status: 'IN_REVIEW',
        result: {
          overall: 'PENDING'
        },
        cost: 5000,
        currency: 'NGN'
      },
      message: 'Background check requested successfully'
    };
  }
  return { success: false, data: null, message: 'Method not supported' };
}

function handleBackgroundCheckDetailMock(method: string, checkId: string, body: any) {
  const check = {
    id: checkId,
    userId: 'user_current',
    checkType: 'CRIMINAL_RECORD',
    provider: 'Sterling',
    requestedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    status: 'APPROVED',
    result: {
      overall: 'CLEAR',
      details: {
        criminalRecord: {
          found: false,
          records: []
        }
      }
    },
    cost: 5000,
    currency: 'NGN'
  };

  return {
    success: true,
    data: check,
    message: 'Background check retrieved successfully'
  };
}

function handleBankVerificationMock(method: string, body: any) {
  if (method === 'POST') {
    return {
      success: true,
      data: {
        id: 'bank_' + Date.now(),
        userId: 'user_current',
        bankName: body.bankName,
        accountNumber: body.accountNumber,
        accountName: 'John Doe',
        bankCode: body.bankCode,
        accountType: 'SAVINGS',
        verificationMethod: 'INSTANT',
        status: 'APPROVED',
        verifiedAt: new Date().toISOString(),
        attempts: 1,
        maxAttempts: 3,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      message: 'Bank account verified successfully'
    };
  }
  return { success: false, data: null, message: 'Method not supported' };
}

function handleBankVerifyMock(body: any) {
  return {
    success: true,
    data: {
      id: body.verificationId,
      status: 'APPROVED',
      verifiedAt: new Date().toISOString(),
      accountName: 'John Doe'
    },
    message: 'Bank account verification successful'
  };
}

function handlePhoneVerificationMock(method: string, body: any) {
  if (method === 'POST') {
    return {
      success: true,
      data: {
        id: 'phone_' + Date.now(),
        userId: 'user_current',
        phoneNumber: body.phoneNumber,
        countryCode: body.countryCode,
        verificationCode: '123456',
        codeExpiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        status: 'PENDING',
        attempts: 0,
        maxAttempts: 3,
        provider: 'TWILIO',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      message: 'Verification code sent successfully'
    };
  }
  return { success: false, data: null, message: 'Method not supported' };
}

function handlePhoneVerifyMock(body: any) {
  return {
    success: true,
    data: {
      id: body.verificationId,
      status: 'APPROVED',
      verifiedAt: new Date().toISOString()
    },
    message: 'Phone verified successfully'
  };
}

function handleBadgesMock(method: string, body: any, params: URLSearchParams) {
  return {
    success: true,
    data: [
      {
        id: 'badge_1',
        name: 'Identity Verified',
        description: 'Government-issued ID verified',
        category: 'IDENTITY',
        icon: '🆔',
        color: '#10B981',
        criteria: {
          type: 'VERIFICATION',
          requirements: {
            verificationTypes: ['NATIONAL_ID', 'DRIVERS_LICENSE']
          }
        },
        value: 50,
        rarity: 'COMMON',
        isActive: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'badge_2',
        name: 'Automotive Expert',
        description: 'Certified automotive professional',
        category: 'SKILL',
        icon: '🚗',
        color: '#8B5CF6',
        criteria: {
          type: 'SKILL_TEST',
          requirements: {
            skillTestScore: 85,
            specializations: ['automotive']
          }
        },
        value: 100,
        rarity: 'RARE',
        isActive: true,
        createdAt: new Date().toISOString()
      }
    ],
    message: 'Badges retrieved successfully'
  };
}

function handleUserBadgesMock(method: string, body: any, params: URLSearchParams) {
  return {
    success: true,
    data: [
      {
        id: 'ubadge_1',
        userId: 'user_current',
        badgeId: 'badge_1',
        badge: {
          id: 'badge_1',
          name: 'Identity Verified',
          description: 'Government-issued ID verified',
          category: 'IDENTITY',
          icon: '🆔',
          color: '#10B981',
          rarity: 'COMMON'
        },
        earnedAt: new Date().toISOString(),
        verifiedBy: 'system',
        isVisible: true,
        metadata: {
          score: 95
        }
      }
    ],
    message: 'User badges retrieved successfully'
  };
}

function handleTrustScoreMock(params: URLSearchParams) {
  return {
    success: true,
    data: {
      id: 'trust_1',
      userId: 'user_current',
      overall: 78,
      level: 'VERIFIED',
      components: {
        identity: 20,
        professional: 18,
        financial: 12,
        reputation: 16,
        activity: 12
      },
      history: [
        {
          date: new Date().toISOString(),
          score: 78,
          level: 'VERIFIED',
          changeReason: 'Identity verification completed',
          delta: 5
        }
      ],
      lastCalculated: new Date().toISOString(),
      factors: [
        {
          type: 'IDENTITY_VERIFIED',
          description: 'Government ID verified',
          impact: 'POSITIVE',
          weight: 0.25,
          value: 20,
          lastUpdated: new Date().toISOString()
        }
      ]
    },
    message: 'Trust score retrieved successfully'
  };
}

function handleTrustScoreRecalculateMock() {
  return {
    success: true,
    data: {
      id: 'trust_1',
      userId: 'user_current',
      overall: 82,
      level: 'VERIFIED',
      components: {
        identity: 22,
        professional: 20,
        financial: 12,
        reputation: 16,
        activity: 12
      },
      lastCalculated: new Date().toISOString()
    },
    message: 'Trust score recalculated successfully'
  };
}

function handleVerificationProcessMock(method: string, body: any) {
  if (method === 'POST') {
    return {
      success: true,
      data: {
        id: 'process_' + Date.now(),
        userId: 'user_current',
        processType: body.processType,
        steps: [
          {
            id: 'step_1',
            type: 'DOCUMENT_UPLOAD',
            title: 'Upload Identity Document',
            description: 'Upload a government-issued ID',
            status: 'PENDING',
            required: true,
            order: 1,
            estimatedTime: '5 minutes',
            instructions: ['Take clear photos', 'Ensure all text is visible']
          },
          {
            id: 'step_2',
            type: 'PHONE_VERIFICATION',
            title: 'Verify Phone Number',
            description: 'Verify your phone with SMS code',
            status: 'PENDING',
            required: true,
            order: 2,
            estimatedTime: '2 minutes',
            instructions: ['Enter your phone number', 'Wait for SMS code']
          }
        ],
        currentStep: 0,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      message: 'Verification process started successfully'
    };
  }
  return { success: false, data: null, message: 'Method not supported' };
}

function handleVerificationSummaryMock() {
  return {
    success: true,
    data: {
      userId: 'user_current',
      trustScore: {
        overall: 78,
        level: 'VERIFIED'
      },
      verifiedDocuments: [
        {
          id: 'doc_1',
          documentType: 'NATIONAL_ID',
          verificationStatus: 'APPROVED'
        }
      ],
      completedBackgroundChecks: [
        {
          id: 'bg_1',
          checkType: 'CRIMINAL_RECORD',
          status: 'APPROVED'
        }
      ],
      bankAccountVerified: true,
      phoneVerified: true,
      badges: [
        {
          id: 'ubadge_1',
          badge: {
            name: 'Identity Verified',
            icon: '🆔'
          }
        }
      ],
      verificationLevel: 'VERIFIED',
      completionPercentage: 75,
      nextRecommendedStep: {
        type: 'BACKGROUND_CHECK',
        title: 'Professional Background Check'
      }
    },
    message: 'Verification summary retrieved successfully'
  };
}

export default VerificationService;
