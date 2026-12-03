import { 
  Payment, 
  PaymentInitiationData, 
  PaymentVerificationResponse,
  PaystackInitResponse,
  PaymentApiResponse,
  PaymentMethodDetails,
  AddPaymentMethodData,
  EscrowAccount,
  PaymentMilestone,
  Invoice,
  Wallet,
  WalletTransaction,
  WithdrawalRequest,
  WithdrawalFormData,
  CommissionCalculation
} from '../types/payment';

// ================== API CONFIGURATION ==================

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Token storage utilities
const getAuthToken = (): string | null => {
  try {
    return localStorage.getItem('upwork_mech_token');
  } catch {
    return null;
  }
};

// ================== CUSTOM ERROR CLASS ==================

export class PaymentServiceError extends Error {
  public status: number;
  public code: string;
  public details?: any;

  constructor(message: string, status: number = 500, code: string = 'PAYMENT_ERROR', details?: any) {
    super(message);
    this.name = 'PaymentServiceError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// ================== UTILITY FUNCTIONS ==================

const createTimeoutPromise = (timeout: number): Promise<never> => {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new PaymentServiceError('Request timeout', 408, 'TIMEOUT'));
    }, timeout);
  });
};

// ================== MOCK API HANDLER ==================

async function handleMockPaymentAPI<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 700));
  
  const method = options.method?.toUpperCase() || 'GET';
  const body = options.body ? JSON.parse(options.body as string) : null;
  
  console.log(`🧪 Mock API: ${method} ${endpoint}`, body);
  
  // Parse query parameters from endpoint
  const [path, queryString] = endpoint.split('?');
  const params = new URLSearchParams(queryString);
  
  // Route to appropriate mock handler
  switch (true) {
    // Payment Methods
    case path === '/payments/methods':
      return handlePaymentMethodsMock(method, body) as T;
    
    // Payment Initiation & Verification
    case path === '/payments/initiate':
      return handlePaymentInitiateMock(body) as T;
    case path === '/payments/verify':
      return handlePaymentVerifyMock(params.get('reference')) as T;
    
    // Invoices
    case path === '/invoices':
      return handleInvoicesMock(method, body, params) as T;
    case path.startsWith('/invoices/'):
      const invoiceId = path.split('/')[2];
      return handleInvoiceDetailMock(method, invoiceId, body) as T;
    
    // Escrow
    case path === '/escrow/create':
      return handleEscrowCreateMock(method, body) as T;
    case path === '/escrow':
      return handleEscrowMock(method, body, params) as T;
    case path.startsWith('/escrow/') && path.split('/').length === 3:
      const escrowId = path.split('/')[2];
      return handleEscrowDetailMock(method, escrowId, body) as T;
    case path.includes('/escrow/') && path.includes('/fund'):
      return handleEscrowFundMock(method, body) as T;
    case path.includes('/escrow/') && path.includes('/release'):
      return handleEscrowReleaseMock(method, body) as T;
    case path.includes('/escrow/') && path.includes('/refund'):
      return handleEscrowRefundMock(method, body) as T;
    
    // Wallet
    case path === '/wallet':
      return handleWalletMock() as T;
    case path === '/wallet/transactions':
      return handleWalletTransactionsMock(params) as T;
    case path === '/wallet/withdrawals':
      return handleWalletWithdrawalsMock(params) as T;
    case path === '/wallet/withdraw':
      return handleWalletWithdrawMock(method, body) as T;
    
    // Milestones
    case path.startsWith('/milestones'):
      // return handleMilestonesMock(method, path, body) as T;
      return { success: false, message: 'Milestones mock not implemented yet' } as T;
    
    // Commissions
    case path.startsWith('/commissions'):
      // return handleCommissionsMock(method, params) as T;
      return { success: false, message: 'Commissions mock not implemented yet' } as T;
    
    default:
      console.warn(`🧪 Mock API: Unhandled endpoint ${endpoint}`);
      return { success: false, data: [], message: 'Mock endpoint not implemented' } as T;
  }
}

async function paymentRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
  requiresAuth: boolean = true,
  timeout: number = 15000
): Promise<T> {
  const token = requiresAuth ? getAuthToken() : null;
  
  // Force mock mode for development - you can disable this when backend is ready
  const FORCE_MOCK_MODE = true;
  
  if (FORCE_MOCK_MODE) {
    console.log("🧪 Using mock payment API for endpoint:", endpoint);
    return handleMockPaymentAPI(endpoint, options);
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
        console.log("🔄 Backend unavailable, falling back to mock payment API");
        return handleMockPaymentAPI(endpoint, options);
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

      throw new PaymentServiceError(
        errorMessage,
        response.status,
        response.status === 401 ? 'UNAUTHORIZED' : 'API_ERROR',
        errorDetails
      );
    }

    return await response.json();
  } catch (error) {
    if (error instanceof PaymentServiceError) {
      throw error;
    }
    
    // If network error, use mock API
    if (error instanceof TypeError && error.message.includes('fetch')) {
      console.warn("🔄 Backend not available, using mock payment API");
      return handleMockPaymentAPI(endpoint, options);
    }
    
    console.error('Payment request error:', error);
    throw new PaymentServiceError(
      'Network error occurred',
      0,
      'NETWORK_ERROR'
    );
  }
}

// ================== MAIN PAYMENT SERVICE ==================

export class PaymentService {
  
  // ================== PAYMENT METHODS ==================
  
  /**
   * Get user's payment methods
   */
  static async getPaymentMethods(): Promise<PaymentMethodDetails[]> {
    try {
      const response = await paymentRequest<PaymentApiResponse<PaymentMethodDetails[]>>('/payments/methods');
      return response.data || [];
    } catch (error) {
      console.error('Get payment methods error:', error);
      throw error;
    }
  }

