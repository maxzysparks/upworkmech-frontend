// ================== IDENTITY VERIFICATION & TRUST SYSTEM TYPES ==================

/**
 * Document types for verification
 */
export type DocumentType = 
  | 'NATIONAL_ID'
  | 'INTERNATIONAL_PASSPORT'
  | 'DRIVERS_LICENSE'
  | 'VOTERS_CARD'
  | 'PROFESSIONAL_LICENSE'
  | 'CERTIFICATION'
  | 'TAX_ID'
  | 'BUSINESS_REGISTRATION';

/**
 * Verification status enumeration
 */
export type VerificationStatus = 
  | 'PENDING'
  | 'IN_REVIEW'
  | 'IN_PROGRESS'
  | 'APPROVED'
  | 'VERIFIED'
  | 'REJECTED'
  | 'FAILED'
  | 'FLAGGED'
  | 'EXPIRED'
  | 'AWAITING_MICRO_DEPOSIT'
  | 'REQUIRES_RESUBMISSION';

/**
 * Background check types
 */
export type BackgroundCheckType = 
  | 'CRIMINAL_RECORD'
  | 'PROFESSIONAL_HISTORY'
  | 'EMPLOYMENT_VERIFICATION'
  | 'EDUCATION_VERIFICATION'
  | 'REFERENCE_CHECK'
  | 'CREDIT_CHECK';

/**
 * Trust score levels
 */
export type TrustLevel = 
  | 'UNVERIFIED'
  | 'BASIC'
  | 'VERIFIED'
  | 'TRUSTED'
  | 'ELITE';

/**
 * Badge categories
 */
export type BadgeCategory = 
  | 'IDENTITY'
  | 'SKILL'
  | 'PROFESSIONAL'
  | 'EDUCATION'
  | 'ACHIEVEMENT'
  | 'COMPLIANCE';

// ================== DOCUMENT VERIFICATION ==================

/**
 * Document verification interface
 */
