import React, {
	createContext,
	useContext,
	useEffect,
	useState,
	useRef,
	ReactNode,
} from "react";
import { useClerkAuthContext } from "./ClerkAuthContext";

// Types matching your backend Prisma schema
export type MessageType = "TEXT" | "IMAGE" | "FILE";

export interface Message {
	id: string;
	content: string;
	type: MessageType;
	senderId: string;
	conversationId: string;
	attachmentUrl?: string;
	attachmentName?: string;
	attachmentSize?: number;
	readAt?: string;
	createdAt: string;
	updatedAt: string;
	// Populated sender info
	sender?: {
		id: string;
		firstName?: string;
		lastName?: string;
		avatar?: string;
		role: "CLIENT" | "MECHANIC" | "ADMIN";
	};
}

export interface Conversation {
	id: string;
	jobId: string;
	clientId: string;
	mechanicId: string;
	lastMessageAt?: string;
	createdAt: string;
	updatedAt: string;
	// Populated data
	job?: {
		id: string;
		title: string;
		description: string;
		status: string;
	};
	client?: {
		id: string;
		firstName?: string;
		lastName?: string;
		avatar?: string;
	};
	mechanic?: {
		id: string;
		firstName?: string;
		lastName?: string;
		avatar?: string;
	};
	messages?: Message[];
	unreadCount?: number;
}

export interface ChatState {
	conversations: Conversation[];
	activeConversation: Conversation | null;
	messages: Message[];
	isConnected: boolean;
	isLoading: boolean;
	typingUsers: Set<string>;
	onlineUsers: Set<string>;
	unreadCounts: Map<string, number>;
}

export interface SendMessageData {
	content: string;
	type: MessageType;
	conversationId: string;
	attachment?: File;
}

export interface ChatContextType extends ChatState {
	// Connection management
	connect: () => void;
	disconnect: () => void;

	// Conversation management
	loadConversations: () => Promise<void>;
	createConversation: (
		jobId: string,
		participantId: string
	) => Promise<Conversation>;
	setActiveConversation: (conversation: Conversation | null) => void;

	// Message management
	sendMessage: (data: SendMessageData) => Promise<void>;
	loadMessages: (conversationId: string, page?: number) => Promise<Message[]>;
	markAsRead: (conversationId: string) => Promise<void>;

	// Real-time features
	startTyping: (conversationId: string) => void;
	stopTyping: (conversationId: string) => void;

	// File management
	uploadFile: (file: File, conversationId: string) => Promise<string>;

	// Search
	searchMessages: (
		query: string,
		conversationId?: string
	) => Promise<Message[]>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

// WebSocket events matching your backend
const WS_EVENTS = {
	// Outgoing
	JOIN_CONVERSATION: "join_conversation",
	LEAVE_CONVERSATION: "leave_conversation",
	SEND_MESSAGE: "send_message",
	TYPING_START: "typing_start",
	TYPING_STOP: "typing_stop",
	MARK_READ: "mark_read",

	// Incoming
	MESSAGE_RECEIVED: "message_received",
	MESSAGE_SENT: "message_sent",
	USER_TYPING: "user_typing",
	USER_STOPPED_TYPING: "user_stopped_typing",
	USER_ONLINE: "user_online",
	USER_OFFLINE: "user_offline",
	MESSAGE_READ: "message_read",
	CONVERSATION_UPDATED: "conversation_updated",
} as const;

// API configuration
const API_BASE_URL =
	process.env.REACT_APP_API_URL || "http://localhost:3001/api";
const WS_URL = process.env.REACT_APP_WS_URL || "ws://localhost:3001";

export const ChatProvider: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	const { user, getToken, isAuthenticated } = useClerkAuthContext();
	const [chatState, setChatState] = useState<ChatState>({
		conversations: [],
		activeConversation: null,
		messages: [],
		isConnected: false,
		isLoading: false,
		typingUsers: new Set(),
		onlineUsers: new Set(),
		unreadCounts: new Map(),
	});

	const socketRef = useRef<WebSocket | null>(null);
	const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const typingTimeoutRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

	// API utilities
	const apiRequest = React.useCallback(
		async (endpoint: string, options: RequestInit = {}): Promise<any> => {
			const token = await getToken();
			const config: RequestInit = {
				headers: {
					"Content-Type": "application/json",
					...(token && { Authorization: `Bearer ${token}` }),
					...options.headers,
				},
				...options,
			};

			const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

			if (!response.ok) {
				const errorData = await response
					.json()
					.catch(() => ({ message: "Network error" }));
				throw new Error(
					errorData.message || `HTTP error! status: ${response.status}`
				);
			}

			return response.json();
		},
		[getToken]
	);

