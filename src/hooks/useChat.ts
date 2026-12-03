import { useState, useEffect, useCallback } from 'react';
import { useClerkAuthContext } from '../context/ClerkAuthContext';

export interface Message {
  id: string;
  jobId: string;
  senderId: string;
  receiverId: string;
  content: string;
  messageType: 'TEXT' | 'IMAGE' | 'FILE';
  fileUrl?: string;
  fileName?: string;
  readAt?: Date;
  createdAt: Date;
  sender: {
    id: string;
    name: string;
    avatar?: string;
  };
  receiver: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export interface Conversation {
  id: string;
  jobId: string;
  clientId: string;
  mechanicId: string;
  lastMessage?: Message;
  lastMessageAt?: Date;
  unreadCount: number;
  job: {
    id: string;
    title: string;
    status: string;
  };
  client: {
    id: string;
    name: string;
    avatar?: string;
  };
  mechanic: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export interface ChatState {
  conversations: Conversation[];
  messages: { [conversationId: string]: Message[] };
  isLoading: boolean;
  error: string | null;
}

export interface SendMessageData {
  conversationId?: string;
  jobId: string;
  receiverId: string;
  content: string;
  messageType: 'TEXT' | 'IMAGE' | 'FILE';
  file?: File;
}

// API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// API helper function
const apiCall = async (
  endpoint: string,
  options: RequestInit = {},
  requiresAuth: boolean = true
): Promise<any> => {
  const token = localStorage.getItem('upwork_mech_token');
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(requiresAuth && token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};

export const useChat = () => {
  const auth = useClerkAuthContext();
  const [chatState, setChatState] = useState<ChatState>({
    conversations: [],
    messages: {},
    isLoading: false,
    error: null,
  });

  // Get all conversations for the current user
  const getConversations = useCallback(async () => {
    if (!auth.isAuthenticated) return;

    try {
      setChatState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiCall('/messages/conversations');
      
      if (response.success) {
        setChatState(prev => ({
          ...prev,
          conversations: response.conversations || [],
          isLoading: false,
        }));
      }
    } catch (error) {
      setChatState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to load conversations',
        isLoading: false,
      }));
    }
  }, [auth.isAuthenticated]);

  // Get messages for a specific conversation
  const getMessages = useCallback(async (conversationId: string, page: number = 1) => {
    try {
      setChatState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiCall(`/messages/conversations/${conversationId}/messages?page=${page}`);
      
      if (response.success) {
        setChatState(prev => ({
          ...prev,
          messages: {
            ...prev.messages,
            [conversationId]: page === 1 
              ? response.messages || []
              : [...(prev.messages[conversationId] || []), ...(response.messages || [])],
          },
          isLoading: false,
        }));
      }
    } catch (error) {
      setChatState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to load messages',
        isLoading: false,
      }));
    }
  }, []);

  // Send a new message
  const sendMessage = useCallback(async (data: SendMessageData) => {
    try {
      setChatState(prev => ({ ...prev, error: null }));

      const formData = new FormData();
      formData.append('jobId', data.jobId);
      formData.append('receiverId', data.receiverId);
      formData.append('content', data.content);
      formData.append('messageType', data.messageType);
      
      if (data.file) {
        formData.append('file', data.file);
      }

      const response = await fetch(`${API_BASE_URL}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('upwork_mech_token')}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to send message');
      }

      const result = await response.json();
      
      if (result.success && result.message) {
        const conversationId = result.message.conversationId || data.conversationId;
        
        // Add message to local state
        setChatState(prev => ({
          ...prev,
          messages: {
            ...prev.messages,
            [conversationId]: [
              ...(prev.messages[conversationId] || []),
              result.message,
            ],
          },
        }));

        // Update conversation last message
        setChatState(prev => ({
          ...prev,
          conversations: prev.conversations.map(conv =>
            conv.id === conversationId
              ? { ...conv, lastMessage: result.message, lastMessageAt: new Date(result.message.createdAt) }
              : conv
          ),
        }));

        return { success: true, message: result.message };
      }

      return { success: false, message: result.message || 'Failed to send message' };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send message';
      setChatState(prev => ({ ...prev, error: errorMessage }));
      return { success: false, message: errorMessage };
    }
  }, []);

  // Mark messages as read
  const markAsRead = useCallback(async (conversationId: string) => {
    try {
      await apiCall(`/messages/conversations/${conversationId}/read`, {
        method: 'PUT',
      });

      // Update local state
      setChatState(prev => ({
        ...prev,
        conversations: prev.conversations.map(conv =>
          conv.id === conversationId
            ? { ...conv, unreadCount: 0 }
            : conv
        ),
        messages: {
          ...prev.messages,
          [conversationId]: prev.messages[conversationId]?.map(msg => ({
            ...msg,
            readAt: msg.readAt || new Date(),
          })) || [],
        },
      }));
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
    }
  }, []);

  // Search messages
  const searchMessages = useCallback(async (query: string) => {
    try {
      setChatState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await apiCall(`/messages/search?q=${encodeURIComponent(query)}`);
      
      setChatState(prev => ({ ...prev, isLoading: false }));
      
      return response.success ? response.messages || [] : [];
    } catch (error) {
      setChatState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Search failed',
        isLoading: false,
      }));
      return [];
    }
  }, []);

  // Load conversations on auth change
  useEffect(() => {
    if (auth.isAuthenticated) {
      getConversations();
    } else {
      setChatState({
        conversations: [],
        messages: {},
        isLoading: false,
        error: null,
      });
    }
  }, [auth.isAuthenticated, getConversations]);

  return {
    chatState,
    getConversations,
    getMessages,
    sendMessage,
    markAsRead,
    searchMessages,
  };
};

export default useChat;
