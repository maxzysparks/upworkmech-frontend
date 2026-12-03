// Remove the unused User import
// import { User } from './auth';

// ================== MESSAGE TYPES ==================

/**
 * Message types supported in the chat system
 */
export type MessageType = 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM' | 'VOICE' | 'LOCATION';

/**
 * Message status for delivery and read receipts
 */
export type MessageStatus = 'SENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';

/**
 * Message priority levels
 */
export type MessagePriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

/**
 * System message types
 */
export type SystemMessageType = 
  | 'job_created'
  | 'bid_placed'
  | 'bid_accepted'
  | 'bid_rejected'
  | 'job_started'
  | 'job_completed'
  | 'payment_made'
  | 'review_submitted'
  | 'user_joined'
  | 'user_left';

/**
 * Core message interface
 */
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: MessageType;
  status: MessageStatus;
  priority: MessagePriority;
  
  // File/media properties
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  thumbnailUrl?: string;
  
  // Voice message properties
  duration?: number; // in seconds
  waveform?: number[]; // Audio waveform data
  
  // Location properties
  latitude?: number;
  longitude?: number;
  locationName?: string;
  
  // System message properties
  systemType?: SystemMessageType;
  systemData?: Record<string, any>;
  
  // Message metadata
  editedAt?: string;
  deletedAt?: string;
  isEdited: boolean;
  isDeleted: boolean;
  
  // Delivery tracking
  sentAt: string;
  deliveredAt?: string;
  readAt?: string;
  
  // Reply/thread functionality
  replyToId?: string;
  replyTo?: Message;
  threadId?: string;
  
  // Reactions
  reactions?: MessageReaction[];
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  
  // Sender information (populated)
  sender?: MessageSender;
}

/**
 * Message sender information
 */
export interface MessageSender {
  id: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role: string;
  isOnline?: boolean;
  lastSeenAt?: string;
}

/**
 * Message reactions
 */
export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  createdAt: string;
  user?: MessageSender;
}

/**
 * Draft message for composing
 */
export interface DraftMessage {
  conversationId: string;
  content: string;
  type: MessageType;
  replyToId?: string;
  file?: File;
  priority?: MessagePriority;
}

// ================== CONVERSATION TYPES ==================

/**
 * Conversation types
 */
export type ConversationType = 'JOB' | 'SUPPORT' | 'GROUP' | 'DIRECT';

/**
 * Conversation status
 */
export type ConversationStatus = 'ACTIVE' | 'ARCHIVED' | 'MUTED' | 'BLOCKED';

/**
 * Core conversation interface
 */
export interface Conversation {
  id: string;
  jobId?: string;
  type: ConversationType;
  status: ConversationStatus;
  title?: string;
  description?: string;
  
  // Participants
  participants: ConversationParticipant[];
  
  // Last message info
  lastMessage?: Message;
  lastMessageAt?: string;
  
  // Unread counts
  unreadCount: number;
  totalMessages: number;
  
  // Conversation settings
  isMuted: boolean;
  isArchived: boolean;
  isPinned: boolean;
  
  // Job-related information (if type is JOB)
  job?: {
    id: string;
    title: string;
    status: string;
    client: MessageSender;
    mechanic?: MessageSender;
  };
  
  // Group conversation settings
  groupSettings?: {
    adminIds: string[];
    allowFileSharing: boolean;
    allowMemberInvites: boolean;
    maxParticipants: number;
  };
  
  // Timestamps
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
}

/**
 * Conversation participant
 */
export interface ConversationParticipant {
  id: string;
  conversationId: string;
  userId: string;
  role: 'ADMIN' | 'MEMBER' | 'OBSERVER';
  
  // Participation status
  joinedAt: string;
  leftAt?: string;
  isActive: boolean;
  
  // Read status
  lastReadMessageId?: string;
  lastReadAt?: string;
  unreadCount: number;
  
  // Notification settings
  isMuted: boolean;
  mutedUntil?: string;
  
  // User information (populated)
  user?: MessageSender;
}

/**
 * Conversation preview for lists
 */
export interface ConversationPreview {
  id: string;
  type: ConversationType;
  title: string;
  lastMessage?: {
    content: string;
    senderName: string;
    timestamp: string;
    type: MessageType;
  };
  unreadCount: number;
  isOnline?: boolean;
  avatar?: string;
  status: ConversationStatus;
}

// ================== TYPING INDICATOR TYPES ==================

/**
 * Typing indicator
 */
export interface TypingIndicator {
  conversationId: string;
  userId: string;
  userName: string;
  startedAt: string;
  expiresAt: string;
}

/**
 * Typing status
 */
export interface TypingStatus {
  isTyping: boolean;
  conversationId: string;
  typingUsers: Array<{
    id: string;
    name: string;
  }>;
}

// ================== FILE SHARING TYPES ==================

/**
 * File attachment
 */
export interface FileAttachment {
  id: string;
  messageId: string;
  fileName: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  url: string;
  thumbnailUrl?: string;
  