export interface DocumentVerification {
  id: string;
  userId: string;
  documentType: DocumentType;
  documentNumber: string;
  documentImages: string[]; // URLs to uploaded images
  extractedData: {
    fullName?: string;
    dateOfBirth?: string;
    address?: string;
    issueDate?: string;
    expiryDate?: string;
    issuingAuthority?: string;
  };
  verificationStatus: VerificationStatus;
  verifiedBy?: string; // Admin/system that verified
  verifiedAt?: string;
  rejectionReason?: string;
  confidenceScore?: number; // AI confidence score (0-100)
  flags: VerificationFlag[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Document upload interface for API calls
 */
export interface DocumentUpload {
  id: string;
  documentType: DocumentType;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  status: VerificationStatus;
  uploadedAt: string;
  rejectionReason?: string;
}

/**
 * Verification flags for document review
 */
export interface VerificationFlag {
  type: 'IMAGE_QUALITY' | 'DOCUMENT_MISMATCH' | 'EXPIRED' | 'SUSPICIOUS' | 'MISSING_INFO';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
  autoDetected: boolean;
}

// ================== BACKGROUND CHECKS ==================

/**
 * Background check interface
 */
export interface BackgroundCheck {
  id: string;
  userId: string;
  checkType: BackgroundCheckType;
  provider: string; // Third-party provider (e.g., "Sterling", "Checkr")
  requestedAt: string;
  initiatedAt: string;
  completedAt?: string;
  expectedCompletionDate?: string;
  status: VerificationStatus;
  result: BackgroundCheckResult;
  validUntil?: string;
  cost: number;
  currency: string;
  reportUrl?: string;
  findings?: BackgroundFinding[];
  verificationScore?: number;
  notes?: string;
}

/**
 * Background check result
 */
export interface BackgroundCheckResult {
  overall: 'CLEAR' | 'CONSIDER' | 'DISQUALIFIED';
  details: {
    criminalRecord?: {
      found: boolean;
      records?: CriminalRecord[];
    };
    employmentHistory?: EmploymentRecord[];
    educationHistory?: EducationRecord[];
    references?: ReferenceCheck[];
    creditScore?: {
      score: number;
      rating: string;
      lastUpdated: string;
    };
  };
  reportUrl?: string;
}

/**
 * Criminal record entry
 */
export interface CriminalRecord {
  type: string;
  date: string;
  location: string;
  disposition: string;
  severity: 'MISDEMEANOR' | 'FELONY' | 'INFRACTION';
}

/**
 * Employment record entry
 */
export interface EmploymentRecord {
  company: string;
  position: string;
  startDate: string;
  endDate?: string;
  verified: boolean;
  reasonForLeaving?: string;
}

/**
 * Education record entry
 */
export interface EducationRecord {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  graduationDate: string;
  verified: boolean;
  gpa?: number;
}

/**
 * Reference check result
 */
export interface ReferenceCheck {
  name: string;
  relationship: string;
  company?: string;
  contactMethod: string;
  verified: boolean;
  rating: number; // 1-5
  comments?: string;
}

/**
 * Background check finding
 */
export interface BackgroundFinding {
  type: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  verified: boolean;
  date?: string;
  source?: string;
}

// ================== BANK ACCOUNT VERIFICATION ==================

/**
 * Bank account verification interface
 */
export interface BankAccountVerification {
  id: string;
  userId: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  bankCode: string;
  accountType: 'SAVINGS' | 'CURRENT' | 'DOMICILIARY';
  verificationMethod: 'MICRO_DEPOSIT' | 'INSTANT' | 'PLAID' | 'PAYSTACK';
  status: VerificationStatus;
  verifiedAt?: string;
  microDepositAmounts?: number[]; // For micro-deposit verification
  verificationCode?: string;
  attempts: number;
  maxAttempts: number;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

// ================== PHONE/SMS VERIFICATION ==================

/**
 * Phone verification interface
 */
export interface PhoneVerification {
  id: string;
  userId: string;
  phoneNumber: string;
  countryCode: string;
  verificationCode: string;
  codeExpiresAt: string;
  status: VerificationStatus;
  verifiedAt?: string;
  lastAttemptAt?: string;
  attempts: number;
  maxAttempts: number;
  attemptCount?: number;
  verificationMethod?: 'SMS' | 'VOICE' | 'WHATSAPP';
  provider: 'TWILIO' | 'AWS_SNS' | 'TERMII' | 'INFOBIP';
  createdAt: string;
  updatedAt: string;
}

// ================== BADGE SYSTEM ==================

/**
 * Badge interface
 */
export interface Badge {
  id: string;
  name: string;
  description: string;
  category: BadgeCategory;
  icon: string;
  color: string;
  criteria: BadgeCriteria;
  value: number; // Points or score value
  rarity: 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
  isActive: boolean;
  createdAt: string;
}

/**
 * Badge criteria for earning
 */
export interface BadgeCriteria {
  type: 'VERIFICATION' | 'SKILL_TEST' | 'EXPERIENCE' | 'RATING' | 'JOBS_COMPLETED';
  requirements: {
    minRating?: number;
    minJobsCompleted?: number;
    skillTestScore?: number;
    verificationTypes?: DocumentType[];
    experienceYears?: number;
    specializations?: string[];
  };
}

/**
 * User badge (earned badge)
 */
export interface UserBadge {
  id: string;
  userId: string;
  badgeId: string;
  badge: Badge;
  earnedAt: string;
  verifiedBy?: string;
  expiresAt?: string;
  isVisible: boolean;
  metadata?: {
    score?: number;
    certificateUrl?: string;
    testResults?: any;
  };
}

// ================== TRUST SCORE SYSTEM ==================

/**
 * Trust score interface
 */
export interface TrustScore {
  id: string;
  userId: string;
  overall: number; // 0-100
  level: TrustLevel;
  components: TrustScoreComponents;
  history: TrustScoreHistoryEntry[];
  lastCalculated: string;
  factors: TrustFactor[];
}

/**
 * Trust score components breakdown
 */
export interface TrustScoreComponents {
  identity: number; // 0-25 (ID verification, phone, etc.)
  professional: number; // 0-25 (background checks, licenses)
  financial: number; // 0-15 (bank verification, payment history)
  reputation: number; // 0-20 (ratings, reviews, badges)
  activity: number; // 0-15 (platform activity, job completion)
}

/**
 * Trust score history entry
 */
export interface TrustScoreHistoryEntry {
  date: string;
  score: number;
  level: TrustLevel;
  changeReason: string;
  delta: number;
}

/**
 * Trust factors affecting score
 */
export interface TrustFactor {
  type: string;
  description: string;
  impact: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  weight: number;
  value: number;
  lastUpdated: string;
}

// ================== VERIFICATION PROCESS ==================

/**
 * Verification process interface
 */
export interface VerificationProcess {
  id: string;
  userId: string;
  processType: 'FULL_VERIFICATION' | 'IDENTITY_ONLY' | 'PROFESSIONAL_ONLY' | 'FINANCIAL_ONLY';
  steps: VerificationStep[];
  currentStep: number;
  status: VerificationStatus;
  completedAt?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Individual verification step
 */
export interface VerificationStep {
  id: string;
  type: 'DOCUMENT_UPLOAD' | 'BACKGROUND_CHECK' | 'BANK_VERIFICATION' | 'PHONE_VERIFICATION' | 'SKILL_TEST';
  title: string;
  description: string;
  status: VerificationStatus;
  required: boolean;
  order: number;
  estimatedTime: string;
  instructions: string[];
  completedAt?: string;
  data?: any; // Step-specific data
}

// ================== API RESPONSES ==================

/**
 * Verification API response wrapper
 */
export interface VerificationApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errorCode?: string;
}

/**
 * Document upload response
 */
export interface DocumentUploadResponse {
  documentId: string;
  uploadUrls: string[];
  extractedData?: any;
  flags: VerificationFlag[];
  nextSteps: string[];
}

/**
 * Verification summary for user profile
 */
export interface VerificationSummary {
  userId: string;
  trustScore: TrustScore;
  verifiedDocuments: DocumentVerification[];
  completedBackgroundChecks: BackgroundCheck[];
  bankAccountVerified: boolean;
  phoneVerified: boolean;
  badges: UserBadge[];
  verificationLevel: TrustLevel;
  completionPercentage: number;
  nextRecommendedStep?: VerificationStep;
}

// ================== VERIFICATION SETTINGS ==================

/**
 * Platform verification settings
 */
export interface VerificationSettings {
  documentVerification: {
    enabled: boolean;
    requiredDocuments: DocumentType[];
    autoApprovalThreshold: number;
    maxRetries: number;
  };
  backgroundChecks: {
    enabled: boolean;
    requiredChecks: BackgroundCheckType[];
    providers: string[];
    autoOrderThreshold: number;
  };
  bankVerification: {
    enabled: boolean;
    methods: string[];
    maxAttempts: number;
  };
  phoneVerification: {
    enabled: boolean;
    providers: string[];
    codeLength: number;
    codeExpiry: number;
    maxAttempts: number;
  };
  trustScore: {
    enabled: boolean;
    minScoreForPlatform: number;
    recalculationInterval: number;
    componentWeights: TrustScoreComponents;
  };
}
