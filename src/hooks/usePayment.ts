import { useState, useCallback } from 'react';
import { PaymentService } from '../services/paymentService';
import {
  PaymentMethodDetails,
  AddPaymentMethodData,
  PaymentInitiationData,
  PaymentVerificationResponse,
  Payment,
  PaystackInitResponse,
  Invoice,
  InvoiceStatus,
  InvoiceLineItem
} from '../types/payment';

interface UsePaymentReturn {
  // State
  loading: boolean;
  error: string | null;
  paymentMethods: PaymentMethodDetails[];
  currentPayment: Payment | null;
  paymentHistory: Payment[];
  invoices: Invoice[];
  
  // Payment Methods
  loadPaymentMethods: () => Promise<void>;
  addPaymentMethod: (data: AddPaymentMethodData) => Promise<PaymentMethodDetails | null>;
  deletePaymentMethod: (methodId: string) => Promise<boolean>;
  setDefaultPaymentMethod: (methodId: string) => Promise<boolean>;
  
  // Payment Processing
  initializePayment: (data: PaymentInitiationData) => Promise<PaystackInitResponse | null>;
  verifyPayment: (reference: string) => Promise<PaymentVerificationResponse | null>;
  getPaymentDetails: (paymentId: string) => Promise<Payment | null>;
  loadPaymentHistory: (page?: number, limit?: number) => Promise<void>;
  
  // Invoice Management
  createInvoice: (invoiceData: {
    jobId: string;
    clientId: string;
    mechanicId: string;
    items: InvoiceLineItem[];
    subtotal: number;
    taxAmount: number;
    total: number;
    status: InvoiceStatus;
    dueDate: string;
    notes?: string;
  }) => Promise<Invoice>;
  getInvoices: (filters?: {
    jobId?: string;
    clientId?: string;
    mechanicId?: string;
    status?: InvoiceStatus;
    page?: number;
    limit?: number;
  }) => Promise<void>;
  updateInvoice: (invoiceId: string, updates: Partial<Invoice>) => Promise<Invoice>;
  deleteInvoice: (invoiceId: string) => Promise<boolean>;
  sendInvoice: (invoiceId: string) => Promise<boolean>;
  
  // Utility
  clearError: () => void;
  reset: () => void;
}

export const usePayment = (): UsePaymentReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodDetails[]>([]);
  const [currentPayment, setCurrentPayment] = useState<Payment | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<Payment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setPaymentMethods([]);
    setCurrentPayment(null);
    setPaymentHistory([]);
  }, []);

  const handleError = useCallback((err: any) => {
    const errorMessage = err?.message || 'An unexpected error occurred';
    setError(errorMessage);
    console.error('Payment hook error:', err);
  }, []);

  // Payment Methods Management
  const loadPaymentMethods = useCallback(async () => {
    try {
      setLoading(true);
      clearError();
      const methods = await PaymentService.getPaymentMethods();
      setPaymentMethods(methods);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const addPaymentMethod = useCallback(async (data: AddPaymentMethodData): Promise<PaymentMethodDetails | null> => {
    try {
      setLoading(true);
      clearError();
      const method = await PaymentService.addPaymentMethod(data);
      
      // Refresh payment methods list
      await loadPaymentMethods();
      
      return method;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError, loadPaymentMethods]);

  const deletePaymentMethod = useCallback(async (methodId: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await PaymentService.deletePaymentMethod(methodId);
      
      // Remove from local state
      setPaymentMethods(prev => prev.filter(method => method.id !== methodId));
      
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const setDefaultPaymentMethod = useCallback(async (methodId: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      await PaymentService.setDefaultPaymentMethod(methodId);
      
      // Update local state
      setPaymentMethods(prev => 
        prev.map(method => ({
          ...method,
          isDefault: method.id === methodId
        }))
      );
      
      return true;
    } catch (err) {
      handleError(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  // Payment Processing
  const initializePayment = useCallback(async (data: PaymentInitiationData): Promise<PaystackInitResponse | null> => {
    try {
      setLoading(true);
      clearError();
      const response = await PaymentService.initializePayment(data);
      return response;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const verifyPayment = useCallback(async (reference: string): Promise<PaymentVerificationResponse | null> => {
    try {
      setLoading(true);
      clearError();
      const response = await PaymentService.verifyPayment(reference);
      return response;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const getPaymentDetails = useCallback(async (paymentId: string): Promise<Payment | null> => {
    try {
      setLoading(true);
      clearError();
      const payment = await PaymentService.getPayment(paymentId);
      setCurrentPayment(payment);
      return payment;
    } catch (err) {
      handleError(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const loadPaymentHistory = useCallback(async (page: number = 1, limit: number = 20) => {
    try {
      setLoading(true);
      clearError();
      const response = await PaymentService.getPaymentHistory(page, limit);
      setPaymentHistory(response.payments);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  // =================== INVOICE METHODS ===================

  const createInvoice = useCallback(async (invoiceData: {
    jobId: string;
    clientId: string;
    mechanicId: string;
    items: InvoiceLineItem[];
    subtotal: number;
    taxAmount: number;
    total: number;
    status: InvoiceStatus;
    dueDate: string;
    notes?: string;
  }): Promise<Invoice> => {
    try {
      setLoading(true);
      clearError();
      const invoice = await PaymentService.createInvoice(invoiceData);
      
      // Add to local state
      setInvoices(prev => [invoice, ...prev]);
      
      return invoice;
    } catch (err) {
      handleError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const getInvoices = useCallback(async (filters?: {
    jobId?: string;
    clientId?: string;
    mechanicId?: string;
    status?: InvoiceStatus;
    page?: number;
    limit?: number;
  }): Promise<void> => {
    try {
      setLoading(true);
      clearError();
      const fetchedInvoices = await PaymentService.getInvoices(filters);
      setInvoices(fetchedInvoices);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const updateInvoice = useCallback(async (invoiceId: string, updates: Partial<Invoice>): Promise<Invoice> => {
    try {
      setLoading(true);
      clearError();
      const updatedInvoice = await PaymentService.updateInvoice(invoiceId, updates);
      
      // Update local state
      setInvoices(prev => prev.map(inv => 
        inv.id === invoiceId ? updatedInvoice : inv
      ));
      
      return updatedInvoice;
    } catch (err) {
      handleError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const deleteInvoice = useCallback(async (invoiceId: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      const success = await PaymentService.deleteInvoice(invoiceId);
      
      if (success) {
        // Remove from local state
        setInvoices(prev => prev.filter(inv => inv.id !== invoiceId));
      }
      
      return success;
    } catch (err) {
      handleError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  const sendInvoice = useCallback(async (invoiceId: string): Promise<boolean> => {
    try {
      setLoading(true);
      clearError();
      const success = await PaymentService.sendInvoice(invoiceId);
      
      if (success) {
        // Update status in local state
        setInvoices(prev => prev.map(inv => 
          inv.id === invoiceId ? { ...inv, status: 'SENT' as InvoiceStatus } : inv
        ));
      }
      
      return success;
    } catch (err) {
      handleError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [clearError, handleError]);

  return {
    // State
    loading,
    error,
    paymentMethods,
    currentPayment,
    paymentHistory,
    invoices,
    
    // Payment Methods
    loadPaymentMethods,
    addPaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
    
    // Payment Processing
    initializePayment,
    verifyPayment,
    getPaymentDetails,
    loadPaymentHistory,
    
    // Invoice Management
    createInvoice,
    getInvoices,
    updateInvoice,
    deleteInvoice,
    sendInvoice,
    
    // Utility
    clearError,
    reset
  };
};

export default usePayment;
