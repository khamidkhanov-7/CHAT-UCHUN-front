import React, { useEffect, useRef } from 'react';
import { Message } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

interface MessageListProps {
  messages: Message[];
  isConnected: boolean;
}

export function MessageList({ messages, isConnected }: MessageListProps) {
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {!isConnected && (
        <div className="text-center py-2">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200">
            Connection lost. Attempting to reconnect...
          </div>
        </div>
      )}
      
      {messages.map((message) => {
        const isCurrentUser = message.sender === user?.username;
        
        return (
          <div
            key={message.id}
            className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                isCurrentUser
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
              } shadow-sm`}
            >
              {!isCurrentUser && (
                <div className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                  {message.sender}
                </div>
              )}
              <div className="break-words">{message.message}</div>
              <div
                className={`text-xs mt-1 ${
                  isCurrentUser
                    ? 'text-blue-100'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {formatTime(message.timestamp)}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}