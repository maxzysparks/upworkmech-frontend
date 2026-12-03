// ================== DISPUTE RESOLUTION SYSTEM TYPES ==================

/**
 * Dispute status enumeration
 */
export type DisputeStatus = 
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'MEDIATION_REQUIRED'
  | 'IN_MEDIATION'
  | 'AWAITING_EVIDENCE'
  | 'RESOLVED'
  | 'CLOSED'
  | 'ESCALATED';

/**
 * Dispute types
 */
export type DisputeType = 
  | 'PAYMENT_ISSUE'
  | 'QUALITY_OF_WORK'
  | 'SCOPE_DISAGREEMENT'
  | 'DEADLINE_MISSED'
  | 'COMMUNICATION_BREAKDOWN'
  | 'REFUND_REQUEST'
  | 'CANCELLATION_DISPUTE'
  | 'OTHER';

/**
 * Dispute priority levels
 */
export type DisputePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

/**
 * Dispute resolution outcomes
 */
export type DisputeResolution = 
  | 'REFUND_TO_CLIENT'
  | 'PAYMENT_TO_MECHANIC'
  | 'PARTIAL_REFUND'
  | 'WORK_REVISION_REQUIRED'
  | 'MEDIATION_SETTLEMENT'
  | 'NO_ACTION_REQUIRED'
  | 'CASE_DISMISSED';

/**
 * Evidence types for disputes
 */
export type EvidenceType = 
  | 'IMAGE'
  | 'VIDEO'
  | 'DOCUMENT'
  | 'AUDIO'
  | 'SCREENSHOT'
  | 'INVOICE'
  | 'CONTRACT'
  | 'COMMUNICATION_LOG';

/**
 * Participant roles in dispute
 */
export type DisputeParticipantRole = 
  | 'COMPLAINANT'
  | 'RESPONDENT' 
  | 'MEDIATOR'
  | 'ADMIN'
  | 'WITNESS';

/**
 * Main dispute interface
 */
export interface Dispute {
  id: string;
  caseNumber: string;
  jobId: string;
  escrowId?: string;
  
  // Parties involved
  complainantId: string;
  respondentId: string;
  mediatorId?: string;
  assignedAdminId?: string;
  
  // Dispute details
  type: DisputeType;
  title: string;
  description: string;
  priority: DisputePriority;
  status: DisputeStatus;
  
  // Financial details
  disputedAmount: number;
  currency: string;
  requestedResolution: DisputeResolution;
  actualResolution?: DisputeResolution;
  
  // Timeline
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  dueDate?: string;
  
  // Evidence and communication
  evidence: DisputeEvidence[];
  messages: DisputeMessage[];
  timeline: DisputeTimelineEvent[];
  
  // Resolution details
  resolutionSummary?: string;
  resolutionAmount?: number;
  appealDeadline?: string;
  canAppeal: boolean;
  
  // Metadata
  tags: string[];
  isEscalated: boolean;
  escalationReason?: string;
  satisfactionRating?: number;
}

/**
 * Evidence uploaded for disputes
 */
export interface DisputeEvidence {
  id: string;
  disputeId: string;
  uploadedBy: string;
  uploaderRole: DisputeParticipantRole;
  
  // File details
  type: EvidenceType;
  fileName: string;
  originalFileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  thumbnailUrl?: string;
  
  // Description and metadata
  title: string;
  description?: string;
  relevantToClause?: string;
  timestamp?: string;
  geoLocation?: string;
  
  // Verification
  isVerified: boolean;
  verifiedBy?: string;
  verificationNotes?: string;
  
  // Timestamps
  uploadedAt: string;
  reviewedAt?: string;
}

/**
 * Messages within dispute conversation
 */
export interface DisputeMessage {
  id: string;
  disputeId: string;
  senderId: string;
  senderRole: DisputeParticipantRole;
  
  // Message content
  content: string;
  messageType: 'TEXT' | 'SYSTEM' | 'EVIDENCE_REFERENCE' | 'RESOLUTION_PROPOSAL';
  
  // References
  referencedEvidenceId?: string;
  referencedMessageId?: string;
  
  // Status
  isRead: boolean;
  isImportant: boolean;
  isPrivate: boolean; // Only visible to mediator/admin
  
  // Timestamps
  sentAt: string;
  readAt?: string;
  editedAt?: string;
}

/**
 * Timeline events for dispute tracking
 */
export interface DisputeTimelineEvent {
  id: string;
  disputeId: string;
  
