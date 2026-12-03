import {
  Dispute,
  DisputeFormData,
  DisputeEvidence,
  DisputeMessage,
  MediationSession,
  ResolutionProposal,
  DisputeStatistics,
  DisputeFilters,
  EvidenceType,
  DisputeStatus
} from '../types/dispute';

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

export class DisputeServiceError extends Error {
  code: number;
  type: string;

  constructor(message: string, code: number = 500, type: string = 'DISPUTE_ERROR') {
    super(message);
    this.name = 'DisputeServiceError';
    this.code = code;
    this.type = type;
  }
}

// ================== UTILITY FUNCTIONS ==================

const createTimeoutPromise = (timeout: number): Promise<never> => {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new DisputeServiceError('Request timeout', 408, 'TIMEOUT'));
    }, timeout);
  });
};

const disputeRequest = async <T>(
  endpoint: string,
  options: RequestInit = {},
  timeout: number = 30000
): Promise<T> => {
  const token = getAuthToken();
  
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    defaultHeaders.Authorization = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const response = await Promise.race([
      fetch(`${API_BASE_URL}${endpoint}`, {
        ...config,
        signal: controller.signal,
      }),
      createTimeoutPromise(timeout),
    ]);

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch {
        // Ignore JSON parsing errors for error responses
      }

      throw new DisputeServiceError(
        errorMessage,
        response.status,
        response.status >= 500 ? 'SERVER_ERROR' : 'CLIENT_ERROR'
      );
    }

    // Handle empty responses
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return {} as T;
    }

    const data = await response.json();
    
    return data;
  } catch (error) {
    // Fall back to mock data if API is not available (development mode)
    if (process.env.NODE_ENV === 'development') {
      // Check for various network/API unavailable errors
      const isNetworkError = 
        (error instanceof TypeError && error.message.includes('fetch')) ||
        (error instanceof DisputeServiceError && (error.code === 404 || error.message.includes('Cannot GET'))) ||
        (error instanceof DOMException && error.name === 'AbortError');
        
      if (isNetworkError) {
        console.log(`[FALLBACK] API unavailable, using mock data for ${endpoint}`);
        return handleMockResponse(endpoint, config.method || 'GET', config.body) as T;
      }
    }
    
    if (error instanceof DisputeServiceError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new DisputeServiceError('Request timeout', 408, 'TIMEOUT');
    }

    throw new DisputeServiceError(
      `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      0,
      'NETWORK_ERROR'
    );
  }
};

// ================== MOCK RESPONSE HANDLER ==================

const handleMockResponse = (endpoint: string, method: string, body: any) => {
  console.log(`[MOCK] ${method} ${endpoint}`, body ? JSON.parse(body) : null);

  // Handle different dispute endpoints
  if (endpoint.includes('/disputes') && endpoint.includes('/evidence')) {
    return handleEvidenceMockResponse(endpoint, method, body);
  } else if (endpoint.includes('/mediation')) {
    return handleMediationMockResponse(endpoint, method, body);
  } else if (endpoint.includes('/disputes')) {
    return handleDisputeMockResponse(endpoint, method, body);
  }

  return {
    success: true,
    data: null,
    message: 'Mock response'
  };
};

const handleDisputeMockResponse = (endpoint: string, method: string, body: any) => {
  const mockDisputes: Dispute[] = [
    {
      id: 'dispute_1',
      caseNumber: 'DSP-2024-001',
      jobId: 'job_1',
      escrowId: 'escrow_1',
      complainantId: 'user_1',
      respondentId: 'user_2',
      type: 'QUALITY_OF_WORK',
      title: 'Work Quality Issues',
      description: 'The mechanic did not complete the work as specified.',
      priority: 'HIGH',
      status: 'UNDER_REVIEW',
      disputedAmount: 50000,
      currency: 'NGN',
      requestedResolution: 'PARTIAL_REFUND',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      evidence: [],
      messages: [],
      timeline: [],
      tags: ['quality', 'incomplete-work'],
      isEscalated: false,
      canAppeal: true
    }
  ];

  if (method === 'GET') {
    if (endpoint.includes('/statistics')) {
      return {
        success: true,
        data: {
          total: 15,
          byStatus: {
            'PENDING': 3,
            'UNDER_REVIEW': 5,
            'IN_MEDIATION': 2,
            'RESOLVED': 5
          },
          byType: {
            'PAYMENT_ISSUE': 6,
            'QUALITY_OF_WORK': 4,
            'DEADLINE_MISSED': 3,
            'OTHER': 2
          },
          averageResolutionTime: 48,
          resolutionRate: 85,
          totalDisputedAmount: 750000,
          thisMonthTotal: 8,
          lastMonthTotal: 7,
          trendPercentage: 14.3
        },
        message: 'Statistics retrieved successfully'
      };
    }
    
    return {
      success: true,
      data: mockDisputes,
      message: 'Disputes retrieved successfully'
    };
  } else if (method === 'POST') {
    const newDispute = {
      id: 'dispute_' + Date.now(),
      caseNumber: 'DSP-2024-' + String(Date.now()).slice(-3),
      ...JSON.parse(body),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      evidence: [],
      messages: [],
      timeline: [],
      isEscalated: false,
      canAppeal: true
    };
    
    return {
      success: true,
      data: newDispute,
      message: 'Dispute created successfully'
    };
  } else if (method === 'PUT' && endpoint.includes('/messages/read')) {
    // Handle mark messages as read
    console.log('[MOCK] Marking messages as read for endpoint:', endpoint);
    return {
      success: true,
      data: { messagesMarked: JSON.parse(body).messageIds?.length || 0 },
      message: 'Messages marked as read successfully'
    };
  } else if (endpoint.includes('/messages') && !endpoint.includes('/read')) {
    // Handle messages endpoint
    const mockMessages = [
      {
        id: 'msg_1',
        disputeId: 'dispute_1',
        senderId: 'user_1',
        senderRole: 'COMPLAINANT',
        content: 'I am filing this dispute because the work was not completed to my satisfaction.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        isRead: true,
        attachments: [],
        type: 'TEXT'
      },
      {
        id: 'msg_2',
        disputeId: 'dispute_1',
        senderId: 'user_2',
        senderRole: 'RESPONDENT',
        content: 'I completed the work as agreed. The issue mentioned was not part of the original scope.',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        isRead: false,
        attachments: [],
        type: 'TEXT'
      },
      {
        id: 'msg_3',
        disputeId: 'dispute_1',
        senderId: 'mediator_1',
        senderRole: 'MEDIATOR',
        content: 'Thank you both for your submissions. I am reviewing the evidence and will schedule a mediation session.',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        isRead: false,
        attachments: [],
        type: 'TEXT'
      }
    ];

    if (method === 'GET') {
      return {
        success: true,
        data: mockMessages,
        message: 'Messages retrieved successfully'
      };
    } else if (method === 'POST') {
      const newMessage = {
        id: 'msg_' + Date.now(),
        disputeId: endpoint.split('/')[2],
        senderId: 'current_user',
        senderRole: 'COMPLAINANT',
        content: JSON.parse(body).content,
        timestamp: new Date().toISOString(),
        isRead: false,
        attachments: [],
        type: 'TEXT'
      };
      return {
        success: true,
        data: newMessage,
        message: 'Message sent successfully'
      };
    }
  }

  return { success: false, message: 'Method not supported' };
};

const handleMediationMockResponse = (endpoint: string, method: string, body: any) => {
  return {
    success: true,
    data: {
      id: 'mediation_1',
      disputeId: 'dispute_1',
      mediatorId: 'mediator_1',
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      status: 'SCHEDULED',
      participants: [],
      agenda: ['Review evidence', 'Discuss resolution options'],
      notes: '',
      agreements: [],
      nextSteps: [],
      followUpRequired: false
    },
    message: 'Mediation session handled successfully'
  };
};

const handleEvidenceMockResponse = (endpoint: string, method: string, body: any) => {
  const mockEvidence = [
    {
      id: 'evidence_1',
      disputeId: 'dispute_1',
      uploadedBy: 'user_1',
      uploaderRole: 'COMPLAINANT',
      type: 'IMAGE',
      fileName: 'work_photo_1.jpg',
      originalFileName: 'before_work.jpg',
      fileSize: 1024000,
      mimeType: 'image/jpeg',
      url: 'https://via.placeholder.com/400x300?text=Before+Work',
      title: 'Before Work Photo',
      description: 'Photo showing the vehicle condition before work started',
      isVerified: true,
      uploadedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'evidence_2',
      disputeId: 'dispute_1',
      uploadedBy: 'user_2',
      uploaderRole: 'RESPONDENT',
      type: 'IMAGE',
      fileName: 'work_photo_2.jpg',
      originalFileName: 'after_work.jpg',
      fileSize: 2048000,
      mimeType: 'image/jpeg',
      url: 'https://via.placeholder.com/400x300?text=After+Work',
      title: 'After Work Photo',
      description: 'Photo showing the completed work',
      isVerified: true,
      uploadedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'evidence_3',
      disputeId: 'dispute_1',
      uploadedBy: 'user_1',
      uploaderRole: 'COMPLAINANT',
      type: 'DOCUMENT',
      fileName: 'invoice.pdf',
      originalFileName: 'service_invoice.pdf',
      fileSize: 512000,
      mimeType: 'application/pdf',
      url: 'https://via.placeholder.com/200x260?text=PDF+Invoice',
      title: 'Service Invoice',
      description: 'Original invoice for the work requested',
      isVerified: false,
      uploadedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
    }
  ];

  if (method === 'GET') {
    return {
      success: true,
      data: mockEvidence,
      message: 'Evidence retrieved successfully'
    };
  } else if (method === 'POST') {
    const newEvidence = {
      id: 'evidence_' + Date.now(),
      disputeId: endpoint.split('/')[2],
      uploadedBy: 'current_user',
      uploaderRole: 'COMPLAINANT',
      type: 'IMAGE',
      fileName: 'new_evidence.jpg',
      originalFileName: 'evidence.jpg',
      fileSize: 1024000,
      mimeType: 'image/jpeg',
      url: 'https://via.placeholder.com/400x300?text=New+Evidence',
      title: 'New Evidence',
      description: 'Additional evidence uploaded',
      isVerified: false,
      uploadedAt: new Date().toISOString()
    };
    return {
      success: true,
      data: newEvidence,
      message: 'Evidence uploaded successfully'
    };
  }

  return {
    success: false,
    message: 'Method not supported'
  };
};

// ================== DISPUTE SERVICE CLASS ==================

export class DisputeService {
  
  // ================== DISPUTE MANAGEMENT ==================

  /**
   * File a new dispute
   */
  static async fileDispute(disputeData: DisputeFormData): Promise<Dispute> {
    try {
      const formData = new FormData();
      
      // Add text fields
      Object.entries(disputeData).forEach(([key, value]) => {
        if (key !== 'initialEvidence' && key !== 'evidenceDescriptions') {
          formData.append(key, String(value));
        }
      });

      // Add evidence files
      disputeData.initialEvidence.forEach((file, index) => {
        formData.append('evidence', file);
        if (disputeData.evidenceDescriptions[index]) {
          formData.append('evidenceDescription', disputeData.evidenceDescriptions[index]);
        }
      });

      const response = await disputeRequest<{success: boolean, data: Dispute, message: string}>(
        '/disputes/file',
        {
          method: 'POST',
          body: formData,
          headers: {} // Let browser set content-type for FormData
        }
      );

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Failed to file dispute', 400, 'FILE_DISPUTE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('File dispute error:', error);
      throw error;
    }
  }

  /**
   * Get user's disputes
   */
  static async getUserDisputes(filters?: DisputeFilters): Promise<Dispute[]> {
    try {
      const queryParams = new URLSearchParams();
      
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            if (Array.isArray(value)) {
              value.forEach(v => queryParams.append(key, String(v)));
            } else if (typeof value === 'object') {
              queryParams.append(key, JSON.stringify(value));
            } else {
              queryParams.append(key, String(value));
            }
          }
        });
      }

      const endpoint = `/disputes${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await disputeRequest<{success: boolean, data: Dispute[], message: string}>(endpoint);

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Failed to fetch disputes', 400, 'FETCH_DISPUTES_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get user disputes error:', error);
      throw error;
    }
  }

  /**
   * Get specific dispute details
   */
  static async getDispute(disputeId: string): Promise<Dispute> {
    try {
      const response = await disputeRequest<{success: boolean, data: Dispute, message: string}>(
        `/disputes/${disputeId}`
      );

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Dispute not found', 404, 'DISPUTE_NOT_FOUND');
      }

      return response.data;
    } catch (error) {
      console.error('Get dispute error:', error);
      throw error;
    }
  }

  /**
   * Update dispute status
   */
  static async updateDisputeStatus(disputeId: string, status: DisputeStatus, notes?: string): Promise<void> {
    try {
      const response = await disputeRequest<{success: boolean, message: string}>(
        `/disputes/${disputeId}/status`,
        {
          method: 'PUT',
          body: JSON.stringify({ status, notes })
        }
      );

      if (!response.success) {
        throw new DisputeServiceError(response.message || 'Failed to update dispute status', 400, 'UPDATE_STATUS_FAILED');
      }
    } catch (error) {
      console.error('Update dispute status error:', error);
      throw error;
    }
  }

  // ================== EVIDENCE MANAGEMENT ==================

  /**
   * Upload evidence for dispute
   */
  static async uploadEvidence(
    disputeId: string, 
    file: File, 
    evidenceType: EvidenceType,
    title: string,
    description?: string
  ): Promise<DisputeEvidence> {
    try {
      const formData = new FormData();
      formData.append('evidence', file);
      formData.append('type', evidenceType);
      formData.append('title', title);
      if (description) {
        formData.append('description', description);
      }

      const response = await disputeRequest<{success: boolean, data: DisputeEvidence, message: string}>(
        `/disputes/${disputeId}/evidence`,
        {
          method: 'POST',
          body: formData,
          headers: {} // Let browser set content-type for FormData
        }
      );

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Failed to upload evidence', 400, 'UPLOAD_EVIDENCE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Upload evidence error:', error);
      throw error;
    }
  }

  /**
   * Get evidence for dispute
   */
  static async getDisputeEvidence(disputeId: string): Promise<DisputeEvidence[]> {
    try {
      const response = await disputeRequest<{success: boolean, data: DisputeEvidence[], message: string}>(
        `/disputes/${disputeId}/evidence`
      );

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Failed to fetch evidence', 400, 'FETCH_EVIDENCE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get dispute evidence error:', error);
      throw error;
    }
  }

  /**
   * Delete evidence
   */
  static async deleteEvidence(evidenceId: string): Promise<void> {
    try {
      const response = await disputeRequest<{success: boolean, message: string}>(
        `/evidence/${evidenceId}`,
        { method: 'DELETE' }
      );

      if (!response.success) {
        throw new DisputeServiceError(response.message || 'Failed to delete evidence', 400, 'DELETE_EVIDENCE_FAILED');
      }
    } catch (error) {
      console.error('Delete evidence error:', error);
      throw error;
    }
  }

  // ================== MESSAGING ==================

  /**
   * Send message in dispute
   */
  static async sendDisputeMessage(
    disputeId: string, 
    content: string, 
    isPrivate: boolean = false,
    referencedEvidenceId?: string
  ): Promise<DisputeMessage> {
    try {
      const response = await disputeRequest<{success: boolean, data: DisputeMessage, message: string}>(
        `/disputes/${disputeId}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ 
            content, 
            isPrivate,
            referencedEvidenceId,
            messageType: referencedEvidenceId ? 'EVIDENCE_REFERENCE' : 'TEXT'
          })
        }
      );

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Failed to send message', 400, 'SEND_MESSAGE_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Send dispute message error:', error);
      throw error;
    }
  }

  /**
   * Get dispute messages
   */
  static async getDisputeMessages(disputeId: string): Promise<DisputeMessage[]> {
    try {
      const response = await disputeRequest<{success: boolean, data: DisputeMessage[], message: string}>(
        `/disputes/${disputeId}/messages`
      );

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Failed to fetch messages', 400, 'FETCH_MESSAGES_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get dispute messages error:', error);
      throw error;
    }
  }

  /**
   * Mark messages as read
   */
  static async markMessagesAsRead(disputeId: string, messageIds: string[]): Promise<void> {
    try {
      const response = await disputeRequest<{success: boolean, message: string}>(
        `/disputes/${disputeId}/messages/read`,
        {
          method: 'PUT',
          body: JSON.stringify({ messageIds })
        }
      );

      if (!response.success) {
        throw new DisputeServiceError(response.message || 'Failed to mark messages as read', 400, 'MARK_READ_FAILED');
      }
    } catch (error) {
      console.error('Mark messages as read error:', error);
      throw error;
    }
  }

  // ================== MEDIATION ==================

  /**
   * Request mediation for dispute
   */
  static async requestMediation(disputeId: string, preferredTime?: string): Promise<MediationSession> {
    try {
      const response = await disputeRequest<{success: boolean, data: MediationSession, message: string}>(
        `/disputes/${disputeId}/mediation/request`,
        {
          method: 'POST',
          body: JSON.stringify({ preferredTime })
        }
      );

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Failed to request mediation', 400, 'REQUEST_MEDIATION_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Request mediation error:', error);
      throw error;
    }
  }

  /**
   * Get mediation sessions for dispute
   */
  static async getMediationSessions(disputeId: string): Promise<MediationSession[]> {
    try {
      const response = await disputeRequest<{success: boolean, data: MediationSession[], message: string}>(
        `/disputes/${disputeId}/mediation`
      );

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Failed to fetch mediation sessions', 400, 'FETCH_MEDIATION_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get mediation sessions error:', error);
      throw error;
    }
  }

  // ================== RESOLUTION PROPOSALS ==================

  /**
   * Submit resolution proposal
   */
  static async submitResolutionProposal(
    disputeId: string,
    proposal: Omit<ResolutionProposal, 'id' | 'disputeId' | 'proposedBy' | 'proposerRole' | 'proposedAt' | 'status' | 'acceptedBy' | 'rejectedBy'>
  ): Promise<ResolutionProposal> {
    try {
      const response = await disputeRequest<{success: boolean, data: ResolutionProposal, message: string}>(
        `/disputes/${disputeId}/proposals`,
        {
          method: 'POST',
          body: JSON.stringify(proposal)
        }
      );

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Failed to submit proposal', 400, 'SUBMIT_PROPOSAL_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Submit resolution proposal error:', error);
      throw error;
    }
  }

  /**
   * Respond to resolution proposal
   */
  static async respondToProposal(proposalId: string, accept: boolean, notes?: string): Promise<void> {
    try {
      const response = await disputeRequest<{success: boolean, message: string}>(
        `/proposals/${proposalId}/respond`,
        {
          method: 'PUT',
          body: JSON.stringify({ accept, notes })
        }
      );

      if (!response.success) {
        throw new DisputeServiceError(response.message || 'Failed to respond to proposal', 400, 'RESPOND_PROPOSAL_FAILED');
      }
    } catch (error) {
      console.error('Respond to proposal error:', error);
      throw error;
    }
  }

  // ================== STATISTICS & ADMIN ==================

  /**
   * Get dispute statistics (admin only)
   */
  static async getDisputeStatistics(): Promise<DisputeStatistics> {
    try {
      const response = await disputeRequest<{success: boolean, data: DisputeStatistics, message: string}>(
        '/disputes/statistics'
      );

      if (!response.success || !response.data) {
        throw new DisputeServiceError(response.message || 'Failed to fetch statistics', 400, 'FETCH_STATISTICS_FAILED');
      }

      return response.data;
    } catch (error) {
      console.error('Get dispute statistics error:', error);
      throw error;
    }
  }

  /**
   * Process refund for resolved dispute
   */
  static async processRefund(disputeId: string, amount: number, reason: string): Promise<void> {
    try {
      const response = await disputeRequest<{success: boolean, message: string}>(
        `/disputes/${disputeId}/refund`,
        {
          method: 'POST',
          body: JSON.stringify({ amount, reason })
        }
      );

      if (!response.success) {
        throw new DisputeServiceError(response.message || 'Failed to process refund', 400, 'PROCESS_REFUND_FAILED');
      }
    } catch (error) {
      console.error('Process refund error:', error);
      throw error;
    }
  }

  /**
   * Escalate dispute to admin
   */
  static async escalateDispute(disputeId: string, reason: string): Promise<void> {
    try {
      const response = await disputeRequest<{success: boolean, message: string}>(
        `/disputes/${disputeId}/escalate`,
        {
          method: 'POST',
          body: JSON.stringify({ reason })
        }
      );

      if (!response.success) {
        throw new DisputeServiceError(response.message || 'Failed to escalate dispute', 400, 'ESCALATE_DISPUTE_FAILED');
      }
    } catch (error) {
      console.error('Escalate dispute error:', error);
      throw error;
    }
  }
}

export default DisputeService;
