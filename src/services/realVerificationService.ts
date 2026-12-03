/**
 * Real Verification Service Implementation
 * Replaces mock data with actual verification APIs and logic
 */

import { 
  DocumentVerification, 
  BankAccountVerification, 
  PhoneVerification, 
  TrustScore,
  DocumentType,
  TrustLevel
} from '../types/verification';

// Real API configuration
const VERIFICATION_CONFIG = {
  // Document verification using a service like Jumio, Onfido, or similar
  DOCUMENT_API_URL: process.env.REACT_APP_DOCUMENT_VERIFY_URL || 'https://api.onfido.com/v3',
  DOCUMENT_API_KEY: process.env.REACT_APP_DOCUMENT_API_KEY || '',
  
  // Background check using services like Checkr, HireRight
  BACKGROUND_API_URL: process.env.REACT_APP_BACKGROUND_CHECK_URL || 'https://api.checkr.com/v1',
  BACKGROUND_API_KEY: process.env.REACT_APP_BACKGROUND_API_KEY || '',
  
  // Phone verification using Twilio, MessageBird, etc.
  SMS_API_URL: process.env.REACT_APP_SMS_API_URL || 'https://api.twilio.com/2010-04-01',
  SMS_API_KEY: process.env.REACT_APP_SMS_API_KEY || '',
  SMS_API_SECRET: process.env.REACT_APP_SMS_API_SECRET || '',
  
  // Bank verification using Plaid, Yodlee, etc.
  BANK_API_URL: process.env.REACT_APP_BANK_API_URL || 'https://production.plaid.com',
  BANK_API_KEY: process.env.REACT_APP_BANK_API_KEY || '',
  
  // Our backend API
  BACKEND_API_URL: process.env.REACT_APP_API_URL || 'http://localhost:3001/api'
};

/**
 * Document Verification Implementation
 * Integrates with real document verification services
 */
export class DocumentVerificationService {
  private apiKey: string;
  private apiUrl: string;

  constructor() {
    this.apiKey = VERIFICATION_CONFIG.DOCUMENT_API_KEY;
    this.apiUrl = VERIFICATION_CONFIG.DOCUMENT_API_URL;
  }

  /**
   * Upload and verify document using OCR and AI verification
   */
  async verifyDocument(file: File, documentType: DocumentType): Promise<DocumentVerification> {
    try {
      // Step 1: Upload document for processing
      const uploadResult = await this.uploadDocument(file);
      
      // Step 2: Extract document data using OCR
      const extractionResult = await this.extractDocumentData(uploadResult.documentId, documentType);
      
      // Step 3: Verify document authenticity
      const verificationResult = await this.authenticateDocument(uploadResult.documentId);
      
      // Step 4: Store results in our backend
      const documentVerification: DocumentVerification = {
        id: uploadResult.documentId,
        userId: this.getCurrentUserId(),
        documentType,
        documentNumber: extractionResult.documentNumber,
        documentImages: [uploadResult.secureUrl],
        extractedData: {
          fullName: extractionResult.fullName,
          dateOfBirth: extractionResult.dateOfBirth,
          address: extractionResult.address,
          issueDate: extractionResult.issueDate,
          expiryDate: extractionResult.expiryDate,
          issuingAuthority: extractionResult.issuingAuthority
        },
        verificationStatus: verificationResult.isAuthentic ? 'VERIFIED' : 'REJECTED',
        verifiedAt: new Date().toISOString(),
        confidenceScore: verificationResult.confidence,
        flags: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Save to backend
      await this.saveDocumentVerification(documentVerification);
      
      return documentVerification;
    } catch (error: any) {
      console.error('Document verification failed:', error);
      throw new Error(`Document verification failed: ${error?.message || 'Unknown error'}`);
    }
  }

  private async uploadDocument(file: File): Promise<{documentId: string, secureUrl: string}> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'document');