  /**
   * Add new payment method
   */
  static async addPaymentMethod(data: AddPaymentMethodData): Promise<PaymentMethodDetails> {
    try {
      const response = await paymentRequest<PaymentApiResponse<PaymentMethodDetails>>('/payments/methods', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to add payment method', 400, 'ADD_METHOD_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Add payment method error:', error);
      throw error;
    }
  }

  /**
   * Delete payment method
   */
  static async deletePaymentMethod(methodId: string): Promise<void> {
    try {
      const response = await paymentRequest<PaymentApiResponse>(`/payments/methods/${methodId}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new PaymentServiceError(response.message || 'Failed to delete payment method', 400, 'DELETE_METHOD_FAILED');
      }
    } catch (error) {
      console.error('Delete payment method error:', error);
      throw error;
    }
  }

  /**
   * Set default payment method
   */
  static async setDefaultPaymentMethod(methodId: string): Promise<void> {
    try {
      const response = await paymentRequest<PaymentApiResponse>(`/payments/methods/${methodId}/default`, {
        method: 'PUT',
      });

      if (!response.success) {
        throw new PaymentServiceError(response.message || 'Failed to set default payment method', 400, 'SET_DEFAULT_FAILED');
      }
    } catch (error) {
      console.error('Set default payment method error:', error);
      throw error;
    }
  }

  // ================== PAYMENT PROCESSING ==================

  /**
   * Initialize payment for job
   */
  static async initializePayment(data: PaymentInitiationData): Promise<PaystackInitResponse> {
    try {
      const response = await paymentRequest<PaymentApiResponse<PaystackInitResponse>>('/payments/initialize', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to initialize payment', 400, 'INIT_PAYMENT_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Initialize payment error:', error);
      throw error;
    }
  }

  /**
   * Verify payment after completion
   */
  static async verifyPayment(reference: string): Promise<PaymentVerificationResponse> {
    try {
      const response = await paymentRequest<PaymentApiResponse<PaymentVerificationResponse>>(`/payments/verify/${reference}`);

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to verify payment', 400, 'VERIFY_PAYMENT_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Verify payment error:', error);
      throw error;
    }
  }

  /**
   * Get payment details
   */
  static async getPayment(paymentId: string): Promise<Payment> {
    try {
      const response = await paymentRequest<PaymentApiResponse<Payment>>(`/payments/${paymentId}`);

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Payment not found', 404, 'PAYMENT_NOT_FOUND');
      }

      return response.data;
    } catch (error) {
      console.error('Get payment error:', error);
      throw error;
    }
  }

  /**
   * Get user's payment history
   */
  static async getPaymentHistory(page: number = 1, limit: number = 20): Promise<{ payments: Payment[], pagination: any }> {
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      const response = await paymentRequest<PaymentApiResponse<{ payments: Payment[], pagination: any }>>(`/payments/history?${queryParams.toString()}`);

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to get payment history', 400, 'GET_HISTORY_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get payment history error:', error);
      throw error;
    }
  }

  // ================== ESCROW SYSTEM ==================

  /**
   * Create escrow account for job
   */
  static async createEscrowAccount(jobId: string, amount: number): Promise<EscrowAccount> {
    try {
      const response = await paymentRequest<PaymentApiResponse<EscrowAccount>>('/escrow/create', {
        method: 'POST',
        body: JSON.stringify({ jobId, amount }),
      });

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to create escrow account', 400, 'CREATE_ESCROW_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Create escrow account error:', error);
      throw error;
    }
  }

  /**
   * Fund escrow account
   */
  static async fundEscrow(escrowId: string, paymentMethodId: string): Promise<Payment> {
    try {
      const response = await paymentRequest<PaymentApiResponse<Payment>>(`/escrow/${escrowId}/fund`, {
        method: 'POST',
        body: JSON.stringify({ paymentMethodId }),
      });

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to fund escrow', 400, 'FUND_ESCROW_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Fund escrow error:', error);
      throw error;
    }
  }

  /**
   * Release escrow funds to mechanic
   */
  static async releaseEscrowFunds(escrowId: string, amount?: number, milestoneId?: string): Promise<void> {
    try {
      const response = await paymentRequest<PaymentApiResponse>(`/escrow/${escrowId}/release`, {
        method: 'POST',
        body: JSON.stringify({ amount, milestoneId }),
      });

      if (!response.success) {
        throw new PaymentServiceError(response.message || 'Failed to release escrow funds', 400, 'RELEASE_ESCROW_FAILED');
      }
    } catch (error) {
      console.error('Release escrow funds error:', error);
      throw error;
    }
  }

  /**
   * Refund escrow to client
   */
  static async refundEscrow(escrowId: string, amount?: number, reason?: string): Promise<void> {
    try {
      const response = await paymentRequest<PaymentApiResponse>(`/escrow/${escrowId}/refund`, {
        method: 'POST',
        body: JSON.stringify({ amount, reason }),
      });

      if (!response.success) {
        throw new PaymentServiceError(response.message || 'Failed to refund escrow', 400, 'REFUND_ESCROW_FAILED');
      }
    } catch (error) {
      console.error('Refund escrow error:', error);
      throw error;
    }
  }

  /**
   * Get escrow account details
   */
  static async getEscrowAccount(escrowId: string): Promise<EscrowAccount> {
    try {
      const response = await paymentRequest<PaymentApiResponse<EscrowAccount>>(`/escrow/${escrowId}`);

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Escrow account not found', 404, 'ESCROW_NOT_FOUND');
      }

      return response.data;
    } catch (error) {
      console.error('Get escrow account error:', error);
      throw error;
    }
  }

  // ================== MILESTONE PAYMENTS ==================

  /**
   * Create payment milestone
   */
  static async createMilestone(escrowId: string, milestoneData: Partial<PaymentMilestone>): Promise<PaymentMilestone> {
    try {
      const response = await paymentRequest<PaymentApiResponse<PaymentMilestone>>(`/escrow/${escrowId}/milestones`, {
        method: 'POST',
        body: JSON.stringify(milestoneData),
      });

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to create milestone', 400, 'CREATE_MILESTONE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Create milestone error:', error);
      throw error;
    }
  }

  /**
   * Complete milestone (mechanic)
   */
  static async completeMilestone(milestoneId: string, workEvidence: File[]): Promise<void> {
    try {
      const formData = new FormData();
      workEvidence.forEach(file => {
        formData.append('evidence', file);
      });

      const response = await paymentRequest<PaymentApiResponse>(`/milestones/${milestoneId}/complete`, {
        method: 'POST',
        body: formData,
        headers: {}, // Remove Content-Type for FormData
      });

      if (!response.success) {
        throw new PaymentServiceError(response.message || 'Failed to complete milestone', 400, 'COMPLETE_MILESTONE_FAILED');
      }
    } catch (error) {
      console.error('Complete milestone error:', error);
      throw error;
    }
  }

  /**
   * Approve milestone (client)
   */
  static async approveMilestone(milestoneId: string, feedback?: string): Promise<void> {
    try {
      const response = await paymentRequest<PaymentApiResponse>(`/milestones/${milestoneId}/approve`, {
        method: 'POST',
        body: JSON.stringify({ feedback }),
      });

      if (!response.success) {
        throw new PaymentServiceError(response.message || 'Failed to approve milestone', 400, 'APPROVE_MILESTONE_FAILED');
      }
    } catch (error) {
      console.error('Approve milestone error:', error);
      throw error;
    }
  }

  // ================== WALLET MANAGEMENT ==================

  /**
   * Get user wallet
   */
  static async getWallet(): Promise<Wallet> {
    try {
      const response = await paymentRequest<PaymentApiResponse<Wallet>>('/wallet');

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Wallet not found', 404, 'WALLET_NOT_FOUND');
      }

      return response.data;
    } catch (error: any) {
      // If it's a 401, 404 error or network error, return mock data instead of throwing
      if (error?.status === 401 || error?.status === 404 || error?.code === 'NETWORK_ERROR' || error?.code === 'UNAUTHORIZED' || !navigator.onLine) {
        console.warn('Backend endpoint not available or unauthorized, using mock wallet data');
        return this.getMockWallet();
      }
      
      console.error('Get wallet error:', error);
      throw error;
    }
  }

  /**
   * Get mock wallet data (fallback for missing backend)
   */
  private static getMockWallet(): Wallet {
    return {
      id: 'wallet-1',
      userId: 'user-1',
      balance: 185000,
      pendingBalance: 45000,
      totalEarnings: 230000,
      totalWithdrawn: 50000,
      currency: 'NGN',
      dailyWithdrawalLimit: 100000,
      monthlyWithdrawalLimit: 500000,
      isVerified: true,
      verificationLevel: 'INTERMEDIATE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  /**
   * Get wallet transactions
   */
  static async getWalletTransactions(page: number = 1, limit: number = 20): Promise<{ transactions: WalletTransaction[], pagination: any }> {
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      const response = await paymentRequest<PaymentApiResponse<{ transactions: WalletTransaction[], pagination: any }>>(`/wallet/transactions?${queryParams.toString()}`);

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to get wallet transactions', 400, 'GET_TRANSACTIONS_FAILED');
      }

      return response.data;
    } catch (error: any) {
      // If it's a 401, 404 error or network error, return mock data instead of throwing
      if (error?.status === 401 || error?.status === 404 || error?.code === 'NETWORK_ERROR' || error?.code === 'UNAUTHORIZED' || !navigator.onLine) {
        console.warn('Backend endpoint not available or unauthorized, using mock transaction data');
        return this.getMockWalletTransactions(page, limit);
      }
      
      console.error('Get wallet transactions error:', error);
      throw error;
    }
  }

  /**
   * Get mock wallet transactions (fallback for missing backend)
   */
  private static getMockWalletTransactions(page: number = 1, limit: number = 20): { transactions: WalletTransaction[], pagination: any } {
    const mockTransactions: WalletTransaction[] = [
      {
        id: 'tx-1',
        walletId: 'wallet-1',
        type: 'CREDIT_JOB_PAYMENT',
        amount: 50000,
        currency: 'NGN',
        balanceBefore: 135000,
        balanceAfter: 185000,
        referenceId: 'JOB-001',
        referenceType: 'JOB',
        status: 'COMPLETED',
        description: 'Job completion payment - Fix car engine',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        processedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: { jobId: 'job-1', clientId: 'client-1' }
      },
      {
        id: 'tx-2',
        walletId: 'wallet-1',
        type: 'DEBIT_WITHDRAWAL',
        amount: 25000,
        currency: 'NGN',
        balanceBefore: 160000,
        balanceAfter: 135000,
        referenceId: 'WD-001',
        referenceType: 'WITHDRAWAL',
        status: 'COMPLETED',
        description: 'Withdrawal to bank account',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        processedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: { withdrawalId: 'wd-1' }
      },
      {
        id: 'tx-3',
        walletId: 'wallet-1',
        type: 'CREDIT_JOB_PAYMENT',
        amount: 35000,
        currency: 'NGN',
        balanceBefore: 125000,
        balanceAfter: 160000,
        referenceId: 'MS-001',
        referenceType: 'PAYMENT',
        status: 'COMPLETED',
        description: 'Milestone payment - Brake system repair',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        processedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        metadata: { milestoneId: 'ms-1', jobId: 'job-2' }
      }
    ];

    // Simple pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedTransactions = mockTransactions.slice(startIndex, endIndex);

    return {
      transactions: paginatedTransactions,
      pagination: {
        page,
        limit,
        total: mockTransactions.length,
        totalPages: Math.ceil(mockTransactions.length / limit),
        hasNext: endIndex < mockTransactions.length,
        hasPrev: page > 1
      }
    };
  }

  /**
   * Request withdrawal
   */
  static async requestWithdrawal(data: WithdrawalFormData): Promise<WithdrawalRequest> {
    try {
      const response = await paymentRequest<PaymentApiResponse<WithdrawalRequest>>('/wallet/withdraw', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to request withdrawal', 400, 'WITHDRAWAL_REQUEST_FAILED');
      }

      return response.data;
    } catch (error: any) {
      // If it's a 401, 404 error or network error, return mock data instead of throwing
      if (error?.status === 401 || error?.status === 404 || error?.code === 'NETWORK_ERROR' || error?.code === 'UNAUTHORIZED' || !navigator.onLine) {
        console.warn('Backend endpoint not available or unauthorized, creating mock withdrawal request');
        return this.createMockWithdrawalRequest(data);
      }
      
      console.error('Request withdrawal error:', error);
      throw error;
    }
  }

  /**
   * Create mock withdrawal request (fallback for missing backend)
   */
  private static createMockWithdrawalRequest(data: WithdrawalFormData): WithdrawalRequest {
    // Map bankCode to bankName (simplified mapping)
    const bankNames: Record<string, string> = {
      '011': 'First Bank',
      '058': 'Guaranty Trust Bank',
      '033': 'United Bank for Africa',
      '044': 'Access Bank',
      '221': 'Stanbic IBTC Bank'
    };

    return {
      id: `wd-mock-${Date.now()}`,
      walletId: 'wallet-1',
      userId: 'user-1',
      amount: data.amount,
      currency: 'NGN',
      bankName: bankNames[data.bankCode] || 'Unknown Bank',
      accountNumber: data.accountNumber,
      accountName: data.accountName,
      bankCode: data.bankCode,
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
      processingFee: Math.round(data.amount * 0.005), // 0.5% fee
      netAmount: data.amount - Math.round(data.amount * 0.005)
    };
  }

  /**
   * Get withdrawal history
   */
  static async getWithdrawalHistory(page: number = 1, limit: number = 20): Promise<{ withdrawals: WithdrawalRequest[], pagination: any }> {
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      const response = await paymentRequest<PaymentApiResponse<{ withdrawals: WithdrawalRequest[], pagination: any }>>(`/wallet/withdrawals?${queryParams.toString()}`);

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to get withdrawal history', 400, 'GET_WITHDRAWALS_FAILED');
      }

      return response.data;
    } catch (error: any) {
      // If it's a 401, 404 error or network error, return mock data instead of throwing
      if (error?.status === 401 || error?.status === 404 || error?.code === 'NETWORK_ERROR' || error?.code === 'UNAUTHORIZED' || !navigator.onLine) {
        console.warn('Backend endpoint not available or unauthorized, using mock withdrawal data');
        return this.getMockWithdrawalHistory(page, limit);
      }
      
      console.error('Get withdrawal history error:', error);
      throw error;
    }
  }

  /**
   * Get mock withdrawal history data (fallback for missing backend)
   */
  private static getMockWithdrawalHistory(page: number = 1, limit: number = 20): { withdrawals: WithdrawalRequest[], pagination: any } {
    const mockWithdrawals: WithdrawalRequest[] = [
      {
        id: 'wd-1',
        walletId: 'wallet-1',
        userId: 'user-1',
        amount: 25000,
        currency: 'NGN',
        bankName: 'First Bank',
        accountNumber: '1234567890',
        accountName: 'John Doe',
        bankCode: '011',
        status: 'COMPLETED',
        requestedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
        processedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        processingFee: 100,
        netAmount: 24900,
        providerReference: 'TXN-WD-001'
      },
      {
        id: 'wd-2',
        walletId: 'wallet-1',
        userId: 'user-1',
        amount: 15000,
        currency: 'NGN',
        bankName: 'First Bank',
        accountNumber: '1234567890',
        accountName: 'John Doe',
        bankCode: '011',
        status: 'PENDING',
        requestedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        processingFee: 75,
        netAmount: 14925
      },
      {
        id: 'wd-3',
        walletId: 'wallet-1',
        userId: 'user-1',
        amount: 10000,
        currency: 'NGN',
        bankName: 'First Bank',
        accountNumber: '1234567890',
        accountName: 'John Doe',
        bankCode: '011',
        status: 'FAILED',
        requestedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
        failedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), // 6 days ago
        processingFee: 50,
        netAmount: 9950,
        failureReason: 'Insufficient bank details'
      }
    ];

    // Simple pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedWithdrawals = mockWithdrawals.slice(startIndex, endIndex);

    return {
      withdrawals: paginatedWithdrawals,
      pagination: {
        page,
        limit,
        total: mockWithdrawals.length,
        totalPages: Math.ceil(mockWithdrawals.length / limit),
        hasNext: endIndex < mockWithdrawals.length,
        hasPrev: page > 1
      }
    };
  }

  // ================== INVOICING ==================

  /**
   * Generate invoice for job
   */
  static async generateInvoice(jobId: string): Promise<Invoice> {
    try {
      const response = await paymentRequest<PaymentApiResponse<Invoice>>(`/invoices/generate/${jobId}`, {
        method: 'POST',
      });

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to generate invoice', 400, 'GENERATE_INVOICE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Generate invoice error:', error);
      throw error;
    }
  }

  /**
   * Get invoice details
   */
  static async getInvoice(invoiceId: string): Promise<Invoice> {
    try {
      const response = await paymentRequest<PaymentApiResponse<Invoice>>(`/invoices/${invoiceId}`);

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Invoice not found', 404, 'INVOICE_NOT_FOUND');
      }

      return response.data;
    } catch (error) {
      console.error('Get invoice error:', error);
      throw error;
    }
  }

  /**
   * Download invoice PDF
   */
  static async downloadInvoice(invoiceId: string): Promise<Blob> {
    try {
      const token = getAuthToken();
      const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/download`, {
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        throw new PaymentServiceError('Failed to download invoice', response.status, 'DOWNLOAD_INVOICE_FAILED');
      }

      return await response.blob();
    } catch (error) {
      console.error('Download invoice error:', error);
      throw error;
    }
  }

  // ================== COMMISSION & FEES ==================

  /**
   * Calculate commission for amount
   */
  static async calculateCommission(amount: number, jobCategory?: string): Promise<CommissionCalculation> {
    try {
      const queryParams = new URLSearchParams({
        amount: amount.toString(),
        ...(jobCategory && { category: jobCategory }),
      });

      const response = await paymentRequest<PaymentApiResponse<CommissionCalculation>>(`/payments/commission/calculate?${queryParams.toString()}`);

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to calculate commission', 400, 'CALCULATE_COMMISSION_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Calculate commission error:', error);
      throw error;
    }
  }

  // ================== NIGERIAN BANKS ==================

  /**
   * Get list of Nigerian banks for bank transfer
   */
  static async getNigerianBanks(): Promise<{ code: string; name: string }[]> {
    try {
      const response = await paymentRequest<PaymentApiResponse<{ code: string; name: string }[]>>('/payments/banks/nigeria', {}, false);

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to get banks list', 400, 'GET_BANKS_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get Nigerian banks error:', error);
      throw error;
    }
  }

  /**
   * Verify bank account details
   */
  static async verifyBankAccount(accountNumber: string, bankCode: string): Promise<{ accountName: string; accountNumber: string }> {
    try {
      const response = await paymentRequest<PaymentApiResponse<{ accountName: string; accountNumber: string }>>('/payments/banks/verify', {
        method: 'POST',
        body: JSON.stringify({ accountNumber, bankCode }),
      });

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to verify bank account', 400, 'VERIFY_ACCOUNT_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Verify bank account error:', error);
      throw error;
    }
  }

  // ================== INVOICE MANAGEMENT ==================

  /**
   * Create a new invoice
   */
  static async createInvoice(invoiceData: {
    jobId: string;
    clientId: string;
    mechanicId: string;
    items: import('../types/payment').InvoiceLineItem[];
    subtotal: number;
    taxAmount: number;
    total: number;
    status: import('../types/payment').InvoiceStatus;
    dueDate: string;
    notes?: string;
  }): Promise<import('../types/payment').Invoice> {
    try {
      const response = await paymentRequest<PaymentApiResponse<import('../types/payment').Invoice>>('/invoices', {
        method: 'POST',
        body: JSON.stringify({
          ...invoiceData,
          invoiceNumber: `INV-${Date.now()}`,
          issueDate: new Date().toISOString(),
          currency: 'NGN',
          lineItems: invoiceData.items,
          items: invoiceData.items, // For compatibility
          platformFee: invoiceData.total * 0.05, // 5% platform fee
          tax: invoiceData.taxAmount,
          paidAmount: 0,
          remainingAmount: invoiceData.total,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }),
      });

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to create invoice', 400, 'CREATE_INVOICE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Create invoice error:', error);
      throw error;
    }
  }

  /**
   * Get invoices with optional filters
   */
  static async getInvoices(filters?: {
    jobId?: string;
    clientId?: string;
    mechanicId?: string;
    status?: import('../types/payment').InvoiceStatus;
    page?: number;
    limit?: number;
  }): Promise<import('../types/payment').Invoice[]> {
    try {
      const queryParams = new URLSearchParams();
      if (filters?.jobId) queryParams.append('jobId', filters.jobId);
      if (filters?.clientId) queryParams.append('clientId', filters.clientId);
      if (filters?.mechanicId) queryParams.append('mechanicId', filters.mechanicId);
      if (filters?.status) queryParams.append('status', filters.status);
      if (filters?.page) queryParams.append('page', filters.page.toString());
      if (filters?.limit) queryParams.append('limit', filters.limit.toString());

      const url = `/invoices${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await paymentRequest<PaymentApiResponse<import('../types/payment').Invoice[]>>(url);

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to get invoices', 400, 'GET_INVOICES_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get invoices error:', error);
      throw error;
    }
  }

  /**
   * Update an invoice
   */
  static async updateInvoice(invoiceId: string, updates: Partial<import('../types/payment').Invoice>): Promise<import('../types/payment').Invoice> {
    try {
      const response = await paymentRequest<PaymentApiResponse<import('../types/payment').Invoice>>(`/invoices/${invoiceId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          ...updates,
          updatedAt: new Date().toISOString()
        }),
      });

      if (!response.success || !response.data) {
        throw new PaymentServiceError(response.message || 'Failed to update invoice', 400, 'UPDATE_INVOICE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Update invoice error:', error);
      throw error;
    }
  }

