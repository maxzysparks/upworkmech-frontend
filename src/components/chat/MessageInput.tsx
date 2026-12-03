import React, { useState, useRef, useCallback } from 'react';
import { Send, Paperclip, X, FileText } from 'lucide-react';
import './MessageInput.css';

interface MessageInputProps {
  onSendMessage: (content: string, type?: 'TEXT' | 'IMAGE' | 'FILE', file?: File) => Promise<void>;
  disabled?: boolean;
  placeholder?: string;
  maxFileSize?: number; // in MB
  allowedFileTypes?: string[];
}

interface AttachedFile {
  file: File;
  preview?: string;
  type: 'image' | 'file';
}

const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  disabled = false,
  placeholder = "Type your message...",
  maxFileSize = 10, // 10MB default
  allowedFileTypes = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf', 'text/plain', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
}) => {
  const [message, setMessage] = useState('');
  const [attachedFile, setAttachedFile] = useState<AttachedFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    adjustTextareaHeight();
    setError('');
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const validateFile = (file: File): string | null => {
    // Check file size
    if (file.size > maxFileSize * 1024 * 1024) {
      return `File size must be less than ${maxFileSize}MB`;
    }

    // Check file type
    if (!allowedFileTypes.includes(file.type)) {
      return 'File type not supported';
    }

    return null;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    
    // Create preview for images
    const fileType = file.type.startsWith('image/') ? 'image' : 'file';
    const newAttachedFile: AttachedFile = {
      file,
      type: fileType
    };

    if (fileType === 'image') {
      const reader = new FileReader();
      reader.onload = (e) => {
        newAttachedFile.preview = e.target?.result as string;
        setAttachedFile(newAttachedFile);
      };
      reader.readAsDataURL(file);
    } else {
      setAttachedFile(newAttachedFile);
    }

    // Clear the input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachedFile = () => {
    setAttachedFile(null);
    setError('');
  };

  const handleSendMessage = async () => {
    const trimmedMessage = message.trim();
    
    // Don't send empty messages unless there's a file
    if (!trimmedMessage && !attachedFile) return;

    setIsLoading(true);
    setError('');

    try {
      if (attachedFile) {
        // Send file message
        const messageType = attachedFile.type === 'image' ? 'IMAGE' : 'FILE';
        await onSendMessage(trimmedMessage || `Sent a ${attachedFile.type}`, messageType, attachedFile.file);
      } else {
        // Send text message
        await onSendMessage(trimmedMessage, 'TEXT');
      }

      // Clear input after successful send
      setMessage('');
      setAttachedFile(null);
      adjustTextareaHeight();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setIsLoading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const canSend = !isLoading && (message.trim() || attachedFile) && !disabled;

  return (
    <div className="border-t bg-white p-4">
      {/* Error Message */}
      {error && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* File Preview */}
      {attachedFile && (
        <div className="mb-3 p-3 bg-gray-50 rounded-lg border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {attachedFile.type === 'image' && attachedFile.preview ? (
                <div className="flex items-center space-x-3">
                  <img
                    src={attachedFile.preview}
                    alt="Preview"
                    className="w-12 h-12 object-cover rounded border"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {attachedFile.file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(attachedFile.file.size)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded border flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {attachedFile.file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(attachedFile.file.size)}
                    </p>
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={removeAttachedFile}
              className="p-1 hover:bg-gray-200 rounded-full transition-colors"
              disabled={isLoading}
              title="Remove attached file"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="flex items-end space-x-3">
        {/* File Attachment Button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || isLoading}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Attach file"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={allowedFileTypes.join(',')}
          onChange={handleFileSelect}
          disabled={disabled || isLoading}
          title="Attach file"
        />

        {/* Message Input */}
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            disabled={disabled || isLoading}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed message-input-textarea"
            rows={1}
          />
          {/* Send Button */}
          <button
            onClick={handleSendMessage}
            disabled={!canSend}
            className={`p-2 rounded-full transition-colors ${
              canSend
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
            title="Send message"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Helper Text */}
        <div className="mt-2 text-xs text-gray-500">
          Press Enter to send, Shift + Enter for new line. Max file size: {maxFileSize}MB
        </div>
      </div>
    );
};

export default MessageInput;