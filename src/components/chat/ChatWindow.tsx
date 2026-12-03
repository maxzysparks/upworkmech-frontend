import React, { useState, useEffect, useRef, useCallback } from "react";
import {
	Send,
	Paperclip,
	Image,
	X,
	Download,
	Phone,
	Video,
	MoreVertical,
	Clock,
	Check,
	CheckCheck,
	Minimize2,
	AlertCircle,
} from "lucide-react";

// Types
interface Message {
	id: string;
	chatId: string;
	senderId: string;
	content: string;
	messageType: "TEXT" | "IMAGE" | "FILE";
	fileUrl?: string;
	fileName?: string;
	fileSize?: number;
	createdAt: string;
	readBy: string[];
	isEdited?: boolean;
}

interface ChatParticipant {
	id: string;
	firstName: string;
	lastName: string;
	avatar?: string;
	role: "CLIENT" | "MECHANIC" | "ADMIN";
	isOnline: boolean;
	lastSeen?: string;
}

interface Chat {
	id: string;
	jobId: string;
	participants: ChatParticipant[];
	createdAt: string;
	updatedAt: string;
}

interface ChatWindowProps {
	chatId: string;
	currentUserId: string;
	onClose?: () => void;
	isMinimized?: boolean;
	onMinimize?: () => void;
}

// Enhanced WebSocket hook with error handling
const useWebSocket = (chatId: string, currentUserId: string) => {
	const [isConnected, setIsConnected] = useState(false);
	const [connectionError, setConnectionError] = useState<string | null>(null);
	const [messages, setMessages] = useState<Message[]>([]);
	const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

	// Simulate connection and initial data loading
	useEffect(() => {
		const connectWebSocket = () => {
			setIsLoading(true);
			setConnectionError(null);

			// Simulate connection delay
			setTimeout(() => {
				try {
					// Mock initial messages
					const initialMessages: Message[] = [
						{
							id: "1",
							chatId,
							senderId: "other-user",
							content: "Hello! How can I help you with your vehicle today?",
							messageType: "TEXT",
							createdAt: new Date(Date.now() - 3600000).toISOString(),
							readBy: ["other-user"],
						},
						{
							id: "2",
							chatId,
							senderId: currentUserId,
							content: "Hi there! I need help with my car engine.",
							messageType: "TEXT",
							createdAt: new Date(Date.now() - 1800000).toISOString(),
							readBy: [currentUserId, "other-user"],
						},
					];

					setMessages(initialMessages);
					setOnlineUsers(["other-user"]);
					setIsConnected(true);
					setIsLoading(false);
				} catch (error) {
					setConnectionError("Failed to connect to chat");
					setIsConnected(false);
					setIsLoading(false);

					// Retry connection after 5 seconds
					reconnectTimeoutRef.current = setTimeout(connectWebSocket, 5000);
				}
			}, 1000);
		};

		connectWebSocket();

		return () => {
			if (reconnectTimeoutRef.current) {
				clearTimeout(reconnectTimeoutRef.current);
			}
		};
	}, [chatId, currentUserId]);

	const sendMessage = useCallback(
		(
			content: string,
			messageType: "TEXT" | "IMAGE" | "FILE" = "TEXT",
			fileData?: any
		) => {
			if (!isConnected) {
				setConnectionError("Cannot send message - not connected");
				return;
			}

			const newMessage: Message = {
				id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
				chatId,
				senderId: currentUserId,
				content,
				messageType,
				createdAt: new Date().toISOString(),
				readBy: [currentUserId],
				...fileData,
			};

			setMessages((prev) => [...prev, newMessage]);

			// Simulate server response
			setTimeout(() => {
				const responses = [
					"Thanks for your message! I'll help you with that.",
					"I understand your concern. Let me check that for you.",
					"That sounds like a common issue. I can definitely help.",
					"Great! I'll get back to you with a solution shortly.",
				];

				const randomResponse =
					responses[Math.floor(Math.random() * responses.length)];

				const responseMessage: Message = {
					id: `msg_${Date.now() + 1}_${Math.random()
						.toString(36)
						.substr(2, 9)}`,
					chatId,
					senderId: "other-user",
					content: randomResponse,
					messageType: "TEXT",
					createdAt: new Date().toISOString(),
					readBy: ["other-user"],
				};
				setMessages((prev) => [...prev, responseMessage]);
			}, Math.random() * 2000 + 1000); // Random delay between 1-3 seconds
		},
		[chatId, currentUserId, isConnected]
	);

	const markAsRead = useCallback(
		(messageId: string) => {
			setMessages((prev) =>
				prev.map((msg) =>
					msg.id === messageId && !msg.readBy.includes(currentUserId)
						? { ...msg, readBy: [...msg.readBy, currentUserId] }
						: msg
				)
			);
		},
		[currentUserId]
	);

	const retryConnection = useCallback(() => {
		setConnectionError(null);
		setIsConnected(false);
		setIsLoading(true);

		setTimeout(() => {
			setIsConnected(true);
			setIsLoading(false);
		}, 1000);
	}, []);

	return {
		isConnected,
		connectionError,
		isLoading,
		messages,
		onlineUsers,
		sendMessage,
		markAsRead,
		retryConnection,
	};
};