	// Helper functions for WebSocket handling
	const handleUserTyping = React.useCallback(
		(userId: string, conversationId: string, isTyping: boolean) => {
			if (userId === user?.id) return; // Don't show own typing

			setChatState((prev) => {
				const newTypingUsers = new Set(prev.typingUsers);
				const typingKey = `${userId}-${conversationId}`;

				if (isTyping) {
					newTypingUsers.add(typingKey);

					// Clear existing timeout for this user
					const existingTimeout = typingTimeoutRef.current.get(typingKey);
					if (existingTimeout) {
						clearTimeout(existingTimeout);
					}

					// Set new timeout to auto-stop typing
					const timeout = setTimeout(() => {
						setChatState((current) => {
							const updatedTypingUsers = new Set(current.typingUsers);
							updatedTypingUsers.delete(typingKey);
							return { ...current, typingUsers: updatedTypingUsers };
						});
						typingTimeoutRef.current.delete(typingKey);
					}, 3000);

					typingTimeoutRef.current.set(typingKey, timeout);
				} else {
					newTypingUsers.delete(typingKey);
					const timeout = typingTimeoutRef.current.get(typingKey);
					if (timeout) {
						clearTimeout(timeout);
						typingTimeoutRef.current.delete(typingKey);
					}
				}

				return { ...prev, typingUsers: newTypingUsers };
			});
		},
		[user?.id]
	);

	const handleMessageRead = React.useCallback(
		(payload: {
			conversationId: string;
			userId: string;
			messageId: string;
		}) => {
			setChatState((prev) => ({
				...prev,
				messages: prev.messages.map((msg) =>
					msg.id === payload.messageId
						? { ...msg, readAt: new Date().toISOString() }
						: msg
				),
			}));
		},
		[]
	);

	const handleConversationUpdate = React.useCallback(
		(conversation: Conversation) => {
			setChatState((prev) => ({
				...prev,
				conversations: prev.conversations.map((conv) =>
					conv.id === conversation.id ? conversation : conv
				),
			}));
		},
		[]
	);

	const handleNewMessage = React.useCallback(
		(message: Message) => {
			setChatState((prev) => {
				// Add to messages if it's for the active conversation
				const newMessages =
					prev.activeConversation?.id === message.conversationId
						? [...prev.messages, message]
						: prev.messages;

				// Update unread counts
				const newUnreadCounts = new Map(prev.unreadCounts);
				if (message.senderId !== user?.id) {
					const currentCount = newUnreadCounts.get(message.conversationId) || 0;
					newUnreadCounts.set(message.conversationId, currentCount + 1);
				}

				// Update conversations list
				const updatedConversations = prev.conversations.map((conv) => {
					if (conv.id === message.conversationId) {
						return {
							...conv,
							lastMessageAt: message.createdAt,
							messages: conv.messages ? [...conv.messages, message] : [message],
						};
					}
					return conv;
				});

				return {
					...prev,
					messages: newMessages,
					conversations: updatedConversations,
					unreadCounts: newUnreadCounts,
				};
			});
		},
		[user?.id]
	);

	// WebSocket message handler
	const handleWebSocketMessage = React.useCallback(
		(data: any) => {
			const { type, payload } = data;

			switch (type) {
				case WS_EVENTS.MESSAGE_RECEIVED:
					handleNewMessage(payload);
					break;

				case WS_EVENTS.USER_TYPING:
					handleUserTyping(payload.userId, payload.conversationId, true);
					break;

				case WS_EVENTS.USER_STOPPED_TYPING:
					handleUserTyping(payload.userId, payload.conversationId, false);
					break;

				case WS_EVENTS.USER_ONLINE:
					setChatState((prev) => ({
						...prev,
						onlineUsers: new Set(
							Array.from(prev.onlineUsers).concat(payload.userId)
						),
					}));
					break;

				case WS_EVENTS.USER_OFFLINE:
					setChatState((prev) => {
						const newOnlineUsers = new Set(prev.onlineUsers);
						newOnlineUsers.delete(payload.userId);
						return { ...prev, onlineUsers: newOnlineUsers };
					});
					break;

				case WS_EVENTS.MESSAGE_READ:
					handleMessageRead(payload);
					break;

				case WS_EVENTS.CONVERSATION_UPDATED:
					handleConversationUpdate(payload);
					break;

				default:
					console.log("Unhandled WebSocket message:", type, payload);
			}
		},
		[
			handleNewMessage,
			handleUserTyping,
			handleMessageRead,
			handleConversationUpdate,
		]
	);

