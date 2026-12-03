import { useState, useEffect, useCallback } from 'react';
import { VerificationService } from '../services/verificationService';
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
  DocumentType,
  BackgroundCheckType
} from '../types/verification';

/**
 * Hook for document verification management
 */
export function useDocumentVerification() {
  const [documents, setDocuments] = useState<DocumentVerification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDocuments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const docs = await VerificationService.getUserDocuments();
      setDocuments(docs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load documents');
      console.error('Document verification error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadDocument = useCallback(async (documentType: DocumentType, files: File[]) => {
    try {
      setLoading(true);
      setError(null);
      const result = await VerificationService.uploadDocument(documentType, files);
      // Reload documents after upload
      await loadDocuments();
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload document');
      console.error('Document upload error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadDocuments]);

  const deleteDocument = useCallback(async (documentId: string) => {
    try {
      setLoading(true);
      setError(null);
      await VerificationService.deleteDocument(documentId);
      // Reload documents after deletion
      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete document');
      console.error('Document deletion error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadDocuments]);

  const getDocument = useCallback(async (documentId: string) => {
    try {
      setLoading(true);
      setError(null);
      return await VerificationService.getDocumentVerification(documentId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get document');
      console.error('Get document error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  return {
    documents,
    loading,
    error,
    uploadDocument,
    deleteDocument,
    getDocument,
    refetch: loadDocuments
  };
}

/**
 * Hook for background check management
 */
export function useBackgroundCheck() {
  const [checks, setChecks] = useState<BackgroundCheck[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadChecks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const backgroundChecks = await VerificationService.getUserBackgroundChecks();
      setChecks(backgroundChecks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load background checks');
      console.error('Background check error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const requestCheck = useCallback(async (checkType: BackgroundCheckType) => {
    try {
      setLoading(true);
      setError(null);
      const result = await VerificationService.requestBackgroundCheck(checkType);
      // Reload checks after request
      await loadChecks();
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to request background check');
      console.error('Background check request error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadChecks]);

  const getCheck = useCallback(async (checkId: string) => {
    try {
      setLoading(true);
      setError(null);
      return await VerificationService.getBackgroundCheck(checkId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get background check');
      console.error('Get background check error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChecks();
  }, [loadChecks]);

  return {
    checks,
    loading,
    error,
    requestCheck,
    getCheck,
    refetch: loadChecks
  };
}

/**
 * Hook for bank account verification
 */
export function useBankVerification() {
  const [accounts, setAccounts] = useState<BankAccountVerification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // We'll need to add a service method to get all accounts
      // For now, we'll use an empty array
      setAccounts([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bank accounts');
      console.error('Load bank accounts error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const addBankAccount = useCallback(async (accountData: {
    bankName: string;
    accountNumber: string;
    bankCode: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const result = await VerificationService.addBankAccount(accountData);
      // Add the new account to the list
      setAccounts(prev => [...prev, result]);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add bank account');
      console.error('Add bank account error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const verifyAccount = useCallback(async (verificationData: {
    verificationId: string;
    code?: string;
    amounts?: number[];
  }) => {
    try {
      setLoading(true);
      setError(null);
      const result = await VerificationService.verifyBankAccount(verificationData);
      // Update the account in the list
      setAccounts(prev => prev.map(acc => 
        acc.id === verificationData.verificationId ? result : acc
      ));
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify bank account');
      console.error('Verify bank account error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteBankAccount = useCallback(async (accountId: string) => {
    try {
      setLoading(true);
      setError(null);
      await VerificationService.deleteBankAccount(accountId);
      // Remove the account from the list
      setAccounts(prev => prev.filter(acc => acc.id !== accountId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete bank account');
      console.error('Delete bank account error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  return {
    accounts,
    loading,
    error,
    addBankAccount,
    verifyAccount,
    deleteBankAccount,
    refetch: loadAccounts
  };
}

/**
 * Hook for phone verification
 */
export function usePhoneVerification() {
  const [verification, setVerification] = useState<PhoneVerification | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendCode = useCallback(async (phoneNumber: string, countryCode: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await VerificationService.sendPhoneVerification(phoneNumber, countryCode);
      setVerification(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send verification code');
      console.error('Send phone verification error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const verifyCode = useCallback(async (verificationId: string, code: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await VerificationService.verifyPhone(verificationId, code);
      setVerification(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify phone');
      console.error('Verify phone error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePhoneNumber = useCallback(async (phoneNumber: string, countryCode: string = '+234') => {
    try {
      setLoading(true);
      setError(null);
      const result = await VerificationService.updatePhoneNumber(phoneNumber, countryCode);
      setVerification(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update phone number');
      console.error('Update phone number error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    verification,
    loading,
    error,
    sendCode,
    verifyCode,
    updatePhoneNumber
  };
}

/**
 * Hook for badge system
 */
export function useBadges() {
  const [availableBadges, setAvailableBadges] = useState<Badge[]>([]);
  const [userBadges, setUserBadges] = useState<UserBadge[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBadges = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [available, user] = await Promise.all([
        VerificationService.getAvailableBadges(),
        VerificationService.getUserBadges()
      ]);
      setAvailableBadges(available);
      setUserBadges(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load badges');
      console.error('Badges error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const takeSkillTest = useCallback(async (badgeId: string, answers: any[]) => {
    try {
      setLoading(true);
      setError(null);
      const result = await VerificationService.takeSkillTest(badgeId, answers);
      // Reload badges after earning new one
      await loadBadges();
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit skill test');
      console.error('Skill test error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadBadges]);

  useEffect(() => {
    loadBadges();
  }, [loadBadges]);

  return {
    availableBadges,
    userBadges,
    loading,
    error,
    takeSkillTest,
    refetch: loadBadges
  };
}

/**
 * Hook for trust score management
 */
export function useTrustScore() {
  const [trustScore, setTrustScore] = useState<TrustScore | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTrustScore = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const score = await VerificationService.getTrustScore();
      setTrustScore(score);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load trust score');
      console.error('Trust score error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const recalculateScore = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const score = await VerificationService.recalculateTrustScore();
      setTrustScore(score);
      return score;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to recalculate trust score');
      console.error('Recalculate trust score error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrustScore();
  }, [loadTrustScore]);

  return {
    trustScore,
    loading,
    error,
    recalculateScore,
    refetch: loadTrustScore
  };
}

/**
 * Hook for verification process management
 */
export function useVerificationProcess() {
  const [process, setProcess] = useState<VerificationProcess | null>(null);
  const [summary, setSummary] = useState<VerificationSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startProcess = useCallback(async (processType: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await VerificationService.startVerificationProcess(processType);
      setProcess(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start verification process');
      console.error('Start verification process error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSummary = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const summaryData = await VerificationService.getVerificationSummary();
      setSummary(summaryData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load verification summary');
      console.error('Verification summary error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  return {
    process,
    summary,
    loading,
    error,
    startProcess,
    refetch: loadSummary
  };
}

/**
 * Main verification hook that combines all verification functionality
 */
export function useVerification() {
  const documents = useDocumentVerification();
  const backgroundChecks = useBackgroundCheck();
  const bankVerification = useBankVerification();
  const phoneVerification = usePhoneVerification();
  const badges = useBadges();
  const trustScore = useTrustScore();
  const process = useVerificationProcess();

  const loading = 
    documents.loading || 
    backgroundChecks.loading || 
    bankVerification.loading || 
    phoneVerification.loading || 
    badges.loading || 
    trustScore.loading || 
    process.loading;

  const error = 
    documents.error || 
    backgroundChecks.error || 
    bankVerification.error || 
    phoneVerification.error || 
    badges.error || 
    trustScore.error || 
    process.error;

  const refetchAll = useCallback(async () => {
    await Promise.all([
      documents.refetch(),
      backgroundChecks.refetch(),
      badges.refetch(),
      trustScore.refetch(),
      process.refetch()
    ]);
  }, [documents, backgroundChecks, badges, trustScore, process]);

  return {
    documents,
    backgroundChecks,
    bankVerification,
    phoneVerification,
    badges,
    trustScore,
    process,
    loading,
    error,
    refetchAll,
    // Document methods
    uploadDocument: documents.uploadDocument,
    deleteDocument: documents.deleteDocument,
    // Background check methods
    initiateBackgroundCheck: backgroundChecks.requestCheck,
    // Bank account methods
    addBankAccount: bankVerification.addBankAccount,
    verifyBankAccount: bankVerification.verifyAccount,
    deleteBankAccount: bankVerification.deleteBankAccount,
    // Phone verification methods
    updatePhoneNumber: phoneVerification.updatePhoneNumber,
    verifyPhoneNumber: phoneVerification.verifyCode,
    // Badge methods
    takeSkillTest: badges.takeSkillTest
  };
}
