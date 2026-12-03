// ================== PAYMENT SYSTEM TYPES ==================

/**
 * Payment providers supported in Nigeria
 */
export type PaymentProvider = 'PAYSTACK' | 'FLUTTERWAVE' | 'BANK_TRANSFER' | 'CARD';

/**
 * Payment status enumeration
 */
export type PaymentStatus = 
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'DISPUTED';

/**
 * Payment method types
 */
export type PaymentMethod = 'CARD' | 'BANK_TRANSFER' | 'USSD' | 'QR_CODE' | 'WALLET';

/**
 * Transaction types
 */
export type TransactionType = 
  | 'JOB_PAYMENT'
  | 'ESCROW_HOLD'
  | 'ESCROW_RELEASE'
  | 'COMMISSION_FEE'
  | 'WITHDRAWAL'
  | 'REFUND'
  | 'TIP';

/**
 * Currency supported (primarily Nigerian Naira)
 */
export type Currency = 'NGN' | 'USD';

// ================== ESCROW SYSTEM TYPES ==================

/**
 * Escrow status for job payments
 */
export type EscrowStatus = 
  | 'PENDING_FUNDING'
  | 'FUNDED'
  | 'IN_DISPUTE'
  | 'RELEASED_TO_MECHANIC'
  | 'REFUNDED_TO_CLIENT'
  | 'PARTIALLY_RELEASED';

/**
 * Escrow account interface
 */
export interface EscrowAccount {
  id: string;
  jobId: string;
  clientId: string;
  mechanicId: string;
  totalAmount: number;
  heldAmount: number;
  releasedAmount: number;
  refundedAmount: number;
  currency: Currency;
  status: EscrowStatus;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
  releaseConditions: EscrowReleaseCondition[];
  transactions: EscrowTransaction[];
}

/**
 * Escrow release conditions
 */
export interface EscrowReleaseCondition {
  id: string;
  type: 'MILESTONE_COMPLETION' | 'TIME_BASED' | 'MANUAL_APPROVAL';
  description: string;
  amount: number;
  percentage: number;
  isCompleted: boolean;
  completedAt?: string;
  approvedBy?: string;
}

/**
 * Escrow transaction record
 */
export interface EscrowTransaction {
  id: string;
  escrowAccountId: string;
  type: 'FUND' | 'RELEASE' | 'REFUND' | 'DISPUTE_HOLD';
  amount: number;
  currency: Currency;
  description: string;
  initiatedBy: string;
  approvedBy?: string;
  createdAt: string;
  paymentId?: string;
}

// ================== PAYMENT INTERFACES ==================

/**
 * Payment information
 */
export interface Payment {
  id: string;
  jobId: string;
  clientId: string;
  mechanicId: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  provider: PaymentProvider;
  method: PaymentMethod;
  type: TransactionType;
  description: string;
  
  // Provider-specific data
  providerTransactionId?: string;
  providerReference?: string;
  providerMetadata?: Record<string, any>;
  
  // Fee breakdown
  platformFee: number;
  paymentGatewayFee: number;
  netAmount: number;
  
  // Timing
  createdAt: string;
  updatedAt: string;
  processedAt?: string;
  failedAt?: string;
  
  // Related records
  escrowAccountId?: string;
  milestoneId?: string;
  invoiceId?: string;
}

/**
 * Payment initiation data
 */
export interface PaymentInitiationData {
  jobId: string;
  amount: number;
  currency: Currency;
  method: PaymentMethod;
  description: string;
  callbackUrl: string;
  metadata?: Record<string, any>;
  splitPayment?: PaymentSplit[];
}

/**
 * Payment split for commission handling
 */
export interface PaymentSplit {
  accountId: string;
  amount: number;
  percentage?: number;
  description: string;
  type: 'PLATFORM_FEE' | 'MECHANIC_PAYMENT' | 'TAX_WITHHOLDING';
}

/**
 * Payment method details
 */
export interface PaymentMethodDetails {
  id: string;
  userId: string;
  type: PaymentMethod;
  provider: PaymentProvider;
  isDefault: boolean;
  isVerified: boolean;
  
  // Card details (masked)
  cardLast4?: string;
  cardBrand?: string;
  cardExpiryMonth?: number;
  cardExpiryYear?: number;
  
  // Bank details
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  bankCode?: string;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
}

// ================== MILESTONE PAYMENT SYSTEM ==================

/**
 * Payment milestone for project-based payments
 */