	// API methods
	const loadConversations = React.useCallback(async (): Promise<void> => {
		try {
			setChatState((prev) => ({ ...prev, isLoading: true }));
			
			// Check feature flag first - if backend is disabled, use mock data immediately
			const isChatBackendEnabled = process.env.REACT_APP_CHAT_BACKEND_ENABLED === 'true';
			
			if (!isChatBackendEnabled) {
				console.log("Chat backend disabled, using mock conversations");
				
				// Mock conversation data for when backend is disabled
				const mockConversations: Conversation[] = [
					{
						id: "support-chat",
						jobId: "support-job-1",
						clientId: user?.id || "current-user",
						mechanicId: "support-1",
						lastMessageAt: new Date().toISOString(),
						createdAt: new Date().toISOString(),
						updatedAt: new Date().toISOString(),
						job: {
							id: "support-job-1",
							title: "Support Request",
							description: "General support and assistance",
							status: "ACTIVE"
						},
						client: {
							id: user?.id || "current-user",
							firstName: user?.firstName || "User",
							lastName: user?.lastName || "",
							avatar: user?.avatar
						},
						mechanic: {
							id: "support-1",
							firstName: "Support",
							lastName: "Team",
							avatar: undefined
						},
						unreadCount: 0
					}
				];

				setChatState((prev) => ({
					...prev,
					conversations: mockConversations,
					unreadCounts: new Map(),
					isLoading: false,
				}));
				return;
			}
			
			// Try backend if enabled
			try {
				const response = await apiRequest("/conversations");
				const unreadCounts = new Map();
				response.conversations.forEach((conv: Conversation) => {
					if (conv.unreadCount && conv.unreadCount > 0) {
						unreadCounts.set(conv.id, conv.unreadCount);
					}
				});

				setChatState((prev) => ({
					...prev,
					conversations: response.conversations,
					unreadCounts,
					isLoading: false,
				}));
			} catch (apiError) {
				console.warn("Backend not available, using mock data for conversations");
				
				// This fallback is already handled above by the feature flag check
				// but kept for extra safety if the flag isn't set
				setChatState((prev) => ({
					...prev,
					conversations: [],
					unreadCounts: new Map(),
					isLoading: false,
				}));
			}
		} catch (error) {
			console.error("Failed to load conversations:", error);
			setChatState((prev) => ({ ...prev, isLoading: false }));
		}
	}, [apiRequest, user?.id, user?.firstName, user?.lastName, user?.avatar]);

	const loadMessages = React.useCallback(
		async (conversationId: string, page: number = 1): Promise<Message[]> => {
			// Check feature flag first - if backend is disabled, use mock data immediately
			const isChatBackendEnabled = process.env.REACT_APP_CHAT_BACKEND_ENABLED === 'true';
			
			if (!isChatBackendEnabled) {
				console.log("Chat backend disabled, using mock messages for conversation:", conversationId);
				
				// Mock messages for when backend is disabled
				const mockMessages: Message[] = [
					{
						id: "mock-msg-1",
						content: "Hello! How can we help you today?",
						type: "TEXT",
						senderId: "support-1",
						conversationId: conversationId,
						createdAt: new Date(Date.now() - 60000).toISOString(), // 1 minute ago
						updatedAt: new Date(Date.now() - 60000).toISOString(),
						sender: {
							id: "support-1",
							firstName: "Support",
							lastName: "Team",
							role: "ADMIN",
							avatar: undefined
						}
					},
					{
						id: "mock-msg-2",
						content: "I'm here to assist you with any questions about UpworkMech. Feel free to ask about finding mechanics, posting jobs, or anything else!",
						type: "TEXT",
						senderId: "support-1",
						conversationId: conversationId,
						createdAt: new Date().toISOString(),
						updatedAt: new Date().toISOString(),
						sender: {
							id: "support-1",
							firstName: "Support",
							lastName: "Team",
							role: "ADMIN",
							avatar: undefined
						}
					}
				];

				setChatState((prev) => ({
					...prev,
					messages: page === 1 ? mockMessages : [...mockMessages, ...prev.messages],
				}));

				return mockMessages;
			}
			
			// Try backend if enabled
			try {
				const response = await apiRequest(
					`/conversations/${conversationId}/messages?page=${page}&limit=50`
				);
				const messages = response.messages;

				setChatState((prev) => ({
					...prev,
					messages: page === 1 ? messages : [...messages, ...prev.messages],
				}));

				return messages;
			} catch (error) {
				console.warn("Backend not available, fallback to mock messages for conversation:", conversationId);
				
				// This fallback is already handled above by the feature flag check
				// Return empty array as fallback
				const emptyMessages: Message[] = [];
				
				setChatState((prev) => ({
					...prev,
					messages: emptyMessages,
				}));

				return emptyMessages;
			}
		},
		[apiRequest]
	);