    const response = await fetch(`${this.apiUrl}/documents`, {
      method: 'POST',
      headers: {
        'Authorization': `Token token=${this.apiKey}`,
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error('Document upload failed');
    }

    return await response.json();
  }

  private async extractDocumentData(documentId: string, documentType: DocumentType) {
    const response = await fetch(`${this.apiUrl}/documents/${documentId}/extract`, {
      method: 'POST',
      headers: {
        'Authorization': `Token token=${this.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ document_type: documentType.toLowerCase() })
    });

    if (!response.ok) {
      throw new Error('Document data extraction failed');
    }

    return await response.json();
  }

  private async authenticateDocument(documentId: string) {
    const response = await fetch(`${this.apiUrl}/documents/${documentId}/authenticate`, {
      method: 'POST',
      headers: {
        'Authorization': `Token token=${this.apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Document authentication failed');
    }

    return await response.json();
  }

  private async saveDocumentVerification(verification: DocumentVerification) {
    const response = await fetch(`${VERIFICATION_CONFIG.BACKEND_API_URL}/verification/documents`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(verification)
    });

    if (!response.ok) {
      throw new Error('Failed to save document verification');
    }

    return await response.json();
  }

  private getCurrentUserId(): string {
    // Get current user ID from auth context or localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.id || '';
  }

  private getAuthToken(): string {
    return localStorage.getItem('auth_token') || '';
  }
}

/**
 * Phone Verification Service
 * Real SMS verification implementation
 */
export class PhoneVerificationService {
  private twilioSid: string;
  private twilioToken: string;
  private serviceSid: string;

  constructor() {
    this.twilioSid = VERIFICATION_CONFIG.SMS_API_KEY;
    this.twilioToken = VERIFICATION_CONFIG.SMS_API_SECRET;
    this.serviceSid = process.env.REACT_APP_TWILIO_VERIFY_SERVICE_SID || '';
  }

  /**
   * Send SMS verification code
   */
  async sendVerificationCode(phoneNumber: string): Promise<{success: boolean, verificationSid: string}> {
    try {
      const response = await fetch(`https://verify.twilio.com/v2/Services/${this.serviceSid}/Verifications`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${btoa(`${this.twilioSid}:${this.twilioToken}`)}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          'To': phoneNumber,
          'Channel': 'sms'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send verification code');
      }

      const result = await response.json();
      return {
        success: true,
        verificationSid: result.sid
      };
    } catch (error: any) {
      console.error('SMS verification failed:', error);
      throw new Error(`SMS verification failed: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Verify SMS code
   */
  async verifyCode(phoneNumber: string, code: string): Promise<PhoneVerification> {
    try {
      const response = await fetch(`https://verify.twilio.com/v2/Services/${this.serviceSid}/VerificationCheck`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${btoa(`${this.twilioSid}:${this.twilioToken}`)}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          'To': phoneNumber,
          'Code': code
        })
      });

      if (!response.ok) {
        throw new Error('Code verification failed');
      }

      const result = await response.json();
      
      if (result.status === 'approved') {
        const phoneVerification: PhoneVerification = {
          id: result.sid,
          userId: this.getCurrentUserId(),
          phoneNumber,
          countryCode: result.lookup?.country_code || '',
          verificationCode: '', // Don't store the actual code for security
          codeExpiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 minutes
          status: 'VERIFIED',
          verifiedAt: new Date().toISOString(),
          lastAttemptAt: new Date().toISOString(),
          attempts: 1,
          maxAttempts: 3,
          attemptCount: 1,
          verificationMethod: 'SMS',
          provider: 'TWILIO',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        // Save to backend
        await this.savePhoneVerification(phoneVerification);
        return phoneVerification;
      } else {
        throw new Error('Invalid verification code');
      }
    } catch (error: any) {
      console.error('Code verification failed:', error);
      throw new Error(`Code verification failed: ${error?.message || 'Unknown error'}`);
    }
  }

  private async savePhoneVerification(verification: PhoneVerification) {
    const response = await fetch(`${VERIFICATION_CONFIG.BACKEND_API_URL}/verification/phone`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(verification)
    });

    if (!response.ok) {
      throw new Error('Failed to save phone verification');
    }

    return await response.json();
  }

