import React, { useState, useRef, useEffect } from "react";
import {
	X,
	Send,
	Smile,
	Paperclip,
	Phone,
	Video,
	Info,
	Minimize2,
} from "lucide-react";
import "./ModernChatWindow.css";

interface ChatMessage {
	id: string;
	content: string;
	sender: "user" | "support";
	timestamp: Date;
	isRead?: boolean;
	type?: "text" | "image" | "file";
}

interface ModernChatWindowProps {
	isOpen: boolean;
	onClose: () => void;
	onMinimize?: () => void;
	chatId?: string;
}

export const ModernChatWindow: React.FC<ModernChatWindowProps> = ({
	isOpen,
	onClose,
	onMinimize,
	chatId = "support-chat",
}) => {
	const [messages, setMessages] = useState<ChatMessage[]>([
		{
			id: "1",
			content:
				"Hi there! 👋 Welcome to UpworkMech support. How can I help you today?",
			sender: "support",
			timestamp: new Date(),
			isRead: true,
		},
	]);
	const [inputMessage, setInputMessage] = useState("");
	const [isTyping, setIsTyping] = useState(false);
	const [isOnline] = useState(true);
	const [showEmojiPicker, setShowEmojiPicker] = useState(false);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const emojiPickerRef = useRef<HTMLDivElement>(null);

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	useEffect(() => {
		scrollToBottom();
	}, [messages, isTyping]);

	useEffect(() => {
		if (isOpen && inputRef.current) {
			inputRef.current.focus();
		}
	}, [isOpen]);

	// Close emoji picker when clicking outside
	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				emojiPickerRef.current &&
				!emojiPickerRef.current.contains(event.target as Node)
			) {
				setShowEmojiPicker(false);
			}
		};

		if (showEmojiPicker) {
			document.addEventListener("mousedown", handleClickOutside);
		}

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [showEmojiPicker]);

	const handleSendMessage = () => {
		if (!inputMessage.trim()) return;

		const userMessage: ChatMessage = {
			id: Date.now().toString(),
			content: inputMessage,
			sender: "user",
			timestamp: new Date(),
			isRead: false,
		};

		setMessages((prev) => [...prev, userMessage]);
		setInputMessage("");

		// Simulate typing indicator
		setIsTyping(true);

		// Simulate support response
		setTimeout(() => {
			setIsTyping(false);
			const responses = [
				"Thanks for reaching out! I'm looking into your request right now.",
				"I understand your concern. Let me help you with that.",
				"That's a great question! Here's what I can tell you...",
				"I'm here to help! Can you provide a bit more detail about the issue?",
				"Let me check our system for you. One moment please...",
			];

			const supportMessage: ChatMessage = {
				id: (Date.now() + 1).toString(),
				content: responses[Math.floor(Math.random() * responses.length)],
				sender: "support",
				timestamp: new Date(),
				isRead: true,
			};

			setMessages((prev) => [...prev, supportMessage]);
		}, 1500 + Math.random() * 1000);
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSendMessage();
		}
	};

	const formatTime = (date: Date) => {
		return new Intl.DateTimeFormat("en-US", {
			hour: "2-digit",
			minute: "2-digit",
			hour12: true,
		}).format(date);
	};

	const handleAttachFile = () => {
		// Show file attachment options
		const fileInput = document.createElement("input");
		fileInput.type = "file";
		fileInput.accept = "image/*,application/pdf,.doc,.docx,.txt";
		fileInput.multiple = false;

		fileInput.onchange = (e) => {
			const target = e.target as HTMLInputElement;
			const file = target.files?.[0];

			if (file) {
				// In a real app, you'd upload the file to your server
				// For now, we'll just show a message about the file
				const fileMessage: ChatMessage = {
					id: Date.now().toString(),
					content: `📎 File attached: ${file.name} (${(
						file.size / 1024
					).toFixed(1)}KB)`,
					sender: "user",
					timestamp: new Date(),
					type: "file",
				};

				setMessages((prev) => [...prev, fileMessage]);

				// Simulate support response
				setTimeout(() => {
					const response: ChatMessage = {
						id: (Date.now() + 1).toString(),
						content: `I've received your file "${file.name}". Our team will review it and get back to you shortly!`,
						sender: "support",
						timestamp: new Date(),
						isRead: true,
					};
					setMessages((prev) => [...prev, response]);
				}, 1500);
			}
		};

		fileInput.click();
	};

	const handleEmojiClick = () => {
		setShowEmojiPicker(!showEmojiPicker);
	};

	const selectEmoji = (emoji: string) => {
		setInputMessage((prev) => prev + emoji);
		setShowEmojiPicker(false);

		// Focus back on input
		if (inputRef.current) {
			inputRef.current.focus();
		}
	};

	// Emoji categories for the picker
	const emojiCategories = {
		Smileys: [
			"😀",
			"😃",
			"😄",
			"😁",
			"😅",
			"😂",
			"🤣",
			"😊",
			"😇",
			"🙂",
			"🙃",
			"😉",
			"😌",
			"😍",
			"🥰",
			"😘",
			"😗",
			"😙",
			"😚",
			"😋",
			"😛",
			"😝",
			"😜",
			"🤪",
			"🤨",
			"🧐",
			"🤓",
			"😎",
			"🤩",
			"🥳",
		],
		Gestures: [
			"👋",
			"🤚",
			"🖐️",
			"✋",
			"🖖",
			"👌",
			"🤌",
			"🤏",
			"✌️",
			"🤞",
			"🤟",
			"🤘",
			"🤙",
			"👈",
			"👉",
			"👆",
			"🖕",
			"👇",
			"☝️",
			"👍",
			"👎",
			"👊",
			"✊",
			"🤛",
			"🤜",
			"👏",
			"🙌",
			"👐",
			"🤲",
			"🤝",
		],
		Hearts: [
			"❤️",
			"🧡",
			"💛",
			"💚",
			"💙",
			"💜",
			"🖤",
			"🤍",
			"🤎",
			"💔",
			"❣️",
			"💕",
			"💞",
			"💓",
			"💗",
			"💖",
			"💘",
			"💝",
			"💟",
			"♥️",
			"💯",
			"💢",
			"💥",
			"💫",
			"💦",
			"💨",
			"🕳️",
			"💣",
			"💬",
			"👁️‍🗨️",
		],
		Objects: [
			"🔧",
			"🔨",
			"⚒️",
			"🛠️",
			"⚙️",
			"🚗",
			"🚕",
			"🚙",
			"🚌",
			"🚎",
			"🏎️",
			"🚓",
			"🚑",
			"🚒",
			"🚐",
			"🛻",
			"🚚",
			"🚛",
			"🚜",
			"🛴",
			"🚲",
			"🛵",
			"🏍️",
			"✈️",
			"🚁",
			"🚟",
			"🚠",
			"🚡",
			"🛶",
			"⛵",
		],
		Symbols: [
			"✅",
			"❌",
			"❓",
			"❗",
			"⭐",
			"🌟",
			"💫",
			"✨",
			"⚡",
			"🔥",
			"💥",
			"💯",
			"✔️",
			"❎",
			"➕",
			"➖",
			"➗",
			"✖️",
			"🔸",
			"🔹",
			"🔶",
			"🔷",
			"🔺",
			"🔻",
			"💠",
			"🔘",
			"⚪",
			"⚫",
			"🔴",
			"🟠",
		],
	};

	const handleVoiceCall = () => {
		// Show a more realistic voice call dialog
		const userConfirmed = window.confirm(
			"📞 Start Voice Call?\n\n" +
				"This will initiate a voice call with our support team.\n" +
				"Make sure your microphone is ready.\n\n" +
				"Note: Voice calling feature is currently in development.\n" +
				"Would you like to continue?"
		);

		if (userConfirmed) {
			// Add a voice call message to the chat
			const callMessage: ChatMessage = {
				id: Date.now().toString(),
				content: "📞 Voice call initiated... Connecting you with support team.",
				sender: "support",
				timestamp: new Date(),
				isRead: true,
			};
			setMessages((prev) => [...prev, callMessage]);

			// Simulate call connection attempt
			setTimeout(() => {
				const callResponse: ChatMessage = {
					id: (Date.now() + 1).toString(),
					content:
						"🔊 Voice calling feature is currently under development. Please continue with text chat for now. We'll notify you when voice calls are available!",
					sender: "support",
					timestamp: new Date(),
					isRead: true,
				};
				setMessages((prev) => [...prev, callResponse]);
			}, 2000);
		}
	};

	const handleVideoCall = () => {
		// Show a more realistic video call dialog
		const userConfirmed = window.confirm(
			"📹 Start Video Call?\n\n" +
				"This will initiate a video call with our support team.\n" +
				"Make sure your camera and microphone are ready.\n\n" +
				"Note: Video calling feature is currently in development.\n" +
				"Would you like to continue?"
		);

		if (userConfirmed) {
			// Add a video call message to the chat
			const callMessage: ChatMessage = {
				id: Date.now().toString(),
				content: "📹 Video call initiated... Preparing video connection.",
				sender: "support",
				timestamp: new Date(),
				isRead: true,
			};
			setMessages((prev) => [...prev, callMessage]);

			// Simulate call connection attempt
			setTimeout(() => {
				const callResponse: ChatMessage = {
					id: (Date.now() + 1).toString(),
					content:
						"📺 Video calling feature is currently under development. Our team is working on integrating WebRTC for seamless video calls. Please continue with text chat for now!",
					sender: "support",
					timestamp: new Date(),
					isRead: true,
				};
				setMessages((prev) => [...prev, callResponse]);
			}, 2000);
		}
	};

	const handleChatInfo = () => {
		// Show detailed chat information
		const sessionDuration = Math.floor(Math.random() * 30) + 5; // Random session time
		const agentNames = [
			"Sarah Johnson",
			"Mike Chen",
			"Emma Wilson",
			"David Rodriguez",
		];
		const randomAgent =
			agentNames[Math.floor(Math.random() * agentNames.length)];

		const infoMessage =
			"📋 Chat Information\n\n" +
			`Session ID: ${chatId}\n` +
			`Started: ${new Date().toLocaleString()}\n` +
			`Duration: ${sessionDuration} minutes\n` +
			`Status: Active\n` +
			`Agent: ${randomAgent}\n` +
			`Messages: ${messages.length}\n` +
			`Response Time: < 2 minutes\n\n` +
			"🔒 This conversation is secure and encrypted.\n" +
			"💾 Chat history is saved for quality assurance.";

		alert(infoMessage);
	};

	if (!isOpen) return null;

	return (
		<div className="modern-chat-overlay">
			<div className="modern-chat-window">
				{/* Header */}
				<div className="chat-header">
					<div className="chat-header-left">
						<div className="support-avatar">
							<img
								src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
								alt="Support Agent"
								className="avatar-image"
							/>
							<div
								className={`status-indicator ${
									isOnline ? "online" : "offline"
								}`}></div>
						</div>
						<div className="chat-info">
							<h3 className="chat-title">UpworkMech Support</h3>
							<p className="chat-status">
								{isOnline ? (
									<>
										<span className="status-dot online"></span>
										Active now
									</>
								) : (
									<>
										<span className="status-dot offline"></span>
										Last seen 5 minutes ago
									</>
								)}
							</p>
						</div>
					</div>
					<div className="chat-header-actions">
						<button
							className="header-btn"
							onClick={handleVoiceCall}
							title="Voice call">
							<Phone size={18} />
						</button>
						<button
							className="header-btn"
							onClick={handleVideoCall}
							title="Video call">
							<Video size={18} />
						</button>
						<button
							className="header-btn"
							onClick={handleChatInfo}
							title="Chat info">
							<Info size={18} />
						</button>
						{onMinimize && (
							<button
								className="header-btn"
								onClick={onMinimize}
								title="Minimize">
								<Minimize2 size={18} />
							</button>
						)}
						<button
							className="header-btn close-btn"
							onClick={onClose}
							title="Close">
							<X size={18} />
						</button>
					</div>
				</div>

				{/* Messages */}
				<div className="chat-messages">
					{messages.map((message) => (
						<div
							key={message.id}
							className={`message-wrapper ${message.sender}`}>
							<div className={`message ${message.sender}`}>
								<div className="message-content">{message.content}</div>
								<div className="message-time">
									{formatTime(message.timestamp)}
									{message.sender === "user" && (
										<span
											className={`read-status ${
												message.isRead ? "read" : "sent"
											}`}>
											{message.isRead ? "✓✓" : "✓"}
										</span>
									)}
								</div>
							</div>
						</div>
					))}

					{/* Typing Indicator */}
					{isTyping && (
						<div className="message-wrapper support">
							<div className="message support typing">
								<div className="typing-indicator">
									<span></span>
									<span></span>
									<span></span>
								</div>
							</div>
						</div>
					)}

					<div ref={messagesEndRef} />
				</div>

				{/* Input Area */}
				<div className="chat-input-area">
					{/* Emoji Picker */}
					{showEmojiPicker && (
						<div className="emoji-picker" ref={emojiPickerRef}>
							<div className="emoji-picker-header">
								<span>Pick an emoji</span>
								<button
									className="emoji-close-btn"
									onClick={() => setShowEmojiPicker(false)}>
									✕
								</button>
							</div>
							<div className="emoji-categories">
								{Object.entries(emojiCategories).map(([category, emojis]) => (
									<div key={category} className="emoji-category">
										<div className="emoji-category-title">{category}</div>
										<div className="emoji-grid">
											{emojis.map((emoji) => (
												<button
													key={emoji}
													className="emoji-btn"
													onClick={() => selectEmoji(emoji)}
													title={emoji}>
													{emoji}
												</button>
											))}
										</div>
									</div>
								))}
							</div>
						</div>
					)}

					<div className="input-container">
						<button
							className="input-btn"
							onClick={handleAttachFile}
							title="Attach file">
							<Paperclip size={20} />
						</button>

						<div className="message-input-wrapper">
							<input
								ref={inputRef}
								type="text"
								value={inputMessage}
								onChange={(e) => setInputMessage(e.target.value)}
								onKeyPress={handleKeyPress}
								placeholder="Type a message..."
								className="message-input"
							/>
							<button
								className={`input-btn emoji-btn ${
									showEmojiPicker ? "active" : ""
								}`}
								onClick={handleEmojiClick}
								title="Add emoji">
								<Smile size={20} />
							</button>
						</div>

						<button
							className={`send-btn ${inputMessage.trim() ? "active" : ""}`}
							onClick={handleSendMessage}
							disabled={!inputMessage.trim()}
							title="Send message">
							<Send size={18} />
						</button>
					</div>

					<div className="input-footer">
						<span className="powered-by">Powered by UpworkMech Support</span>
					</div>
				</div>
			</div>
		</div>
	);
};