  // Event details
  type: 'CREATED' | 'STATUS_CHANGED' | 'EVIDENCE_ADDED' | 'MESSAGE_SENT' | 
        'MEDIATOR_ASSIGNED' | 'RESOLUTION_PROPOSED' | 'RESOLVED' | 
        'APPEALED' | 'ESCALATED' | 'REFUND_PROCESSED';
  
  title: string;
  description: string;
  
  // Actor
  actorId: string;
  actorRole: DisputeParticipantRole;
  
  // Metadata
  metadata?: Record<string, any>;
  isSystemGenerated: boolean;
  isVisible: boolean; // Whether visible to all parties
  
  // Timestamp
  occurredAt: string;
}

/**
 * Mediation session details
 */
export interface MediationSession {
  id: string;
  disputeId: string;
  mediatorId: string;
  
  // Session details
  scheduledAt: string;
  startedAt?: string;
  endedAt?: string;
  duration?: number; // in minutes
  
  // Participants
  participants: MediationParticipant[];
  
  // Session data
  agenda: string[];
  notes: string;
  agreements: string[];
  nextSteps: string[];
  
  // Outcome
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  outcome?: 'SETTLEMENT_REACHED' | 'NO_AGREEMENT' | 'REQUIRE_MORE_TIME' | 'ESCALATE_TO_ADMIN';
  
  // Recording (if allowed)
  recordingUrl?: string;
  transcriptUrl?: string;
  
  // Follow-up
  followUpRequired: boolean;
  followUpDate?: string;
}

/**
 * Mediation participant
 */
export interface MediationParticipant {
  userId: string;
  role: DisputeParticipantRole;
  joinedAt?: string;
  leftAt?: string;
  wasPresent: boolean;
  notes?: string;
}

/**
 * Dispute filing form data
 */
export interface DisputeFormData {
  jobId: string;
  type: DisputeType;
  title: string;
  description: string;
  priority: DisputePriority;
  requestedResolution: DisputeResolution;
  disputedAmount?: number;
  
  // Initial evidence
  initialEvidence: File[];
  evidenceDescriptions: string[];
}

/**
 * Dispute resolution proposal
 */
export interface ResolutionProposal {
  id: string;
  disputeId: string;
  proposedBy: string;
  proposerRole: DisputeParticipantRole;
  
  // Proposal details
  resolution: DisputeResolution;
  amount?: number;
  description: string;
  terms: string[];
  
  // Response tracking
  acceptedBy: string[];
  rejectedBy: string[];
  requiresAllApproval: boolean;
  
  // Timeline
  proposedAt: string;
  expiresAt?: string;
  respondedAt?: string;
  
  // Status
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'WITHDRAWN';
}

/**
 * Dispute statistics for admin dashboard
 */
export interface DisputeStatistics {
  total: number;
  byStatus: Record<DisputeStatus, number>;
  byType: Record<DisputeType, number>;
  byPriority: Record<DisputePriority, number>;
  
  // Resolution metrics
  averageResolutionTime: number; // in hours
  resolutionRate: number; // percentage
  mediationSuccessRate: number;
  
  // Financial impact
  totalDisputedAmount: number;
  totalResolvedAmount: number;
  refundedAmount: number;
  
  // Trends
  thisMonthTotal: number;
  lastMonthTotal: number;
  trendPercentage: number; // positive = increase, negative = decrease
}

/**
 * Auto-resolution rules for simple disputes
 */
export interface AutoResolutionRule {
  id: string;
  name: string;
  description: string;
  
  // Conditions
  disputeTypes: DisputeType[];
  maxAmount: number;
  requiredEvidence: EvidenceType[];
  timeThreshold: number; // hours since creation
  
  // Action
  resolution: DisputeResolution;
  isActive: boolean;
  
  // Metrics
  timesApplied: number;
  successRate: number;
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

/**
 * Dispute filter options
 */
export interface DisputeFilters {
  status?: DisputeStatus[];
  type?: DisputeType[];
  priority?: DisputePriority[];
  dateRange?: {
    start: string;
    end: string;
  };
  amountRange?: {
    min: number;
    max: number;
  };
  participantId?: string;
  mediatorId?: string;
  isEscalated?: boolean;
  hasUnreadMessages?: boolean;
}

/**
 * Dispute context state
 */
export interface DisputeState {
  disputes: Dispute[];
  currentDispute: Dispute | null;
  mediationSessions: MediationSession[];
  statistics: DisputeStatistics | null;
  isLoading: boolean;
  error: string | null;
}