  /**
   * Delete an invoice
   */
  static async deleteInvoice(invoiceId: string): Promise<boolean> {
    try {
      const response = await paymentRequest<PaymentApiResponse<boolean>>(`/invoices/${invoiceId}`, {
        method: 'DELETE',
      });

      return response.success === true;
    } catch (error) {
      console.error('Delete invoice error:', error);
      throw error;
    }
  }

  /**
   * Send invoice to client
   */
  static async sendInvoice(invoiceId: string): Promise<boolean> {
    try {
      const response = await paymentRequest<PaymentApiResponse<boolean>>(`/invoices/${invoiceId}/send`, {
        method: 'POST',
      });

      return response.success === true;
    } catch (error) {
      console.error('Send invoice error:', error);
      throw error;
    }
  }
}

// ================== MOCK HANDLERS ==================

function handlePaymentMethodsMock(method: string, body: any) {
  if (method === 'GET') {
    return {
      success: true,
      data: [
        {
          id: 'pm_1',
          type: 'card',
          provider: 'stripe',
          cardLast4: '4242',
          cardBrand: 'visa',
          expiryMonth: 12,
          expiryYear: 2025,
          isDefault: true,
          createdAt: new Date().toISOString()
        },
        {
          id: 'pm_2',
          type: 'bank',
          provider: 'paystack',
          bankName: 'Access Bank',
          accountLast4: '1234',
          isDefault: false,
          createdAt: new Date().toISOString()
        }
      ],
      message: 'Payment methods retrieved successfully'
    };
  } else if (method === 'POST') {
    return {
      success: true,
      data: {
        id: 'pm_new_' + Date.now(),
        type: body.type,
        provider: body.provider,
        isDefault: body.isDefault || false,
        createdAt: new Date().toISOString(),
        ...body
      },
      message: 'Payment method added successfully'
    };
  }
  return { success: false, data: null, message: 'Method not supported' };
}

