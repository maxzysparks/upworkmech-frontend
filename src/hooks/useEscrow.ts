import { useState, useCallback } from 'react';
import { PaymentService } from '../services/paymentService';
import {
  EscrowAccount,
  PaymentMilestone
} from '../types/payment';

interface UseEscrowReturn {
  // State
  loading: boolean;
  error: string | null;
  escrowAccount: EscrowAccount | null;
  milestones: PaymentMilestone[];
  
  // Escrow Management
  createEscrowAccount: (jobId: string, amount: number) => Promise<EscrowAccount | null>;
  fundEscrowAccount: (escrowId: string, paymentMethodId: string) => Promise<boolean>;
  releaseEscrowFunds: (escrowId: string, amount?: number, milestoneId?: string) => Promise<boolean>;
  refundEscrowFunds: (escrowId: string, reason: string) => Promise<boolean>;
  getEscrowAccount: (escrowId: string) => Promise<EscrowAccount | null>;
  
  // Milestone Management
  createMilestone: (escrowId: string, milestoneData: Partial<PaymentMilestone>) => Promise<PaymentMilestone | null>;
  completeMilestone: (milestoneId: string, workEvidence: File[]) => Promise<boolean>;
  approveMilestone: (milestoneId: string, notes?: string) => Promise<boolean>;
  
  // Utility
  clearError: () => void;
  reset: () => void;
}

export const useEscrow = (): UseEscrowReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [escrowAccount, setEscrowAccount] = useState<EscrowAccount | null>(null);
  const [milestones, setMilestones] = useState<PaymentMilestone[]>([]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setEscrowAccount(null);
    setMilestones([]);
  }, []);

  const handleError = useCallback((err: any) => {
    const errorMessage = err?.message || 'An unexpected error occurred';
    setError(errorMessage);
    console.error('Escrow hook error:', err);
  }, []);

  // Escrow Management
  const createEscrowAccount = useCallback(async (jobId: string, amount: number): Promise<EscrowAccount | null> => {
    try {
      setLoading(true);
      clearError();
      const account = await PaymentService.createEscrowAccount(jobId, amount);
      setEscrowAccount(account);
      return account;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const fundEscrowAccount = useCallback(async (escrowId: string, paymentMethodId: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await PaymentService.fundEscrow(escrowId, paymentMethodId);
      
      // Refresh escrow account details
      const updatedAccount = await PaymentService.getEscrowAccount(escrowId);
      setEscrowAccount(updatedAccount);
      
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const releaseEscrowFunds = useCallback(async (escrowId: string, amount?: number, milestoneId?: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await PaymentService.releaseEscrowFunds(escrowId, amount, milestoneId);
      
      // Refresh escrow account details
      const updatedAccount = await PaymentService.getEscrowAccount(escrowId);
      setEscrowAccount(updatedAccount);
      
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const refundEscrowFunds = useCallback(async (escrowId: string, reason: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await PaymentService.refundEscrow(escrowId, undefined, reason);
      
      // Refresh escrow account details
      const updatedAccount = await PaymentService.getEscrowAccount(escrowId);
      setEscrowAccount(updatedAccount);
      
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const getEscrowAccount = useCallback(async (escrowId: string): Promise<EscrowAccount | null> => {
    try {
      setLoading(true);
      clearError();
      const account = await PaymentService.getEscrowAccount(escrowId);
      setEscrowAccount(account);
      return account;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  // Milestone Management
  const createMilestone = useCallback(async (escrowId: string, milestoneData: Partial<PaymentMilestone>): Promise<PaymentMilestone | null> => {
    try {
      setLoading(true);
      clearError();
      const milestone = await PaymentService.createMilestone(escrowId, milestoneData);
      
      // Add to local milestones
      setMilestones(prev => [...prev, milestone]);
      
      return milestone;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const completeMilestone = useCallback(async (milestoneId: string, workEvidence: File[]): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await PaymentService.completeMilestone(milestoneId, workEvidence);
      
      // Update local milestone status
      setMilestones(prev => 
        prev.map(milestone => 
          milestone.id === milestoneId 
            ? { ...milestone, status: 'COMPLETED' as const, completedAt: new Date().toISOString() }
            : milestone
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

  const approveMilestone = useCallback(async (milestoneId: string, notes?: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await PaymentService.approveMilestone(milestoneId, notes);
      
      // Update local milestone status
      setMilestones(prev => 
        prev.map(milestone => 
          milestone.id === milestoneId 
            ? { ...milestone, status: 'APPROVED' as const, approvedAt: new Date().toISOString() }
            : milestone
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

  return {
    // State
    loading,
    error,
    escrowAccount,
    milestones,
    
    // Escrow Management
    createEscrowAccount,
    fundEscrowAccount,
    releaseEscrowFunds,
    refundEscrowFunds,
    getEscrowAccount,
    
    // Milestone Management
    createMilestone,
    completeMilestone,
    approveMilestone,
    
    // Utility
    clearError,
    reset
  };
};

export default useEscrow;