  // Image/video properties
  width?: number;
  height?: number;
  duration?: number; // for videos/audio
  
  // Security
  isScanned: boolean;
  scanResult?: 'CLEAN' | 'INFECTED' | 'SUSPICIOUS';
  
  // Timestamps
  uploadedAt: string;
  expiresAt?: string;
}

/**
 * File upload progress
 */
export interface FileUploadProgress {
  fileId: string;
  fileName: string;
  progress: number; // 0-100
  status: 'UPLOADING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  error?: string;
}

// ================== CHAT STATE TYPES ==================

/**
 * Chat application state
 */
export interface ChatState {
  // Current conversation
  activeConversationId: string | null;
  activeConversation: Conversation | null;
  
  // Conversations list
  conversations: Conversation[];
  conversationsLoading: boolean;
  conversationsError: string | null;
  
  // Messages
  messages: Record<string, Message[]>; // conversationId -> messages[]
  messagesLoading: Record<string, boolean>;
  messagesError: Record<string, string | null>;
  
  // Typing indicators
  typingIndicators: Record<string, TypingIndicator[]>; // conversationId -> typing users
  
  // File uploads
  fileUploads: Record<string, FileUploadProgress>;
  
  // UI state
  isChatOpen: boolean;
  isMinimized: boolean;
  searchQuery: string;
  searchResults: Message[];
  
  // Settings
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  autoTranslate: boolean;
  fontSize: 'small' | 'medium' | 'large';
  theme: 'light' | 'dark' | 'auto';
}

/**
 * Chat context interface
 */