function handlePaymentInitiateMock(body: any) {
  return {
    success: true,
    data: {
      reference: 'pay_' + Date.now(),
      authorization_url: 'https://checkout.paystack.com/mock',
      access_code: 'access_' + Date.now(),
      status: 'pending'
    },
    message: 'Payment initiated successfully'
  };
}

function handlePaymentVerifyMock(reference: string | null) {
  return {
    success: true,
    data: {
      status: 'success',
      reference: reference || 'pay_' + Date.now(),
      amount: 50000,
      currency: 'NGN',
      paidAt: new Date().toISOString(),
      channel: 'card'
    },
    message: 'Payment verified successfully'
  };
}

function handleInvoicesMock(method: string, body: any, params: URLSearchParams) {
  if (method === 'GET') {
    const status = params.get('status');
    const page = parseInt(params.get('page') || '1');
    const limit = parseInt(params.get('limit') || '10');
    
    const allInvoices = [
      {
        id: 'inv_1',
        jobId: 'job_1',
        clientId: 'user_client',
        mechanicId: 'user_mech1',
        amount: 150000,
        currency: 'NGN',
        status: 'paid',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        paidAt: new Date().toISOString(),
        items: [
          { description: 'Car brake repair', amount: 100000, quantity: 1 },
          { description: 'Brake pads replacement', amount: 50000, quantity: 1 }
        ]
      },
      {
        id: 'inv_2',
        jobId: 'job_2',
        clientId: 'user_client',
        mechanicId: 'user_mech2',
        amount: 75000,
        currency: 'NGN',
        status: 'pending',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        items: [
          { description: 'Engine diagnostic', amount: 75000, quantity: 1 }
        ]
      }
    ];

    const filteredInvoices = status ? 
      allInvoices.filter(inv => inv.status === status) : 
      allInvoices;

    const startIndex = (page - 1) * limit;
    const paginatedInvoices = filteredInvoices.slice(startIndex, startIndex + limit);

    return {
      success: true,
      data: paginatedInvoices,
      message: 'Invoices retrieved successfully'
    };
  } else if (method === 'POST') {
    return {
      success: true,
      data: {
        id: 'inv_' + Date.now(),
        ...body,
        status: 'pending',
        createdAt: new Date().toISOString()
      },
      message: 'Invoice created successfully'
    };
  }
  return { success: false, data: null, message: 'Method not supported' };
}

