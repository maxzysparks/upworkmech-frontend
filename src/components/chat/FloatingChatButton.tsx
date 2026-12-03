import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import './FloatingChatButton.css';

interface FloatingChatButtonProps {
  onClick: () => void;
  isActive?: boolean;
  unreadCount?: number;
}

export const FloatingChatButton: React.FC<FloatingChatButtonProps> = ({ 
  onClick, 
  isActive = false,
  unreadCount = 0 
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="floating-chat-container">
      {/* Tooltip */}
      {isHovered && !isActive && (
        <div className="chat-tooltip">
          <div className="tooltip-content">
            <strong>Need help?</strong>
            <span>Chat with our support team</span>
          </div>
          <div className="tooltip-arrow"></div>
        </div>
      )}
      
      {/* Main Button */}
      <button
        className={`floating-chat-btn ${isActive ? 'active' : ''}`}
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label={isActive ? 'Close chat' : 'Open chat'}
      >
        {/* Background gradient */}
        <div className="btn-gradient"></div>
        
        {/* Icon */}
        <div className="btn-icon">
          {isActive ? (
            <X size={24} className="icon-close" />
          ) : (
            <MessageCircle size={24} className="icon-chat" />
          )}
        </div>
        
        {/* Unread badge */}
        {unreadCount > 0 && !isActive && (
          <div className="unread-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </div>
        )}
        
        {/* Pulse animation */}
        {!isActive && (
          <div className="pulse-ring"></div>
        )}
      </button>
    </div>
  );
};
