import { useState, useCallback } from 'react';
import { DisputeService } from '../services/disputeService';
import {
  Dispute,
  DisputeFormData,
  DisputeEvidence,
  DisputeMessage,
  MediationSession,
  ResolutionProposal,
  DisputeStatistics,
  DisputeFilters,
  DisputeStatus,
  EvidenceType
} from '../types/dispute';

interface UseDisputeReturn {
  // State
  loading: boolean;
  error: string | null;
  disputes: Dispute[];
  currentDispute: Dispute | null;
  disputeEvidence: DisputeEvidence[];
  disputeMessages: DisputeMessage[];
  mediationSessions: MediationSession[];
  statistics: DisputeStatistics | null;

  // Dispute Management
  fileDispute: (disputeData: DisputeFormData) => Promise<Dispute | null>;
  getUserDisputes: (filters?: DisputeFilters) => Promise<Dispute[]>;
  getDispute: (disputeId: string) => Promise<Dispute | null>;
  updateDisputeStatus: (disputeId: string, status: DisputeStatus, notes?: string) => Promise<boolean>;

  // Evidence Management
  uploadEvidence: (disputeId: string, file: File, type: EvidenceType, title: string, description?: string) => Promise<DisputeEvidence | null>;
  getDisputeEvidence: (disputeId: string) => Promise<DisputeEvidence[]>;
  deleteEvidence: (evidenceId: string) => Promise<boolean>;

  // Messaging
  sendDisputeMessage: (disputeId: string, content: string, isPrivate?: boolean, referencedEvidenceId?: string) => Promise<DisputeMessage | null>;
  getDisputeMessages: (disputeId: string) => Promise<DisputeMessage[]>;
  markMessagesAsRead: (disputeId: string, messageIds: string[]) => Promise<boolean>;

  // Mediation
  requestMediation: (disputeId: string, preferredTime?: string) => Promise<MediationSession | null>;
  getMediationSessions: (disputeId: string) => Promise<MediationSession[]>;

  // Resolution
  submitResolutionProposal: (disputeId: string, proposal: Omit<ResolutionProposal, 'id' | 'disputeId' | 'proposedBy' | 'proposerRole' | 'proposedAt' | 'status' | 'acceptedBy' | 'rejectedBy'>) => Promise<ResolutionProposal | null>;
  respondToProposal: (proposalId: string, accept: boolean, notes?: string) => Promise<boolean>;

  // Admin/Statistics
  getDisputeStatistics: () => Promise<DisputeStatistics | null>;
  processRefund: (disputeId: string, amount: number, reason: string) => Promise<boolean>;
  escalateDispute: (disputeId: string, reason: string) => Promise<boolean>;

  // Utility
  clearError: () => void;
  reset: () => void;
  setCurrentDispute: (dispute: Dispute | null) => void;
}