export interface PaymentMilestone {
  id: string;
  jobId: string;
  escrowAccountId: string;
  title: string;
  description: string;
  amount: number;
  percentage: number;
  dueDate?: string;
  status: MilestoneStatus;
  
  // Requirements for release
  deliverables: string[];
  requiresClientApproval: boolean;
  autoReleaseAfterHours?: number;
  
  // Tracking
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  approvedAt?: string;
  releasedAt?: string;
  
  // Evidence
  workEvidence?: MilestoneEvidence[];
  clientFeedback?: string;
}

/**
 * Milestone status
 */
export type MilestoneStatus = 
  | 'PENDING'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'RELEASED'
  | 'DISPUTED';

/**
 * Milestone evidence (photos, documents, etc.)
 */
export interface MilestoneEvidence {
  id: string;
  milestoneId: string;
  type: 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  url: string;
  fileName: string;
  fileSize: number;
  description?: string;
  uploadedAt: string;
  uploadedBy: string;
}

// ================== INVOICE SYSTEM ==================

/**
 * Invoice for job payments
 */
export interface Invoice {
  id: string;
  invoiceNumber: string;
  jobId: string;
  clientId: string;
  mechanicId: string;
  
  // Invoice details
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  
  // Amounts
  subtotal: number;
  platformFee: number;
  taxAmount: number; // Added for compatibility
  tax: number;
  total: number;
  paidAmount: number;
  remainingAmount: number;
  currency: Currency;
  
  // Line items
  lineItems: InvoiceLineItem[];
  items: InvoiceLineItem[]; // Alias for compatibility
  
  // Payment tracking
  paymentId?: string;
  paidAt?: string;
  
  // Metadata
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Invoice status
 */
export type InvoiceStatus = 
  | 'DRAFT'
  | 'PENDING' // Added for compatibility
  | 'SENT'
  | 'VIEWED'
  | 'PARTIAL'
  | 'PAID'
  | 'OVERDUE'
  | 'CANCELLED';

/**
 * Invoice line item
 */
export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  total: number; // Alias for amount
  category: 'LABOR' | 'PARTS' | 'MATERIALS' | 'DIAGNOSTICS' | 'OTHER';
}

// Type alias for backward compatibility
export type InvoiceItem = InvoiceLineItem;

// ================== WALLET & EARNINGS SYSTEM ==================

/**
 * User wallet for storing earnings
 */
export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  pendingBalance: number;
  totalEarnings: number;
  totalWithdrawn: number;
  currency: Currency;
  
  // Limits and verification
  dailyWithdrawalLimit: number;
  monthlyWithdrawalLimit: number;
  isVerified: boolean;
  verificationLevel: 'BASIC' | 'INTERMEDIATE' | 'ADVANCED';
  
  // Bank details for withdrawals
  defaultWithdrawalMethod?: PaymentMethodDetails;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  lastTransactionAt?: string;
}

/**
 * Wallet transaction
 */
export interface WalletTransaction {
  id: string;
  walletId: string;
  type: WalletTransactionType;
  amount: number;
  currency: Currency;
  balanceBefore: number;
  balanceAfter: number;
  
  // Reference
  referenceId?: string;
  referenceType?: 'JOB' | 'PAYMENT' | 'WITHDRAWAL' | 'REFUND';
  description: string;
  
  // Status
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  
  // Metadata
  metadata?: Record<string, any>;
  createdAt: string;
  processedAt?: string;
}

/**
 * Wallet transaction types
 */
export type WalletTransactionType = 
  | 'CREDIT_JOB_PAYMENT'
  | 'DEBIT_WITHDRAWAL'
  | 'DEBIT_PLATFORM_FEE'
  | 'CREDIT_REFUND'
  | 'CREDIT_TIP'
  | 'DEBIT_CHARGEBACK';

/**
 * Withdrawal request
 */
export interface WithdrawalRequest {
  id: string;
  walletId: string;
  userId: string;
  amount: number;
  currency: Currency;
  
  // Bank details
  bankName: string;
  accountNumber: string;
  accountName: string;
  bankCode: string;
  
  // Status tracking
  status: WithdrawalStatus;
  requestedAt: string;
  processedAt?: string;
  failedAt?: string;
  completedAt?: string;
  
  // Processing details
  processingFee: number;
  netAmount: number;
  providerReference?: string;
  failureReason?: string;
  