	const markAsRead = React.useCallback(
		async (conversationId: string): Promise<void> => {
			try {
				if (socketRef.current?.readyState === WebSocket.OPEN) {
					socketRef.current.send(
						JSON.stringify({
							type: WS_EVENTS.MARK_READ,
							payload: { conversationId },
						})
					);
				}

				// Update local state
				setChatState((prev) => {
					const newUnreadCounts = new Map(prev.unreadCounts);
					newUnreadCounts.delete(conversationId);
					return { ...prev, unreadCounts: newUnreadCounts };
				});
			} catch (error) {
				console.error("Failed to mark as read:", error);
			}
		},
		[]
	);

	const uploadFile = React.useCallback(
		async (file: File, conversationId: string): Promise<string> => {
			try {
				const token = await getToken();
				const formData = new FormData();
				formData.append("file", file);
				formData.append("conversationId", conversationId);

				const response = await fetch(`${API_BASE_URL}/upload`, {
					method: "POST",
					headers: {
						Authorization: `Bearer ${token}`,
					},
					body: formData,
				});

				if (!response.ok) {
					throw new Error("Failed to upload file");
				}

				const data = await response.json();
				return data.url;
			} catch (error) {
				console.error("Failed to upload file:", error);
				throw error;
			}
		},
		[getToken]
	);

	// WebSocket connection management
	const connect = React.useCallback(async () => {
		// Check feature flag first - if WebSocket is disabled, don't connect
		const isWebSocketEnabled = process.env.REACT_APP_WEBSOCKET_ENABLED === 'true';
		
		if (!isWebSocketEnabled) {
			console.log("WebSocket disabled by feature flag");
			return;
		}
		
		if (
			!isAuthenticated ||
			socketRef.current?.readyState === WebSocket.OPEN
		) {
			return;
		}

		try {
			const token = await getToken();
			if (!token) {
				console.log("No token available for WebSocket connection");
				return;
			}

			const ws = new WebSocket(`${WS_URL}?token=${encodeURIComponent(token)}`);

			ws.onopen = () => {
				console.log("WebSocket connected");
				setChatState((prev) => ({ ...prev, isConnected: true }));

				// Clear any reconnection timeout
				if (reconnectTimeoutRef.current) {
					clearTimeout(reconnectTimeoutRef.current);
					reconnectTimeoutRef.current = null;
				}
			};

			ws.onmessage = (event) => {
				try {
					const data = JSON.parse(event.data);
					handleWebSocketMessage(data);
				} catch (error) {
					console.error("Failed to parse WebSocket message:", error);
				}
			};

			ws.onclose = (event) => {
				console.log("WebSocket closed:", event.code, event.reason);
				setChatState((prev) => ({
					...prev,
					isConnected: false,
					typingUsers: new Set(),
				}));

				// Auto-reconnect if not a clean close
				if (event.code !== 1000 && isAuthenticated) {
					reconnectTimeoutRef.current = setTimeout(() => {
						connect();
					}, 3000);
				}
			};

			ws.onerror = (error) => {
				console.error("WebSocket error:", error);
			};

			socketRef.current = ws;
		} catch (error) {
			console.error("Failed to connect WebSocket:", error);
		}
	}, [isAuthenticated, getToken, handleWebSocketMessage]);

	const disconnect = React.useCallback(() => {
		if (socketRef.current) {
			socketRef.current.close(1000, "Manual disconnect");
			socketRef.current = null;
		}
		if (reconnectTimeoutRef.current) {
			clearTimeout(reconnectTimeoutRef.current);
			reconnectTimeoutRef.current = null;
		}
		setChatState((prev) => ({
			...prev,
			isConnected: false,
			typingUsers: new Set(),
			onlineUsers: new Set(),
		}));
	}, []);

	const createConversation = React.useCallback(
		async (jobId: string, participantId: string): Promise<Conversation> => {
			try {
				const response = await apiRequest("/conversations", {
					method: "POST",
					body: JSON.stringify({ jobId, participantId }),
				});

				const newConversation = response.conversation;
				setChatState((prev) => ({
					...prev,
					conversations: [newConversation, ...prev.conversations],
				}));

				return newConversation;
			} catch (error) {
				console.error("Failed to create conversation:", error);
				throw error;
			}
		},
		[apiRequest]
	);