// Main ChatWindow Component
const ChatWindow: React.FC<ChatWindowProps> = ({
	chatId,
	currentUserId,
	onClose,
	isMinimized = false,
	onMinimize,
}) => {
	const [newMessage, setNewMessage] = useState("");
	const [isTyping, setIsTyping] = useState(false);
	const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
	const [chatInfo] = useState<Chat>({
		id: chatId,
		jobId: "job-123",
		participants: [
			{
				id: currentUserId,
				firstName: "You",
				lastName: "",
				role: "CLIENT",
				isOnline: true,
			},
			{
				id: "other-user",
				firstName: "John",
				lastName: "Smith",
				avatar:
					"https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face",
				role: "MECHANIC",
				isOnline: true,
			},
		],
		createdAt: new Date().toISOString(),
		updatedAt: new Date().toISOString(),
	});

	const messagesEndRef = useRef<HTMLDivElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const imageInputRef = useRef<HTMLInputElement>(null);
	const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	const {
		isConnected,
		connectionError,
		isLoading,
		messages,
		onlineUsers,
		sendMessage,
		markAsRead,
		retryConnection,
	} = useWebSocket(chatId, currentUserId);

	// Auto-scroll to bottom when new messages arrive
	useEffect(() => {
		if (messagesEndRef.current && !isMinimized) {
			messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
		}
	}, [messages, isMinimized]);

	// Mark unread messages as read
	useEffect(() => {
		if (isMinimized) return;

		const unreadMessages = messages.filter(
			(msg) =>
				msg.senderId !== currentUserId && !msg.readBy.includes(currentUserId)
		);

		unreadMessages.forEach((msg) => {
			markAsRead(msg.id);
		});
	}, [messages, currentUserId, markAsRead, isMinimized]);

	// Auto-resize textarea
	useEffect(() => {
		if (textareaRef.current) {
			textareaRef.current.style.height = "auto";
			textareaRef.current.style.height = `${Math.min(
				textareaRef.current.scrollHeight,
				100
			)}px`;
		}
	}, [newMessage]);

	// Cleanup timeouts
	useEffect(() => {
		return () => {
			if (typingTimeoutRef.current) {
				clearTimeout(typingTimeoutRef.current);
			}
		};
	}, []);

	const handleSendMessage = useCallback(() => {
		const trimmedMessage = newMessage.trim();
		if (trimmedMessage && isConnected) {
			sendMessage(trimmedMessage);
			setNewMessage("");
			setIsTyping(false);
			if (typingTimeoutRef.current) {
				clearTimeout(typingTimeoutRef.current);
			}
		}
	}, [newMessage, isConnected, sendMessage]);

	const handleKeyPress = useCallback(
		(e: React.KeyboardEvent) => {
			if (e.key === "Enter" && !e.shiftKey) {
				e.preventDefault();
				handleSendMessage();
			}
		},
		[handleSendMessage]
	);

	const handleTyping = useCallback(
		(value: string) => {
			setNewMessage(value);

			if (!isTyping && value.trim()) {
				setIsTyping(true);
			}

			if (typingTimeoutRef.current) {
				clearTimeout(typingTimeoutRef.current);
			}

			typingTimeoutRef.current = setTimeout(() => {
				setIsTyping(false);
			}, 1000);
		},
		[isTyping]
	);

	const handleFileUpload = useCallback(
		async (file: File, type: "IMAGE" | "FILE") => {
			if (!file) return;

			// Validate file size (max 10MB)
			if (file.size > 10 * 1024 * 1024) {
				alert("File size must be less than 10MB");
				return;
			}

			// Validate file type for images
			if (type === "IMAGE" && !file.type.startsWith("image/")) {
				alert("Please select a valid image file");
				return;
			}

			try {
				const fileUrl = URL.createObjectURL(file);
				const fileName = file.name;
				const fileSize = file.size;

				sendMessage(type === "IMAGE" ? "" : fileName, type, {
					fileUrl,
					fileName,
					fileSize,
				});
			} catch (error) {
				console.error("Error uploading file:", error);
				alert("Failed to upload file. Please try again.");
			}
		},
		[sendMessage]
	);

	const formatTime = useCallback((dateString: string) => {
		const date = new Date(dateString);
		const now = new Date();
		const diffInHours =
			Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60);

		if (diffInHours < 24) {
			return date.toLocaleTimeString([], {
				hour: "2-digit",
				minute: "2-digit",
			});
		} else {
			return date.toLocaleDateString([], { month: "short", day: "numeric" });
		}
	}, []);

	const formatFileSize = useCallback((bytes: number) => {
		if (bytes === 0) return "0 Bytes";
		const k = 1024;
		const sizes = ["Bytes", "KB", "MB", "GB"];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
	}, []);

	const getMessageStatus = useCallback(
		(message: Message) => {
			if (message.senderId === currentUserId) {
				const otherParticipants = chatInfo.participants.filter(
					(p) => p.id !== currentUserId
				);
				const readByOthers = message.readBy.filter(
					(id) => id !== currentUserId
				);

				if (
					readByOthers.length === otherParticipants.length &&
					otherParticipants.length > 0
				) {
					return "read";
				} else if (readByOthers.length > 0) {
					return "delivered";
				}
				return "sent";
			}
			return null;
		},
		[currentUserId, chatInfo.participants]
	);

	const renderMessageStatus = useCallback(
		(message: Message) => {
			const status = getMessageStatus(message);

			switch (status) {
				case "sent":
					return <Check className="w-3 h-3 text-gray-400" />;
				case "delivered":
					return <CheckCheck className="w-3 h-3 text-gray-400" />;
				case "read":
					return <CheckCheck className="w-3 h-3 text-blue-500" />;
				default:
					return null;
			}
		},
		[getMessageStatus]
	);

	const renderMessage = useCallback(
		(message: Message) => {
			const isOwn = message.senderId === currentUserId;
			const sender = chatInfo.participants.find(
				(p) => p.id === message.senderId
			);

			return (
				<div
					key={message.id}
					className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}>
					<div
						className={`max-w-xs lg:max-w-md ${isOwn ? "order-2" : "order-1"}`}>
						{!isOwn && sender && (
							<div className="flex items-center mb-1">
								<img
									src={
										sender.avatar ||
										`https://ui-avatars.com/api/?name=${sender.firstName}+${sender.lastName}&size=24`
									}
									alt={`${sender.firstName} ${sender.lastName}`}
									className="w-5 h-5 rounded-full mr-2"
								/>
								<span className="text-xs text-gray-600">
									{sender.firstName} {sender.lastName}
								</span>
							</div>
						)}

						<div
							className={`rounded-2xl px-4 py-2 ${
								isOwn
									? "bg-blue-500 text-white rounded-br-md"
									: "bg-gray-100 text-gray-900 rounded-bl-md"
							}`}>
							{message.messageType === "TEXT" && (
								<p className="text-sm whitespace-pre-wrap break-words">
									{message.content}
								</p>
							)}

							{message.messageType === "IMAGE" && (
								<div>
									<img
										src={message.fileUrl}
										alt="Shared content"
										className="max-w-full rounded-lg mb-2 cursor-pointer hover:opacity-90"
										onClick={() => window.open(message.fileUrl, "_blank")}
									/>
									{message.content && (
										<p className="text-sm">{message.content}</p>
									)}
								</div>
							)}

							{message.messageType === "FILE" && (
								<div className="flex items-center space-x-3 min-w-0">
									<div className="flex-shrink-0">
										<Paperclip className="w-4 h-4" />
									</div>
									<div className="flex-1 min-w-0">
										<p
											className="text-sm font-medium truncate"
											title={message.fileName}>
											{message.fileName}
										</p>
										<p className="text-xs opacity-75">
											{message.fileSize && formatFileSize(message.fileSize)}
										</p>
									</div>
									<button
										onClick={() => {
											const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window);
											if (isIOS) {
												// Open in new tab for iOS Safari
												window.open(message.fileUrl, "_blank");
											} else {
												// Create a temporary link for download
												const link = document.createElement("a");
												link.href = message.fileUrl || "";
												link.download = message.fileName || "";
												document.body.appendChild(link);
												link.click();
												document.body.removeChild(link);
											}
										}}
										className="flex-shrink-0 hover:opacity-75 p-1"
										title="Download file"
										type="button"
									>
										<Download className="w-4 h-4" />
									</button>
								</div>
							)}

							<div className="flex items-center justify-between mt-1">
								<span
									className={`text-xs ${
										isOwn ? "text-blue-100" : "text-gray-500"
									}`}>
									{formatTime(message.createdAt)}
								</span>
								{isOwn && (
									<div className="ml-2">{renderMessageStatus(message)}</div>
								)}
							</div>
						</div>
					</div>
				</div>
			);
		},
		[
			currentUserId,
			chatInfo.participants,
			formatTime,
			formatFileSize,
			renderMessageStatus,
		]
	);

	// Close attachment menu when clicking outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				showAttachmentMenu &&
				!(event.target as Element).closest(".attachment-menu")
			) {
				setShowAttachmentMenu(false);
			}
		};

		document.addEventListener("click", handleClickOutside);
		return () => document.removeEventListener("click", handleClickOutside);
	}, [showAttachmentMenu]);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center h-96 w-80 bg-white rounded-lg shadow-lg border">
				<div className="text-center">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
					<p className="text-gray-500 mt-2 text-sm">Loading chat...</p>
				</div>
			</div>
		);
	}

	const otherParticipant = chatInfo.participants.find(
		(p) => p.id !== currentUserId
	);
	const isOtherUserOnline =
		otherParticipant && onlineUsers.includes(otherParticipant.id);

	return (
		<div
			className={`bg-white rounded-lg shadow-lg border flex flex-col ${
				isMinimized ? "h-12" : "h-96"
			} w-80 transition-all duration-200`}>
			{/* Header */}
			<div className="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50 rounded-t-lg">
				<div className="flex items-center space-x-3 min-w-0 flex-1">
					<div className="relative flex-shrink-0">
						<img
							src={
								otherParticipant?.avatar ||
								`https://ui-avatars.com/api/?name=${otherParticipant?.firstName}+${otherParticipant?.lastName}&size=32`
							}
							alt={`${otherParticipant?.firstName || "User"} ${
								otherParticipant?.lastName || ""
							}`}
							className="w-8 h-8 rounded-full"
						/>
						{isOtherUserOnline && (
							<div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-white"></div>
						)}
					</div>
					<div className="min-w-0 flex-1">
						<h3 className="font-semibold text-gray-900 text-sm truncate">
							{otherParticipant?.firstName || "User"}{" "}
							{otherParticipant?.lastName || ""}
						</h3>
						<p className="text-xs text-gray-500">
							{isOtherUserOnline ? "Online" : "Offline"}
						</p>
					</div>
				</div>

				<div className="flex items-center space-x-1 flex-shrink-0">
					<button
						className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
						title="Voice call">
						<Phone className="w-4 h-4 text-gray-500" />
					</button>
					<button
						className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
						title="Video call">
						<Video className="w-4 h-4 text-gray-500" />
					</button>
					<button
						className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
						title="More options">
						<MoreVertical className="w-4 h-4 text-gray-500" />
					</button>
					{onMinimize && (
						<button
							onClick={onMinimize}
							className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
							title="Minimize">
							<Minimize2 className="w-4 h-4 text-gray-500" />
						</button>
					)}
					{onClose && (
						<button
							onClick={onClose}
							className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
							title="Close">
							<X className="w-4 h-4 text-gray-500" />
						</button>
					)}
				</div>
			</div>

			{!isMinimized && (
				<>
					{/* Connection Status */}
					{connectionError && (
						<div className="bg-red-50 border-b border-red-200 px-3 py-2">
							<div className="flex items-center justify-between">
								<div className="flex items-center">
									<AlertCircle className="w-4 h-4 text-red-600 mr-2" />
									<span className="text-sm text-red-700">
										{connectionError}
									</span>
								</div>
								<button
									onClick={retryConnection}
									className="text-sm text-red-600 hover:text-red-800 font-medium">
									Retry
								</button>
							</div>
						</div>
					)}

					{!isConnected && !connectionError && (
						<div className="bg-yellow-50 border-b border-yellow-200 px-3 py-2">
							<div className="flex items-center">
								<Clock className="w-4 h-4 text-yellow-600 mr-2" />
								<span className="text-sm text-yellow-700">Connecting...</span>
							</div>
						</div>
					)}

					{/* Messages */}
					<div className="flex-1 overflow-y-auto p-3 bg-gray-50">
						{messages.length === 0 ? (
							<div className="text-center text-gray-500 py-8">
								<p className="text-sm">
									No messages yet. Start the conversation!
								</p>
							</div>
						) : (
							<div className="space-y-1">{messages.map(renderMessage)}</div>
						)}

						{/* Typing indicator */}
						{isTyping && (
							<div className="flex justify-start mt-2">
								<div className="bg-gray-200 rounded-2xl rounded-bl-md px-4 py-2">
									<div className="flex space-x-1">
										<div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
										<div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce animation-delay-100"></div>
										<div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce animation-delay-200"></div>
									</div>
								</div>
							</div>
						)}

						<div ref={messagesEndRef} />
					</div>

					{/* Input Area */}
					<div className="border-t border-gray-200 p-3 bg-white rounded-b-lg">
						<div className="flex items-end space-x-2">
							<div className="relative attachment-menu">
								<button
									onClick={(e) => {
										e.stopPropagation();
										setShowAttachmentMenu(!showAttachmentMenu);
									}}
									className="p-2 hover:bg-gray-100 rounded-full transition-colors"
									title="Attach file">
									<Paperclip className="w-5 h-5 text-gray-500" />
								</button>

								{showAttachmentMenu && (
									<div className="absolute bottom-full left-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-32 z-10">
										<button
											onClick={() => {
												imageInputRef.current?.click();
												setShowAttachmentMenu(false);
											}}
											className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center space-x-2 text-sm">
											<Image className="w-4 h-4 text-gray-500" />
											<span>Photo</span>
										</button>
										<button
											onClick={() => {
												fileInputRef.current?.click();
												setShowAttachmentMenu(false);
											}}
											className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center space-x-2 text-sm">
											<Paperclip className="w-4 h-4 text-gray-500" />
											<span>File</span>
										</button>
									</div>
								)}
							</div>

							<div className="flex-1">
								<textarea
									ref={textareaRef}
									value={newMessage}
									onChange={(e) => handleTyping(e.target.value)}
									onKeyDown={handleKeyPress}
									placeholder="Type a message..."
									className="w-full p-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
									rows={1}
									disabled={!isConnected}
									aria-label="Message input"
								/>
							</div>

							<button
								onClick={handleSendMessage}
								disabled={!newMessage.trim() || !isConnected}
								className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
								title="Send message">
								<Send className="w-5 h-5" />
							</button>
						</div>
					</div>

					{/* Hidden file inputs */}
					<input
						ref={imageInputRef}
						type="file"
						accept="image/*"
						onChange={(e) => {
							const file = e.target.files?.[0];
							if (file) {
								handleFileUpload(file, "IMAGE");
								e.target.value = "";
							}
						}}
						className="hidden"
						aria-label="Upload image"
					/>
					<input
						ref={fileInputRef}
						type="file"
						onChange={(e) => {
							const file = e.target.files?.[0];
							if (file) {
								handleFileUpload(file, "FILE");
								e.target.value = "";
							}
						}}
						className="hidden"
						aria-label="Upload file"
					/>
				</>
			)}
		</div>
	);
};

export default ChatWindow;