function handleInvoiceDetailMock(method: string, invoiceId: string, body: any) {
  const invoice = {
    id: invoiceId,
    jobId: 'job_1',
    clientId: 'user_client',
    mechanicId: 'user_mech1',
    amount: 150000,
    currency: 'NGN',
    status: 'paid',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    paidAt: new Date().toISOString(),
    items: [
      { description: 'Car brake repair', amount: 100000, quantity: 1 },
      { description: 'Brake pads replacement', amount: 50000, quantity: 1 }
    ]
  };

  if (method === 'GET') {
    return {
      success: true,
      data: invoice,
      message: 'Invoice retrieved successfully'
    };
  } else if (method === 'PUT') {
    return {
      success: true,
      data: { ...invoice, ...body, updatedAt: new Date().toISOString() },
      message: 'Invoice updated successfully'
    };
  }
  return { success: false, data: null, message: 'Method not supported' };
}

// ================== ESCROW MOCK HANDLERS ==================

function handleEscrowCreateMock(method: string, body: any) {
  if (method === 'POST') {
    const { jobId, amount } = body;
    
    // Simulate creating a new escrow account
    const newEscrowAccount = {
      id: `esc_${Date.now()}`,
      jobId,
      totalAmount: amount,
      heldAmount: amount,
      releasedAmount: 0,
      status: 'PENDING_FUNDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      clientId: 'client_123',
      mechanicId: null,
      terms: {
        releaseConditions: ['Job completion', 'Client approval'],
        disputeResolutionTimeframe: '7 days',
        automaticReleaseAfter: '14 days'
      }
    };

    console.log('🧪 Mock: Created escrow account:', newEscrowAccount);
    
    return {
      success: true,
      data: newEscrowAccount,
      message: 'Escrow account created successfully'
    };
  }

  return {
    success: false,
    message: 'Method not supported for escrow creation'
  };
}

