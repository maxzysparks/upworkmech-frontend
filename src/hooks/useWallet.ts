import { useState, useCallback } from 'react';
import { PaymentService } from '../services/paymentService';
import {
  Wallet,
  WalletTransaction,
  WithdrawalRequest,
  WithdrawalFormData
} from '../types/payment';

interface UseWalletReturn {
  // State
  loading: boolean;
  error: string | null;
  wallet: Wallet | null;
  transactions: WalletTransaction[];
  withdrawals: WithdrawalRequest[];
  
  // Wallet Management
  loadWallet: () => Promise<Wallet | null>;
  loadTransactions: (page?: number, limit?: number) => Promise<void>;
  requestWithdrawal: (data: WithdrawalFormData) => Promise<WithdrawalRequest | null>;
  loadWithdrawalHistory: (page?: number, limit?: number) => Promise<void>;
  
  // Utility
  clearError: () => void;
  reset: () => void;
  
  // Computed values
  availableBalance: number;
  pendingBalance: number;
  totalEarnings: number;
}

export const useWallet = (): UseWalletReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setWallet(null);
    setTransactions([]);
    setWithdrawals([]);
  }, []);

  const handleError = useCallback((err: any) => {
    const errorMessage = err?.message || 'An unexpected error occurred';
    setError(errorMessage);
    console.error('Wallet hook error:', err);
  }, []);

  // Wallet Management
  const loadWallet = useCallback(async (): Promise<Wallet | null> => {
    try {
      setLoading(true);
      clearError();
      
      const wallet = await PaymentService.getWallet();
      setWallet(wallet);
      return wallet;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const loadTransactions = useCallback(async (page: number = 1, limit: number = 20) => {
    try {
      setLoading(true);
      clearError();
      
      const response = await PaymentService.getWalletTransactions(page, limit);
      setTransactions(response.transactions);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const requestWithdrawal = useCallback(async (data: WithdrawalFormData): Promise<WithdrawalRequest | null> => {
    try {
      setLoading(true);
      clearError();
      const withdrawal = await PaymentService.requestWithdrawal(data);
      
      // Add to local withdrawals list
      setWithdrawals(prev => [withdrawal, ...prev]);
      
      // Update wallet balance optimistically
      if (wallet) {
        setWallet(prev => prev ? {
          ...prev,
          balance: prev.balance - data.amount,
          pendingBalance: prev.pendingBalance + data.amount
        } : null);
      }
      
      return withdrawal;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError, wallet]);

  const loadWithdrawalHistory = useCallback(async (page: number = 1, limit: number = 20) => {
    try {
      setLoading(true);
      clearError();
      const response = await PaymentService.getWithdrawalHistory(page, limit);
      setWithdrawals(response.withdrawals);
    } catch (err: any) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  // Computed values
  const availableBalance = wallet?.balance || 0;
  const pendingBalance = wallet?.pendingBalance || 0;
  const totalEarnings = wallet?.totalEarnings || 0;

  return {
    // State
    loading,
    error,
    wallet,
    transactions,
    withdrawals,
    
    // Wallet Management
    loadWallet,
    loadTransactions,
    requestWithdrawal,
    loadWithdrawalHistory,
    
    // Utility
    clearError,
    reset,
    
    // Computed values
    availableBalance,
    pendingBalance,
    totalEarnings
  };
};

export default useWallet;