  private getCurrentUserId(): string {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.id || '';
  }

  private getAuthToken(): string {
    return localStorage.getItem('auth_token') || '';
  }
}

/**
 * Bank Account Verification Service
 * Real bank verification using Plaid or similar
 */
export class BankVerificationService {
  private plaidClientId: string;
  private plaidSecret: string;
  private plaidEnv: string;

  constructor() {
    this.plaidClientId = VERIFICATION_CONFIG.BANK_API_KEY;
    this.plaidSecret = process.env.REACT_APP_PLAID_SECRET || '';
    this.plaidEnv = process.env.REACT_APP_PLAID_ENV || 'sandbox';
  }

  /**
   * Create Plaid Link token for bank connection
   */
  async createLinkToken(userId: string): Promise<{linkToken: string}> {
    const response = await fetch(`${VERIFICATION_CONFIG.BANK_API_URL}/link/token/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        client_id: this.plaidClientId,
        secret: this.plaidSecret,
        client_name: 'UpworkMech Platform',
        country_codes: ['US', 'CA', 'GB', 'NG'], // Add your supported countries
        language: 'en',
        user: {
          client_user_id: userId
        },
        products: ['auth', 'identity']
      })
    });

    if (!response.ok) {
      throw new Error('Failed to create link token');
    }

    const result = await response.json();
    return { linkToken: result.link_token };
  }

  /**
   * Exchange public token for access token and verify bank account
   */
  async verifyBankAccount(publicToken: string): Promise<BankAccountVerification> {
    try {
      // Exchange public token for access token
      const tokenResponse = await fetch(`${VERIFICATION_CONFIG.BANK_API_URL}/link/token/exchange`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          client_id: this.plaidClientId,
          secret: this.plaidSecret,
          public_token: publicToken
        })
      });

      if (!tokenResponse.ok) {
        throw new Error('Token exchange failed');
      }

      const tokenResult = await tokenResponse.json();
      const accessToken = tokenResult.access_token;

      // Get account information
      const accountsResponse = await fetch(`${VERIFICATION_CONFIG.BANK_API_URL}/accounts/get`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          client_id: this.plaidClientId,
          secret: this.plaidSecret,
          access_token: accessToken
        })
      });

      if (!accountsResponse.ok) {
        throw new Error('Failed to get account information');
      }

      const accountsResult = await accountsResponse.json();
      const account = accountsResult.accounts[0]; // Use primary account

      // Get identity information
      const identityResponse = await fetch(`${VERIFICATION_CONFIG.BANK_API_URL}/identity/get`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          client_id: this.plaidClientId,
          secret: this.plaidSecret,
          access_token: accessToken
        })
      });

      const identityResult = await identityResponse.json();
      const owner = identityResult.accounts[0]?.owners[0];

      const bankVerification: BankAccountVerification = {
        id: `bank_${Date.now()}`,
        userId: this.getCurrentUserId(),
        bankName: account.name,
        accountType: account.type.toUpperCase() as 'SAVINGS' | 'CURRENT' | 'DOMICILIARY',
        accountNumber: account.mask, // Last 4 digits only for security
        accountName: owner?.names[0] || '',
        bankCode: account.account_id, // Use Plaid account ID as bank code
        verificationMethod: 'PLAID',
        status: 'VERIFIED',
        verifiedAt: new Date().toISOString(),
        attempts: 1,
        maxAttempts: 3,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Save to backend
      await this.saveBankVerification(bankVerification);
      return bankVerification;

    } catch (error: any) {
      console.error('Bank verification failed:', error);
      throw new Error(`Bank verification failed: ${error?.message || 'Unknown error'}`);
    }
  }

  private async saveBankVerification(verification: BankAccountVerification) {
    const response = await fetch(`${VERIFICATION_CONFIG.BACKEND_API_URL}/verification/bank-account`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(verification)
    });

    if (!response.ok) {
      throw new Error('Failed to save bank verification');
    }

    return await response.json();
  }

  private getCurrentUserId(): string {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.id || '';
  }

  private getAuthToken(): string {
    return localStorage.getItem('auth_token') || '';
  }
}

/**
 * Trust Score Calculator
 * Real algorithmic trust scoring system
 */
export class TrustScoreService {
  
  /**
   * Calculate comprehensive trust score based on multiple factors
   */
  async calculateTrustScore(userId: string): Promise<TrustScore> {
    try {
      // Get all verification data
      const [documents, background, bank, phone, badges, reputation] = await Promise.all([
        this.getDocumentVerifications(userId),
        this.getBackgroundChecks(userId),
        this.getBankVerifications(userId),
        this.getPhoneVerifications(userId),
        this.getUserBadges(userId),
        this.getReputationData(userId)
      ]);

      // Calculate component scores
      const identityScore = this.calculateIdentityScore(documents, phone);
      const professionalScore = this.calculateProfessionalScore(badges, background);
      const financialScore = this.calculateFinancialScore(bank);
      const reputationScore = this.calculateReputationScore(reputation);
      const activityScore = this.calculateActivityScore(userId);

      const totalScore = identityScore + professionalScore + financialScore + reputationScore + activityScore;
      const level = this.determineTrustLevel(totalScore) as TrustLevel;

      const trustScore: TrustScore = {
        id: `trust_${userId}_${Date.now()}`,
        userId,
        overall: Math.min(totalScore, 100),
        level,
        components: {
          identity: identityScore,
          professional: professionalScore,
          financial: financialScore,
          reputation: reputationScore,
          activity: activityScore
        },
        history: [],
        lastCalculated: new Date().toISOString(),
        factors: [
          {
            type: 'DOCUMENTS_VERIFIED',
            description: 'Number of verified documents',
            impact: 'POSITIVE',
            weight: 1.0,
            value: documents.length,
            lastUpdated: new Date().toISOString()
          },
          {
            type: 'PHONE_VERIFIED',
            description: 'Phone number verification status',
            impact: 'POSITIVE',
            weight: 1.0,
            value: phone.length > 0 ? 1 : 0,
            lastUpdated: new Date().toISOString()
          },
          {
            type: 'BANK_VERIFIED',
            description: 'Bank account verification status',
            impact: 'POSITIVE',
            weight: 1.0,
            value: bank.length > 0 ? 1 : 0,
            lastUpdated: new Date().toISOString()
          }
        ]
      };

      // Save to backend
      await this.saveTrustScore(trustScore);
      return trustScore;

    } catch (error: any) {
      console.error('Trust score calculation failed:', error);
      throw new Error(`Trust score calculation failed: ${error?.message || 'Unknown error'}`);
    }
  }

  private calculateIdentityScore(documents: any[], phone: any[]): number {
    let score = 0;
    
    // Document verification (15 points max)
    if (documents.some(d => d.documentType === 'NATIONAL_ID' && d.verificationStatus === 'VERIFIED')) {
      score += 10;
    }
    if (documents.some(d => d.documentType === 'INTERNATIONAL_PASSPORT' && d.verificationStatus === 'VERIFIED')) {
      score += 3;
    }
    if (documents.some(d => d.documentType === 'UTILITY_BILL' && d.verificationStatus === 'VERIFIED')) {
      score += 2;
    }

    // Phone verification (10 points max)
    if (phone.some(p => p.verificationStatus === 'VERIFIED')) {
      score += 10;
    }

    return Math.min(score, 25);
  }

  private calculateProfessionalScore(badges: any[], background: any[]): number {
    let score = 0;
    
    // Professional badges (15 points max)
    const verifiedBadges = badges.filter(b => b.verified);
    score += Math.min(verifiedBadges.length * 3, 15);

    // Background check (10 points max)
    if (background.some(bg => bg.status === 'CLEARED')) {
      score += 10;
    }

    return Math.min(score, 25);
  }

  private calculateFinancialScore(bank: any[]): number {
    return bank.length > 0 ? 15 : 0;
  }

  private calculateReputationScore(reputation: any): number {
    let score = 0;
    
    // Rating-based scoring
    if (reputation.averageRating >= 4.8) score += 10;
    else if (reputation.averageRating >= 4.5) score += 8;
    else if (reputation.averageRating >= 4.0) score += 6;
    else if (reputation.averageRating >= 3.5) score += 4;

    // Completed jobs bonus
    if (reputation.completedJobs >= 50) score += 5;
    else if (reputation.completedJobs >= 20) score += 3;
    else if (reputation.completedJobs >= 5) score += 2;

    // Response time bonus
    if (reputation.averageResponseTime <= 60) score += 3; // Under 1 hour
    else if (reputation.averageResponseTime <= 240) score += 2; // Under 4 hours

    // Success rate bonus
    if (reputation.successRate >= 95) score += 2;

    return Math.min(score, 20);
  }

  private calculateActivityScore(userId: string): number {
    // This would integrate with user activity tracking
    // For now, return a base score
    return 10; // Placeholder implementation
  }

  private determineTrustLevel(score: number): string {
    if (score >= 85) return 'ELITE';
    if (score >= 70) return 'TRUSTED';
    if (score >= 50) return 'VERIFIED';
    if (score >= 25) return 'BASIC';
    return 'UNVERIFIED';
  }

  private calculateAccountAge(userId: string): number {
    // Calculate account age in days
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const createdDate = new Date(user.createdAt || Date.now());
    const now = new Date();
    return Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
  }

  // Helper methods for fetching verification data
  private async getDocumentVerifications(userId: string) {
    const response = await fetch(`${VERIFICATION_CONFIG.BACKEND_API_URL}/verification/documents?userId=${userId}`, {
      headers: { 'Authorization': `Bearer ${this.getAuthToken()}` }
    });
    return response.ok ? await response.json() : [];
  }

  private async getBackgroundChecks(userId: string) {
    const response = await fetch(`${VERIFICATION_CONFIG.BACKEND_API_URL}/verification/background-checks?userId=${userId}`, {
      headers: { 'Authorization': `Bearer ${this.getAuthToken()}` }
    });
    return response.ok ? await response.json() : [];
  }

  private async getBankVerifications(userId: string) {
    const response = await fetch(`${VERIFICATION_CONFIG.BACKEND_API_URL}/verification/bank-account?userId=${userId}`, {
      headers: { 'Authorization': `Bearer ${this.getAuthToken()}` }
    });
    return response.ok ? await response.json() : [];
  }

  private async getPhoneVerifications(userId: string) {
    const response = await fetch(`${VERIFICATION_CONFIG.BACKEND_API_URL}/verification/phone?userId=${userId}`, {
      headers: { 'Authorization': `Bearer ${this.getAuthToken()}` }
    });
    return response.ok ? await response.json() : [];
  }

  private async getUserBadges(userId: string) {
    const response = await fetch(`${VERIFICATION_CONFIG.BACKEND_API_URL}/verification/user-badges?userId=${userId}`, {
      headers: { 'Authorization': `Bearer ${this.getAuthToken()}` }
    });
    return response.ok ? await response.json() : [];
  }

  private async getReputationData(userId: string) {
    const response = await fetch(`${VERIFICATION_CONFIG.BACKEND_API_URL}/users/${userId}/reputation`, {
      headers: { 'Authorization': `Bearer ${this.getAuthToken()}` }
    });
    return response.ok ? await response.json() : {
      averageRating: 0,
      completedJobs: 0,
      averageResponseTime: 999,
      successRate: 0
    };
  }

  private async saveTrustScore(trustScore: TrustScore) {
    const response = await fetch(`${VERIFICATION_CONFIG.BACKEND_API_URL}/verification/trust-score`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getAuthToken()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(trustScore)
    });

    if (!response.ok) {
      throw new Error('Failed to save trust score');
    }

    return await response.json();
  }

  private getAuthToken(): string {
    return localStorage.getItem('auth_token') || '';
  }
}

// Export service instances
export const documentVerificationService = new DocumentVerificationService();
export const phoneVerificationService = new PhoneVerificationService();
export const bankVerificationService = new BankVerificationService();
export const trustScoreService = new TrustScoreService();