function handleEscrowMock(method: string, body: any, params: URLSearchParams) {
  if (method === 'GET') {
    // Return list of escrow accounts
    return {
      success: true,
      data: [
        {
          id: 'esc_1',
          jobId: 'job_1',
          totalAmount: 150000,
          heldAmount: 150000,
          releasedAmount: 0,
          status: 'PENDING_FUNDING',
          createdAt: new Date(Date.now() - 86400000).toISOString()
        }
      ],
      message: 'Escrow accounts retrieved successfully'
    };
  }

  return {
    success: false,
    message: 'Method not supported for escrow list'
  };
}

function handleEscrowDetailMock(method: string, escrowId: string, body: any) {
  if (method === 'GET') {
    // Return specific escrow account details
    const escrowAccount = {
      id: escrowId,
      jobId: 'job_1',
      totalAmount: 150000,
      heldAmount: 150000,
      releasedAmount: 0,
      status: 'PENDING_FUNDING',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
      clientId: 'client_123',
      mechanicId: 'mech_456',
      terms: {
        releaseConditions: ['Job completion', 'Client approval'],
        disputeResolutionTimeframe: '7 days',
        automaticReleaseAfter: '14 days'
      }
    };

    return {
      success: true,
      data: escrowAccount,
      message: 'Escrow account details retrieved successfully'
    };
  }

  return {
    success: false,
    message: 'Method not supported for escrow details'
  };
}