	const setActiveConversation = React.useCallback(
		(conversation: Conversation | null) => {
			// Leave previous conversation
			if (
				chatState.activeConversation &&
				socketRef.current?.readyState === WebSocket.OPEN
			) {
				socketRef.current.send(
					JSON.stringify({
						type: WS_EVENTS.LEAVE_CONVERSATION,
						payload: { conversationId: chatState.activeConversation.id },
					})
				);
			}

			setChatState((prev) => ({
				...prev,
				activeConversation: conversation,
				messages: [],
			}));

			// Join new conversation
			if (conversation && socketRef.current?.readyState === WebSocket.OPEN) {
				socketRef.current.send(
					JSON.stringify({
						type: WS_EVENTS.JOIN_CONVERSATION,
						payload: { conversationId: conversation.id },
					})
				);

				// Load messages for this conversation
				loadMessages(conversation.id);

				// Mark as read
				markAsRead(conversation.id);
			}
		},
		[chatState.activeConversation, loadMessages, markAsRead]
	);

	const sendMessage = React.useCallback(
		async (data: SendMessageData): Promise<void> => {
			try {
				let attachmentUrl: string | undefined;

				// Upload file if present
				if (data.attachment) {
					attachmentUrl = await uploadFile(
						data.attachment,
						data.conversationId
					);
				}

				const messageData = {
					content: data.content,
					type: data.type,
					conversationId: data.conversationId,
					...(attachmentUrl && {
						attachmentUrl,
						attachmentName: data.attachment?.name,
						attachmentSize: data.attachment?.size,
					}),
				};

				// Send via WebSocket for real-time delivery
				if (socketRef.current?.readyState === WebSocket.OPEN) {
					socketRef.current.send(
						JSON.stringify({
							type: WS_EVENTS.SEND_MESSAGE,
							payload: messageData,
						})
					);
				} else {
					// Fallback to HTTP if WebSocket is not available
					await apiRequest("/messages", {
						method: "POST",
						body: JSON.stringify(messageData),
					});
				}
			} catch (error) {
				console.error("Failed to send message:", error);
				throw error;
			}
		},
		[uploadFile, apiRequest]
	);

	const startTyping = React.useCallback((conversationId: string) => {
		if (socketRef.current?.readyState === WebSocket.OPEN) {
			socketRef.current.send(
				JSON.stringify({
					type: WS_EVENTS.TYPING_START,
					payload: { conversationId },
				})
			);
		}
	}, []);

	const stopTyping = React.useCallback((conversationId: string) => {
		if (socketRef.current?.readyState === WebSocket.OPEN) {
			socketRef.current.send(
				JSON.stringify({
					type: WS_EVENTS.TYPING_STOP,
					payload: { conversationId },
				})
			);
		}
	}, []);

	const searchMessages = React.useCallback(
		async (query: string, conversationId?: string): Promise<Message[]> => {
			try {
				const params = new URLSearchParams({ query });
				if (conversationId) {
					params.append("conversationId", conversationId);
				}

				const response = await apiRequest(
					`/messages/search?${params.toString()}`
				);
				return response.messages;
			} catch (error) {
				console.error("Failed to search messages:", error);
				throw error;
			}
		},
		[apiRequest]
	);

	// Effects
	useEffect(() => {
		if (isAuthenticated) {
			connect();
			loadConversations();
		} else {
			disconnect();
		}
	}, [isAuthenticated, connect, disconnect, loadConversations]);

	// Cleanup on unmount
	useEffect(() => {
		// Copy ref value to a local variable
		const typingTimeouts = typingTimeoutRef.current;
		return () => {
			typingTimeouts.forEach((timeout) => clearTimeout(timeout));
			typingTimeouts.clear();

			// Clear reconnect timeout
			if (reconnectTimeoutRef.current) {
				clearTimeout(reconnectTimeoutRef.current);
			}

			// Close WebSocket connection
			if (socketRef.current) {
				socketRef.current.close(1000, "Component unmounting");
			}
		};
	}, []);

	const contextValue: ChatContextType = {
		...chatState,
		connect,
		disconnect,
		loadConversations,
		createConversation,
		setActiveConversation,
		sendMessage,
		loadMessages,
		markAsRead,
		startTyping,
		stopTyping,
		uploadFile,
		searchMessages,
	};

	return (
		<ChatContext.Provider value={contextValue}>{children}</ChatContext.Provider>
	);
};

// Custom hook for using chat context
export const useChat = (): ChatContextType => {
	const context = useContext(ChatContext);
	if (context === undefined) {
		throw new Error("useChat must be used within a ChatProvider");
	}
	return context;
};

export default ChatContext;
