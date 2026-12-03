import React, { useState, useEffect, useRef } from 'react';
import './SimpleChatWindow.css';

interface SimpleChatWindowProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: string;
  content: string;
  time: string;
  isUser: boolean;
}

// Simple Chat Window Component
export const SimpleChatWindow: React.FC<SimpleChatWindowProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'Support Team',
      content: 'Hello! How can we help you today?',
      time: '10:30 AM',
      isUser: false
    },
    {
      id: '2',
      sender: 'Support Team',
      content: 'Feel free to ask about finding mechanics, posting jobs, or anything else!',
      time: '10:30 AM',
      isUser: false
    },
    {
      id: '3',
      sender: 'Support Team',
      content: 'We have qualified mechanics available across Nigeria to help with your automotive needs.',
      time: '10:31 AM',
      isUser: false
    },
    {
      id: '4',
      sender: 'Support Team',
      content: 'You can also post detailed job descriptions to get quotes from multiple mechanics.',
      time: '10:31 AM',
      isUser: false
    },
    {
      id: '5',
      sender: 'Support Team',
      content: 'Our platform supports various vehicle types including sedans, SUVs, trucks, and luxury vehicles.',
      time: '10:32 AM',
      isUser: false
    }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleScroll = () => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 50;
      setShowScrollButton(!isNearBottom);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]); // Also scroll when typing indicator changes

  // Scroll to bottom when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => scrollToBottom(), 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendMessage = () => {
    if (newMessage.trim() === '') return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'You',
      content: newMessage.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isUser: true
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');

    // Show typing indicator immediately
    setIsTyping(true);
    
    console.log('Message sent, showing typing indicator');

    // Simulate support response after a short delay
    setTimeout(() => {
      console.log('Creating support response');
      
      // Vary responses based on user input
      const userText = userMessage.content.toLowerCase();
      let responseContent = 'Thank you for your message! Our team will get back to you shortly. Is there anything else I can help you with?';
      
      if (userText.includes('mechanic') || userText.includes('find')) {
        responseContent = 'Great! I can help you find qualified mechanics in your area. What type of vehicle service do you need?';
      } else if (userText.includes('job') || userText.includes('post')) {
        responseContent = 'I can assist you with posting a job! You can create detailed job postings to find the right mechanic for your needs.';
      } else if (userText.includes('help') || userText.includes('support')) {
        responseContent = 'I\'m here to help! You can ask me about finding mechanics, posting jobs, managing your account, or any other questions about UpworkMech.';
      } else if (userText.includes('hello') || userText.includes('hi')) {
        responseContent = 'Hello! Welcome to UpworkMech support. How can I assist you today?';
      } else if (userText.includes('problem') || userText.includes('issue')) {
        responseContent = 'Sorry to hear you\'re experiencing an issue. Can you provide more details about the problem so I can help you resolve it?';
      }
      
      const supportResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'Support Team',
        content: responseContent,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isUser: false
      };
      
      console.log('Adding support response:', supportResponse);
      setMessages(prev => [...prev, supportResponse]);
      setIsTyping(false); // Hide typing indicator
      console.log('Support response added, typing indicator hidden');
    }, 2000); // Increased to 2 seconds for better visibility
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <div className="chat-modal-overlay" onClick={onClose}>
      <div className="chat-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="chat-header">
          <h3>Messages</h3>
          <button className="chat-close-button" onClick={onClose} type="button">
            ×
          </button>
        </div>
        <div className="chat-body">
          <div 
            className="chat-messages" 
            ref={messagesContainerRef}
            onScroll={handleScroll}
          >
            {messages.map((message) => (
              <div key={message.id} className={`message ${message.isUser ? 'user-message' : ''}`}>
                <div className="message-sender">{message.sender}</div>
                <div className="message-content">{message.content}</div>
                <div className="message-time">{message.time}</div>
              </div>
            ))}
            {isTyping && (
              <div className="message typing-indicator">
                <div className="message-sender">Support Team</div>
                <div className="message-content">
                  <span className="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          {/* Scroll to bottom button */}
          {showScrollButton && (
            <button 
              className="scroll-to-bottom-btn"
              onClick={scrollToBottom}
              type="button"
              title="Scroll to bottom"
            >
              ↓
            </button>
          )}
          
          <div className="chat-input-container">
            <input 
              type="text" 
              placeholder="Type your message..." 
              className="chat-input"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button 
              className="chat-send-button" 
              type="button" 
              onClick={handleSendMessage}
              disabled={newMessage.trim() === ''}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleChatWindow;
