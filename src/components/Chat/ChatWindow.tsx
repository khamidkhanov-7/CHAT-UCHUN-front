import React, { useState, useEffect } from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { ChatWebSocket } from '../../services/websocket';
import { Message } from '../../types';
import toast from 'react-hot-toast';

interface ChatWindowProps {
  chatName: string | null;
  chatDisplayName: string;
}

export function ChatWindow({ chatName, chatDisplayName }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [webSocket, setWebSocket] = useState<ChatWebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!chatName) {
      setMessages([]);
      return;
    }

    const ws = new ChatWebSocket(
      chatName,
      (message: Message) => {
        setMessages(prev => [...prev, message]);
        // Show toast for new messages from others
        if (message.sender !== localStorage.getItem('username')) {
          toast(`New message from ${message.sender}`, {
            duration: 2000,
            position: 'top-right',
          });
        }
      },
      (connected: boolean) => {
        setIsConnected(connected);
        if (connected) {
          toast.success('Connected to chat');
        } else {
          toast.error('Disconnected from chat');
        }
      }
    );

    setWebSocket(ws);
    setMessages([]); // Clear messages when switching chats

    return () => {
      ws.disconnect();
    };
  }, [chatName]);

  const handleSendMessage = (message: string) => {
    if (webSocket && isConnected) {
      webSocket.sendMessage(message);
    } else {
      toast.error('Not connected to chat. Please try again.');
    }
  };

  if (!chatName) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-gray-400 dark:text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Select a chat to start messaging
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Choose a conversation from the sidebar or create a new one
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-gray-800">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          {chatDisplayName}
        </h2>
        <div className={`text-sm ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
          {isConnected ? 'Connected' : 'Disconnected'}
        </div>
      </div>
      
      <MessageList messages={messages} isConnected={isConnected} />
      <MessageInput onSendMessage={handleSendMessage} disabled={!isConnected} />
    </div>
  );
}