export const useDispute = (): UseDisputeReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [currentDispute, setCurrentDispute] = useState<Dispute | null>(null);
  const [disputeEvidence, setDisputeEvidence] = useState<DisputeEvidence[]>([]);
  const [disputeMessages, setDisputeMessages] = useState<DisputeMessage[]>([]);
  const [mediationSessions, setMediationSessions] = useState<MediationSession[]>([]);
  const [statistics, setStatistics] = useState<DisputeStatistics | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setDisputes([]);
    setCurrentDispute(null);
    setDisputeEvidence([]);
    setDisputeMessages([]);
    setMediationSessions([]);
    setStatistics(null);
  }, []);

  const handleError = useCallback((err: any) => {
    const errorMessage = err?.message || 'An unexpected error occurred';
    setError(errorMessage);
    console.error('Dispute hook error:', err);
  }, []);

  // ================== DISPUTE MANAGEMENT ==================

  const fileDispute = useCallback(async (disputeData: DisputeFormData): Promise<Dispute | null> => {
    try {
      setLoading(true);
      clearError();
      const dispute = await DisputeService.fileDispute(disputeData);
      
      // Add to local disputes list
      setDisputes(prev => [dispute, ...prev]);
      
      return dispute;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const getUserDisputes = useCallback(async (filters?: DisputeFilters): Promise<Dispute[]> => {
    try {
      setLoading(true);
      clearError();
      const disputes = await DisputeService.getUserDisputes(filters);
      setDisputes(disputes);
      return disputes;
    } catch (err) {
      handleError(err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const getDispute = useCallback(async (disputeId: string): Promise<Dispute | null> => {
    try {
      setLoading(true);
      clearError();
      const dispute = await DisputeService.getDispute(disputeId);
      setCurrentDispute(dispute);
      return dispute;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const updateDisputeStatus = useCallback(async (disputeId: string, status: DisputeStatus, notes?: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await DisputeService.updateDisputeStatus(disputeId, status, notes);
      
      // Update local state
      setDisputes(prev => 
        prev.map(dispute => 
          dispute.id === disputeId 
            ? { ...dispute, status, updatedAt: new Date().toISOString() }
            : dispute
        )
      );
      
      if (currentDispute?.id === disputeId) {
        setCurrentDispute(prev => prev ? { ...prev, status, updatedAt: new Date().toISOString() } : null);
      }
      
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError, currentDispute?.id]);

  // ================== EVIDENCE MANAGEMENT ==================

  const uploadEvidence = useCallback(async (
    disputeId: string, 
    file: File, 
    type: EvidenceType, 
    title: string, 
    description?: string
  ): Promise<DisputeEvidence | null> => {
    try {
      setLoading(true);
      clearError();
      const evidence = await DisputeService.uploadEvidence(disputeId, file, type, title, description);
      
      // Add to local evidence
      setDisputeEvidence(prev => [evidence, ...prev]);
      
      return evidence;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const getDisputeEvidence = useCallback(async (disputeId: string): Promise<DisputeEvidence[]> => {
    try {
      setLoading(true);
      clearError();
      const evidence = await DisputeService.getDisputeEvidence(disputeId);
      setDisputeEvidence(evidence);
      return evidence;
    } catch (err) {
      handleError(err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const deleteEvidence = useCallback(async (evidenceId: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await DisputeService.deleteEvidence(evidenceId);
      
      // Remove from local evidence
      setDisputeEvidence(prev => prev.filter(evidence => evidence.id !== evidenceId));
      
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  // ================== MESSAGING ==================

  const sendDisputeMessage = useCallback(async (
    disputeId: string, 
    content: string, 
    isPrivate: boolean = false,
    referencedEvidenceId?: string
  ): Promise<DisputeMessage | null> => {
    try {
      setLoading(true);
      clearError();
      const message = await DisputeService.sendDisputeMessage(disputeId, content, isPrivate, referencedEvidenceId);
      
      // Add to local messages
      setDisputeMessages(prev => [...prev, message]);
      
      return message;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const getDisputeMessages = useCallback(async (disputeId: string): Promise<DisputeMessage[]> => {
    try {
      setLoading(true);
      clearError();
      const messages = await DisputeService.getDisputeMessages(disputeId);
      setDisputeMessages(messages);
      return messages;
    } catch (err) {
      handleError(err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const markMessagesAsRead = useCallback(async (disputeId: string, messageIds: string[]): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await DisputeService.markMessagesAsRead(disputeId, messageIds);
      
      // Update local messages
      setDisputeMessages(prev => 
        prev.map(message => 
          messageIds.includes(message.id) 
            ? { ...message, isRead: true, readAt: new Date().toISOString() }
            : message
        )
      );
      
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  // ================== MEDIATION ==================

  const requestMediation = useCallback(async (disputeId: string, preferredTime?: string): Promise<MediationSession | null> => {
    try {
      setLoading(true);
      clearError();
      const session = await DisputeService.requestMediation(disputeId, preferredTime);
      
      // Add to local sessions
      setMediationSessions(prev => [session, ...prev]);
      
      return session;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const getMediationSessions = useCallback(async (disputeId: string): Promise<MediationSession[]> => {
    try {
      setLoading(true);
      clearError();
      const sessions = await DisputeService.getMediationSessions(disputeId);
      setMediationSessions(sessions);
      return sessions;
    } catch (err) {
      handleError(err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  // ================== RESOLUTION ==================

  const submitResolutionProposal = useCallback(async (
    disputeId: string,
    proposal: Omit<ResolutionProposal, 'id' | 'disputeId' | 'proposedBy' | 'proposerRole' | 'proposedAt' | 'status' | 'acceptedBy' | 'rejectedBy'>
  ): Promise<ResolutionProposal | null> => {
    try {
      setLoading(true);
      clearError();
      const newProposal = await DisputeService.submitResolutionProposal(disputeId, proposal);
      return newProposal;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const respondToProposal = useCallback(async (proposalId: string, accept: boolean, notes?: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await DisputeService.respondToProposal(proposalId, accept, notes);
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  // ================== ADMIN/STATISTICS ==================

  const getDisputeStatistics = useCallback(async (): Promise<DisputeStatistics | null> => {
    try {
      setLoading(true);
      clearError();
      const stats = await DisputeService.getDisputeStatistics();
      setStatistics(stats);
      return stats;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const processRefund = useCallback(async (disputeId: string, amount: number, reason: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await DisputeService.processRefund(disputeId, amount, reason);
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const escalateDispute = useCallback(async (disputeId: string, reason: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await DisputeService.escalateDispute(disputeId, reason);
      
      // Update local dispute status
      setDisputes(prev => 
        prev.map(dispute => 
          dispute.id === disputeId 
            ? { ...dispute, isEscalated: true, escalationReason: reason, updatedAt: new Date().toISOString() }
            : dispute
        )
      );
      
      if (currentDispute?.id === disputeId) {
        setCurrentDispute(prev => prev ? { 
          ...prev, 
          isEscalated: true, 
          escalationReason: reason, 
          updatedAt: new Date().toISOString() 
        } : null);
      }
      
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError, currentDispute?.id]);

  return {
    // State
    loading,
    error,
    disputes,
    currentDispute,
    disputeEvidence,
    disputeMessages,
    mediationSessions,
    statistics,

    // Dispute Management
    fileDispute,
    getUserDisputes,
    getDispute,
    updateDisputeStatus,

    // Evidence Management
    uploadEvidence,
    getDisputeEvidence,
    deleteEvidence,

    // Messaging
    sendDisputeMessage,
    getDisputeMessages,
    markMessagesAsRead,

    // Mediation
    requestMediation,
    getMediationSessions,

    // Resolution
    submitResolutionProposal,
    respondToProposal,

    // Admin/Statistics
    getDisputeStatistics,
    processRefund,
    escalateDispute,

    // Utility
    clearError,
    reset,
    setCurrentDispute
  };
};

export default useDispute;