function handleEscrowFundMock(method: string, body: any) {
  if (method === 'POST') {
    const { paymentMethodId } = body;
    
    // Simulate funding the escrow
    const payment = {
      id: `pay_${Date.now()}`,
      amount: 150000,
      currency: 'NGN',
      status: 'completed',
      paymentMethodId,
      createdAt: new Date().toISOString(),
      reference: `ref_${Date.now()}`
    };

    console.log('🧪 Mock: Funded escrow:', payment);
    
    return {
      success: true,
      data: payment,
      message: 'Escrow funded successfully'
    };
  }

  return {
    success: false,
    message: 'Method not supported for escrow funding'
  };
}

function handleEscrowReleaseMock(method: string, body: any) {
  if (method === 'POST') {
    const { amount, milestoneId } = body;
    
    console.log('🧪 Mock: Released escrow funds:', { amount, milestoneId });
    
    return {
      success: true,
      data: {
        releasedAmount: amount || 150000,
        milestoneId,
        releasedAt: new Date().toISOString()
      },
      message: 'Escrow funds released successfully'
    };
  }

  return {
    success: false,
    message: 'Method not supported for escrow release'
  };
}

function handleEscrowRefundMock(method: string, body: any) {
  if (method === 'POST') {
    const { reason } = body;
    
    console.log('🧪 Mock: Refunded escrow:', { reason });
    
    return {
      success: true,
      data: {
        refundedAmount: 150000,
        reason,
        refundedAt: new Date().toISOString()
      },
      message: 'Escrow refunded successfully'
    };
  }

  return {
    success: false,
    message: 'Method not supported for escrow refund'
  };
}

// ================== WALLET MOCK HANDLERS ==================