  // Approval workflow
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

/**
 * Withdrawal status
 */
export type WithdrawalStatus = 
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REJECTED'
  | 'CANCELLED';

// ================== PLATFORM COMMISSION SYSTEM ==================

/**
 * Commission configuration
 */
export interface CommissionConfig {
  id: string;
  name: string;
  baseCommissionRate: number;
  freelancerTierRates: {
    bronze: number;
    silver: number;
    gold: number;
    platinum: number;
  };
  categoryRates: Record<string, number>;
  minimumCommission: number;
  maximumCommission: number;
  processingFeeRate: number;
  isActive: boolean;
  lastUpdated: Date;
}

/**
 * Commission calculation result
 */
export interface CommissionCalculation {
  originalAmount: number;
  baseAmount: number;
  commissionRate: number;
  commissionAmount: number;
  processingFee: number;
  netAmount: number;
  currency: Currency;
  tier: string;
  breakdown: CommissionBreakdown[];
}

/**
 * Commission breakdown
 */
export interface CommissionBreakdown {
  type: 'PLATFORM_FEE' | 'PAYMENT_PROCESSING' | 'TAX_WITHHOLDING';
  description: string;
  rate: number;
  amount: number;
}

// ================== TAX & COMPLIANCE ==================

/**
 * Tax information for Nigerian compliance
 */
export interface TaxInfo {
  id: string;
  userId: string;
  
  // Tax identification
  tinNumber?: string; // Tax Identification Number
  vatNumber?: string; // VAT registration number
  companyRegistrationNumber?: string;
  
  // Tax rates
  vatRate: number; // Current VAT rate in Nigeria
  withholdingTaxRate: number;
  
  // Compliance status
  isVatRegistered: boolean;
  isTaxExempt: boolean;
  exemptionReason?: string;
  
  // Documents
  taxCertificates: TaxDocument[];
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  verifiedAt?: string;
}

/**
 * Tax document
 */
export interface TaxDocument {
  id: string;
  type: 'TIN_CERTIFICATE' | 'VAT_CERTIFICATE' | 'TAX_CLEARANCE';
  documentUrl: string;
  fileName: string;
  uploadedAt: string;
  verifiedAt?: string;
  expiresAt?: string;
}

// ================== API REQUEST/RESPONSE TYPES ==================

/**
 * Payment API responses
 */
export interface PaymentApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  errorCode?: string;
}

/**
 * Paystack initialization response
 */
export interface PaystackInitResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

/**
 * Payment verification response
 */
export interface PaymentVerificationResponse {
  status: boolean;
  message: string;
  data: {
    id: number;
    domain: string;
    status: string;
    reference: string;
    amount: number;
    message: string;
    gateway_response: string;
    paid_at: string;
    created_at: string;
    channel: string;
    currency: string;
    ip_address: string;
    metadata: Record<string, any>;
    fees_breakdown: any[];
    customer: {
      id: number;
      first_name: string;
      last_name: string;
      email: string;
      phone: string;
    };
    authorization: {
      authorization_code: string;
      bin: string;
      last4: string;
      exp_month: string;
      exp_year: string;
      channel: string;
      card_type: string;
      bank: string;
      country_code: string;
      brand: string;
      reusable: boolean;
      signature: string;
    };
  };
}

// ================== HOOKS AND CONTEXT TYPES ==================

/**
 * Payment context state
 */
export interface PaymentState {
  paymentMethods: PaymentMethodDetails[];
  wallet: Wallet | null;
  transactions: WalletTransaction[];
  pendingPayments: Payment[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Escrow context state
 */
export interface EscrowState {
  escrowAccounts: EscrowAccount[];
  milestones: PaymentMilestone[];
  isLoading: boolean;
  error: string | null;
}

// ================== FORM DATA TYPES ==================

/**
 * Add payment method form data
 */
export interface AddPaymentMethodData {
  type: PaymentMethod;
  provider: PaymentProvider;
  
  // Card data
  cardNumber?: string;
  cardExpiryMonth?: string;
  cardExpiryYear?: string;
  cardCvv?: string;
  cardHolderName?: string;
  
  // Bank data
  bankCode?: string;
  accountNumber?: string;
  accountName?: string;
  
  // Verification
  pin?: string;
  otp?: string;
}

/**
 * Withdrawal form data
 */
export interface WithdrawalFormData {
  amount: number;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  pin: string;
  description?: string;
}

/**
 * Payment form data
 */
export interface PaymentFormData {
  jobId: string;
  amount: number;
  paymentMethodId: string;
  description: string;
  milestones?: {
    title: string;
    description: string;
    amount: number;
    dueDate?: string;
  }[];
}

// Export as named exports only
export {};