export interface ChatContextType extends ChatState {
  // Conversation management
  loadConversations: () => Promise<void>;
  createConversation: (data: CreateConversationData) => Promise<Conversation>;
  openConversation: (conversationId: string) => Promise<void>;
  closeConversation: () => void;
  archiveConversation: (conversationId: string) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  
  // Message management
  loadMessages: (conversationId: string, page?: number) => Promise<void>;
  sendMessage: (data: SendMessageData) => Promise<Message>;
  editMessage: (messageId: string, content: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  markAsRead: (conversationId: string, messageId?: string) => Promise<void>;
  
  // Reactions
  addReaction: (messageId: string, emoji: string) => Promise<void>;
  removeReaction: (messageId: string, emoji: string) => Promise<void>;
  
  // Typing indicators
  startTyping: (conversationId: string) => void;
  stopTyping: (conversationId: string) => void;
  
  // File sharing
  uploadFile: (conversationId: string, file: File) => Promise<string>;
  
  // Search
  searchMessages: (query: string, conversationId?: string) => Promise<void>;
  clearSearch: () => void;
  
  // Settings
  updateSettings: (settings: Partial<ChatSettings>) => void;
  
  // Real-time connection
  connect: () => void;
  disconnect: () => void;
  isConnected: boolean;
}

// ================== API REQUEST/RESPONSE TYPES ==================

/**
 * Create conversation data
 */
export interface CreateConversationData {
  type: ConversationType;
  participantIds: string[];
  jobId?: string;
  title?: string;
  description?: string;
}

/**
 * Send message data
 */
export interface SendMessageData {
  conversationId: string;
  content: string;
  type?: MessageType;
  replyToId?: string;
  file?: File;
  priority?: MessagePriority;
}

/**
 * Chat API responses
 */
export interface ChatApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export interface ConversationsResponse {
  conversations: Conversation[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

export interface MessagesResponse {
  messages: Message[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

// ================== WEBSOCKET TYPES ==================

/**
 * WebSocket message types
 */
export type WebSocketMessageType = 
  | 'message'
  | 'typing_start'
  | 'typing_stop'
  | 'user_online'
  | 'user_offline'
  | 'message_read'
  | 'conversation_updated'
  | 'reaction_added'
  | 'reaction_removed'
  | 'file_uploaded';

/**
 * WebSocket message payload
 */
export interface WebSocketMessage {
  type: WebSocketMessageType;
  conversationId?: string;
  data: any;
  timestamp: string;
  userId?: string;
}

/**
 * WebSocket connection state
 */
export interface WebSocketState {
  isConnected: boolean;
  isConnecting: boolean;
  lastConnected?: string;
  reconnectAttempts: number;
  maxReconnectAttempts: number;
  reconnectDelay: number;
}

// ================== CHAT SETTINGS TYPES ==================

/**
 * Chat settings
 */
export interface ChatSettings {
  // Notifications
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  desktopNotifications: boolean;
  vibrationEnabled: boolean;
  
  // Appearance
  theme: 'light' | 'dark' | 'auto';
  fontSize: 'small' | 'medium' | 'large';
  bubbleStyle: 'modern' | 'classic';
  showTimestamps: boolean;
  showReadReceipts: boolean;
  
  // Privacy
  showOnlineStatus: boolean;
  showLastSeen: boolean;
  allowFileSharing: boolean;
  allowVoiceMessages: boolean;
  
  // Behavior
  autoTranslate: boolean;
  sendOnEnter: boolean;
  showTypingIndicators: boolean;
  autoArchiveCompleted: boolean;
  
  // Language
  language: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
}

// ================== CHAT FILTERS & SEARCH ==================

/**
 * Message search filters
 */
export interface MessageSearchFilters {
  query: string;
  conversationId?: string;
  senderId?: string;
  messageType?: MessageType;
  dateFrom?: string;
  dateTo?: string;
  hasAttachments?: boolean;
}

/**
 * Conversation filters
 */
export interface ConversationFilters {
  type?: ConversationType;
  status?: ConversationStatus;
  hasUnread?: boolean;
  isArchived?: boolean;
  jobId?: string;
}

// ================== NOTIFICATION TYPES ==================

/**
 * Chat notification
 */
export interface ChatNotification {
  id: string;
  type: 'new_message' | 'mention' | 'file_shared' | 'system_update';
  title: string;
  body: string;
  conversationId: string;
  messageId?: string;
  senderId?: string;
  timestamp: string;
  isRead: boolean;
  actions?: Array<{
    label: string;
    action: string;
  }>;
}

// ================== UTILITY TYPES ==================

/**
 * Message formatting options
 */
export interface MessageFormatOptions {
  showTimestamp?: boolean;
  showSender?: boolean;
  showReadReceipt?: boolean;
  maxLength?: number;
  dateFormat?: string;
  timeFormat?: '12h' | '24h';
}

/**
 * Chat statistics
 */
export interface ChatStatistics {
  totalConversations: number;
  activeConversations: number;
  totalMessages: number;
  unreadMessages: number;
  filesShared: number;
  averageResponseTime: number; // in minutes
  mostActiveHour: number; // 0-23
  messagingStreak: number; // days
}

// ================== TYPE GUARDS ==================

/**
 * Type guard for text messages
 */
export const isTextMessage = (message: Message): boolean => {
  return message.type === 'TEXT' && !message.isDeleted;
};

/**
 * Type guard for file messages
 */
export const isFileMessage = (message: Message): boolean => {
  return ['IMAGE', 'FILE', 'VOICE'].includes(message.type) && !!message.fileUrl;
};

/**
 * Type guard for system messages
 */
export const isSystemMessage = (message: Message): boolean => {
  return message.type === 'SYSTEM' && !!message.systemType;
};

/**
 * Type guard for job conversations
 */
export const isJobConversation = (conversation: Conversation): boolean => {
  return conversation.type === 'JOB' && !!conversation.jobId;
};

// ================== UTILITY FUNCTIONS ==================

/**
 * Get conversation display name
 */
export const getConversationDisplayName = (conversation: Conversation, currentUserId: string): string => {
  if (conversation.title) {
    return conversation.title;
  }
  
  if (conversation.type === 'JOB' && conversation.job) {
    return conversation.job.title;
  }
  
  // For direct conversations, show other participant's name
  const otherParticipant = conversation.participants.find(p => p.userId !== currentUserId);
  if (otherParticipant?.user) {
    return `${otherParticipant.user.firstName || ''} ${otherParticipant.user.lastName || ''}`.trim() 
           || otherParticipant.user.id;
  }
  
  return 'Unknown Conversation';
};

/**
 * Format message timestamp
 */
export const formatMessageTime = (timestamp: string, format: '12h' | '24h' = '12h'): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
    hour12: format === '12h'
  };
  
  if (diffInDays === 0) {
    // Today - show only time
    return date.toLocaleTimeString([], timeOptions);
  } else if (diffInDays === 1) {
    // Yesterday
    return `Yesterday ${date.toLocaleTimeString([], timeOptions)}`;
  } else if (diffInDays < 7) {
    // This week - show day and time
    return `${date.toLocaleDateString([], { weekday: 'short' })} ${date.toLocaleTimeString([], timeOptions)}`;
  } else {
    // Older - show date and time
    return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} ${date.toLocaleTimeString([], timeOptions)}`;
  }
};

/**
 * Get file type icon
 */
export const getFileTypeIcon = (mimeType: string): string => {
  if (mimeType.startsWith('image/')) return '🖼️';
  if (mimeType.startsWith('video/')) return '🎥';
  if (mimeType.startsWith('audio/')) return '🎵';
  if (mimeType.includes('pdf')) return '📄';
  if (mimeType.includes('document') || mimeType.includes('word')) return '📝';
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return '📊';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return '📽️';
  return '📎';
};

// ================== CONSTANTS ==================

/**
 * Chat constants
 */
export const CHAT_CONSTANTS = {
  MAX_MESSAGE_LENGTH: 5000,
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  TYPING_TIMEOUT: 3000, // 3 seconds
  RECONNECT_DELAY: 1000, // 1 second
  MAX_RECONNECT_ATTEMPTS: 5,
  MESSAGE_FETCH_LIMIT: 50,
  CONVERSATION_FETCH_LIMIT: 20,
} as const;