function handleWalletMock() {
  return {
    success: true,
    data: {
      id: 'wallet-1',
      userId: 'user-1',
      balance: 185000,
      pendingBalance: 45000,
      totalEarnings: 230000,
      totalWithdrawn: 50000,
      currency: 'NGN',
      dailyWithdrawalLimit: 100000,
      monthlyWithdrawalLimit: 500000,
      isVerified: true,
      verificationLevel: 'INTERMEDIATE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    message: 'Wallet retrieved successfully'
  };
}

function handleWalletTransactionsMock(params: URLSearchParams) {
  const page = parseInt(params.get('page') || '1');
  const limit = parseInt(params.get('limit') || '20');
  
  const mockTransactions = [
    {
      id: 'txn-1',
      walletId: 'wallet-1',
      amount: 25000,
      currency: 'NGN',
      type: 'JOB_PAYMENT',
      description: 'Payment for vehicle diagnostics job',
      status: 'COMPLETED',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      referenceId: 'job-123',
      referenceType: 'JOB',
      fee: 1250,
      netAmount: 23750,
      metadata: { jobId: 'job-123', clientName: 'John Doe' }
    },
    {
      id: 'txn-2',
      walletId: 'wallet-1',
      amount: 15000,
      currency: 'NGN',
      type: 'ESCROW_RELEASE',
      description: 'Escrow release for brake repair',
      status: 'COMPLETED',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      referenceId: 'job-456',
      referenceType: 'JOB',
      fee: 750,
      netAmount: 14250,
      metadata: { jobId: 'job-456', clientName: 'Jane Smith' }
    },
    {
      id: 'txn-3',
      walletId: 'wallet-1',
      amount: 100,
      currency: 'NGN',
      type: 'DEBIT_WITHDRAWAL',
      description: 'Withdrawal to bank account',
      status: 'COMPLETED',
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      referenceId: 'wd-1',
      referenceType: 'WITHDRAWAL',
      fee: 0,
      netAmount: 100,
      metadata: { withdrawalId: 'wd-1' }
    },
    {
      id: 'txn-4',
      walletId: 'wallet-1',
      amount: 30000,
      currency: 'NGN',
      type: 'JOB_PAYMENT',
      description: 'Payment for engine overhaul',
      status: 'PENDING',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      referenceId: 'job-789',
      referenceType: 'JOB',
      fee: 1500,
      netAmount: 28500,
      metadata: { jobId: 'job-789', clientName: 'Mike Johnson' }
    },
    {
      id: 'txn-5',
      walletId: 'wallet-1',
      amount: 500,
      currency: 'NGN',
      type: 'DEBIT_PLATFORM_FEE',
      description: 'Platform commission fee',
      status: 'COMPLETED',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      referenceId: 'job-123',
      referenceType: 'JOB',
      fee: 0,
      netAmount: 500,
      metadata: { jobId: 'job-123', feeType: 'platform' }
    }
  ];

  // Simple pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedTransactions = mockTransactions.slice(startIndex, endIndex);

  return {
    success: true,
    data: {
      transactions: paginatedTransactions,
      pagination: {
        page,
        limit,
        total: mockTransactions.length,
        totalPages: Math.ceil(mockTransactions.length / limit),
        hasNext: endIndex < mockTransactions.length,
        hasPrev: page > 1
      }
    },
    message: 'Wallet transactions retrieved successfully'
  };
}

function handleWalletWithdrawalsMock(params: URLSearchParams) {
  const page = parseInt(params.get('page') || '1');
  const limit = parseInt(params.get('limit') || '20');
  
  const mockWithdrawals = [
    {
      id: 'wd-1',
      walletId: 'wallet-1',
      userId: 'user-1',
      amount: 25000,
      currency: 'NGN',
      bankName: 'First Bank',
      accountNumber: '1234567890',
      accountName: 'John Doe',
      bankCode: '011',
      status: 'COMPLETED',
      requestedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      processedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      processingFee: 100,
      netAmount: 24900,
      providerReference: 'TXN-WD-001'
    },
    {
      id: 'wd-2',
      walletId: 'wallet-1',
      userId: 'user-1',
      amount: 15000,
      currency: 'NGN',
      bankName: 'Guaranty Trust Bank',
      accountNumber: '0987654321',
      accountName: 'John Doe',
      bankCode: '058',
      status: 'PROCESSING',
      requestedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      processedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      processingFee: 75,
      netAmount: 14925,
      providerReference: 'TXN-WD-002'
    },
    {
      id: 'wd-3',
      walletId: 'wallet-1',
      userId: 'user-1',
      amount: 10000,
      currency: 'NGN',
      bankName: 'Access Bank',
      accountNumber: '1122334455',
      accountName: 'John Doe',
      bankCode: '044',
      status: 'PENDING',
      requestedAt: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000).toISOString(),
      processingFee: 50,
      netAmount: 9950
    },
    {
      id: 'wd-4',
      walletId: 'wallet-1',
      userId: 'user-1',
      amount: 8000,
      currency: 'NGN',
      bankName: 'United Bank for Africa',
      accountNumber: '5566778899',
      accountName: 'John Doe',
      bankCode: '033',
      status: 'FAILED',
      requestedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      failedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      processingFee: 50,
      netAmount: 7950,
      failureReason: 'Invalid account number'
    }
  ];

  // Simple pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedWithdrawals = mockWithdrawals.slice(startIndex, endIndex);

  return {
    success: true,
    data: {
      withdrawals: paginatedWithdrawals,
      pagination: {
        page,
        limit,
        total: mockWithdrawals.length,
        totalPages: Math.ceil(mockWithdrawals.length / limit),
        hasNext: endIndex < mockWithdrawals.length,
        hasPrev: page > 1
      }
    },
    message: 'Withdrawal history retrieved successfully'
  };
}

function handleWalletWithdrawMock(method: string, body: any) {
  if (method === 'POST') {
    // Simulate validation
    if (!body.amount || body.amount < 1000) {
      return {
        success: false,
        data: null,
        message: 'Minimum withdrawal amount is ₦1,000'
      };
    }

    if (!body.bankCode || !body.accountNumber || !body.accountName) {
      return {
        success: false,
        data: null,
        message: 'Bank details are required'
      };
    }

    if (!body.pin || body.pin.length !== 4) {
      return {
        success: false,
        data: null,
        message: 'Valid 4-digit PIN is required'
      };
    }

    // Map bankCode to bankName
    const bankNames: Record<string, string> = {
      '011': 'First Bank of Nigeria',
      '058': 'Guaranty Trust Bank',
      '033': 'United Bank for Africa',
      '044': 'Access Bank',
      '221': 'Stanbic IBTC Bank',
      '070': 'Fidelity Bank',
      '035': 'Wema Bank',
      '232': 'Sterling Bank',
      '032': 'Union Bank',
      '215': 'Unity Bank',
      '057': 'Zenith Bank',
      '076': 'Polaris Bank'
    };

    const processingFee = Math.max(body.amount * 0.005, 50); // 0.5% or minimum ₦50

    const mockWithdrawal = {
      id: `wd-mock-${Date.now()}`,
      walletId: 'wallet-1',
      userId: 'user-1',
      amount: body.amount,
      currency: 'NGN',
      bankName: bankNames[body.bankCode] || 'Unknown Bank',
      accountNumber: body.accountNumber,
      accountName: body.accountName,
      bankCode: body.bankCode,
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
      processingFee: Math.round(processingFee),
      netAmount: body.amount - Math.round(processingFee)
    };

    console.log('🧪 Mock: Withdrawal requested:', mockWithdrawal);

    return {
      success: true,
      data: mockWithdrawal,
      message: 'Withdrawal request submitted successfully. Processing time: 1-3 business days.'
    };
  }

  return {
    success: false,
    data: null,
    message: 'Method not supported for wallet withdrawal'
  };
}
