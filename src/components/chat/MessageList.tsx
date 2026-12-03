import React, { useEffect, useRef, useState } from 'react';
import { 
  Download, 
  FileText, 
  Image as ImageIcon, 
  Check, 
  CheckCheck,
  Clock,
  Eye,
  X
} from 'lucide-react';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  role: 'CLIENT' | 'MECHANIC' | 'ADMIN';
}

interface Message {
  id: string;
  content: string;
  type: 'TEXT' | 'IMAGE' | 'FILE';
  senderId: string;
  sender: User;
  conversationId: string;
  createdAt: string;
  readAt?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  fileMimeType?: string;
}

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
  onDownloadFile?: (fileUrl: string, fileName: string) => void;
  onImageClick?: (imageUrl: string) => void;
}

interface ImageModalProps {
  imageUrl: string;
  onClose: () => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ imageUrl, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" onClick={onClose}>
      <div className="relative max-w-4xl max-h-4xl p-4">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-white hover:text-gray-300 bg-black bg-opacity-50 rounded-full p-2 z-10"
          title="Close image modal"
        >
          <X className="w-6 h-6" />
        </button>
        <img
          src={imageUrl}
          alt="Full size"
          className="max-w-full max-h-full object-contain rounded-lg"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
};

const MessageList: React.FC<MessageListProps> = ({
  messages,
  currentUserId,
  onLoadMore,
  hasMore = false,
  loading = false,
  onDownloadFile,
  onImageClick
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [showImageModal, setShowImageModal] = useState<string | null>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Handle scroll to load more messages
  const handleScroll = () => {
    if (!messagesContainerRef.current || !onLoadMore || !hasMore || loading) return;

    const { scrollTop } = messagesContainerRef.current;
    if (scrollTop === 0) {
      onLoadMore();
    }
  };

  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (mimeType?: string) => {
    if (!mimeType) return <FileText className="w-8 h-8 text-gray-500" />;
    
    if (mimeType.startsWith('image/')) {
      return <ImageIcon className="w-8 h-8 text-blue-500" />;
    }
    
    return <FileText className="w-8 h-8 text-gray-500" />;
  };

  const handleDownload = (fileUrl: string, fileName: string) => {
    if (onDownloadFile) {
      onDownloadFile(fileUrl, fileName);
    } else {
      // Default download behavior
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleImageClick = (imageUrl: string) => {
    if (onImageClick) {
      onImageClick(imageUrl);
    } else {
      setShowImageModal(imageUrl);
    }
  };

  const renderMessageStatus = (message: Message) => {
    const isOwnMessage = message.senderId === currentUserId;
    if (!isOwnMessage) return null;

    if (message.readAt) {
      return (
        <span title="Read">
          <CheckCheck className="w-4 h-4 text-blue-500" />
        </span>
      );
    } else {
      return (
        <span title="Delivered">
          <Check className="w-4 h-4 text-gray-400" />
        </span>
      );
    }
  };

  const renderMessageContent = (message: Message) => {
    switch (message.type) {
      case 'IMAGE':
        return (
          <div className="space-y-2">
            {message.content && message.content !== 'Sent an image' && (
              <p className="text-sm">{message.content}</p>
            )}
            {message.fileUrl && (
              <div className="relative inline-block">
                <img
                  src={message.fileUrl}
                  alt={message.fileName || 'Image'}
                  className="max-w-xs max-h-64 rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={() => handleImageClick(message.fileUrl!)}
                />
                <button
                  onClick={() => handleImageClick(message.fileUrl!)}
                  className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-20 rounded-lg transition-all"
                  title="View image"
                >
                  <Eye className="w-6 h-6 text-white opacity-0 hover:opacity-100 transition-opacity" />
                </button>
              </div>
            )}
          </div>
        );

      case 'FILE':
        return (
          <div className="space-y-2">
            {message.content && message.content !== 'Sent a file' && (
              <p className="text-sm">{message.content}</p>
            )}
            {message.fileUrl && (
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border max-w-xs">
                {getFileIcon(message.fileMimeType)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {message.fileName || 'File'}
                  </p>
                  {message.fileSize && (
                    <p className="text-xs text-gray-500">
                      {formatFileSize(message.fileSize)}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleDownload(message.fileUrl!, message.fileName || 'file')}
                  className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors"
                  title="Download file"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        );

      case 'TEXT':
      default:
        return (
          <p className="text-sm whitespace-pre-wrap break-words">
            {message.content}
          </p>
        );
    }
  };

  const getUserDisplayName = (user: User): string => {
    return `${user.firstName} ${user.lastName}`.trim() || user.email;
  };

  const getUserInitials = (user: User): string => {
    const firstName = user.firstName || '';
    const lastName = user.lastName || '';
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || user.email.charAt(0).toUpperCase();
  };

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {};
    
    messages.forEach(message => {
      const date = new Date(message.createdAt);
      const dateKey = date.toDateString();
      
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(message);
    });
    
    return groups;
  };

  const messageGroups = groupMessagesByDate(messages);

  return (
    <>
      <div 
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
        onScroll={handleScroll}
      >
        {/* Load More Indicator */}
        {hasMore && (
          <div className="text-center py-2">
            {loading ? (
              <div className="inline-flex items-center text-gray-500">
                <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin mr-2" />
                Loading more messages...
              </div>
            ) : (
              <button
                onClick={onLoadMore}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Load more messages
              </button>
            )}
          </div>
        )}

        {/* Messages grouped by date */}
        {Object.entries(messageGroups).map(([dateKey, dateMessages]) => (
          <div key={dateKey}>
            {/* Date separator */}
            <div className="flex items-center justify-center my-6">
              <div className="bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                {new Date(dateKey).toLocaleDateString([], { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
            </div>

            {/* Messages for this date */}
            {dateMessages.map((message, index) => {
              const isOwnMessage = message.senderId === currentUserId;
              const showAvatar = !isOwnMessage && (
                index === 0 || 
                dateMessages[index - 1]?.senderId !== message.senderId
              );

              return (
                <div
                  key={message.id}
                  className={`flex items-end space-x-2 ${
                    isOwnMessage ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {/* Avatar for received messages */}
                  {!isOwnMessage && (
                    <div className={`w-8 h-8 ${showAvatar ? 'visible' : 'invisible'}`}>
                      {message.sender.avatar ? (
                        <img
                          src={message.sender.avatar}
                          alt={getUserDisplayName(message.sender)}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-xs font-medium text-gray-700">
                          {getUserInitials(message.sender)}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Message bubble */}
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      isOwnMessage
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                    }`}
                  >
                    {/* Sender name for received messages */}
                    {!isOwnMessage && showAvatar && (
                      <p className="text-xs text-gray-600 mb-1 font-medium">
                        {getUserDisplayName(message.sender)}
                        <span className="ml-1 text-xs px-1.5 py-0.5 bg-gray-200 text-gray-600 rounded text-[10px]">
                          {message.sender.role}
                        </span>
                      </p>
                    )}

                    {/* Message content */}
                    <div className={isOwnMessage ? 'text-white' : 'text-gray-900'}>
                      {renderMessageContent(message)}
                    </div>

                    {/* Message time and status */}
                    <div className={`flex items-center justify-between mt-1 space-x-2 ${
                      isOwnMessage ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      <span className="text-xs">
                        {formatTime(message.createdAt)}
                      </span>
                      {renderMessageStatus(message)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {/* Empty state */}
        {messages.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <Clock className="w-12 h-12 mb-4" />
            <p className="text-lg font-medium">No messages yet</p>
            <p className="text-sm">Start the conversation by sending a message</p>
          </div>
        )}

        {/* Scroll anchor */}
        <div ref={messagesEndRef} />
      </div>

      {/* Image Modal */}
      {showImageModal && (
        <ImageModal
          imageUrl={showImageModal}
          onClose={() => setShowImageModal(null)}
        />
      )}
    </>
  );
};

export default MessageList;