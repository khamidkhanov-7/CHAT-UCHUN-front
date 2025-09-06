import React, { useState, useEffect } from 'react';
import { LogOut, Plus, MessageSquare, Users, Globe } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ThemeToggle } from '../UI/ThemeToggle';
import { ChatWindow } from './ChatWindow';
import { apiService } from '../../services/api';
import { Chat } from '../../types';
import toast from 'react-hot-toast';

export function ChatDashboard() {
  const { user, logout } = useAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [selectedChatName, setSelectedChatName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateChat, setShowCreateChat] = useState(false);
  const [newChatData, setNewChatData] = useState({
    name: '',
    userId: '',
  });

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      const chatList: Chat[] = await apiService.getChats();
      setChats(Array.isArray(chatList) ? chatList : []);
    } catch (error) {
      toast.error('Failed to load chats');
      setChats([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateChat = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newChatData.name || !newChatData.userId) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const newChat: Chat = await apiService.createChat(newChatData.name, parseInt(newChatData.userId));
      setChats((prev: Chat[]) => [...(prev || []), newChat]);
      setNewChatData({ name: '', userId: '' });
      setShowCreateChat(false);
      toast.success('Chat created successfully!');
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to create chat';
      toast.error(message);
    }
  };

  const handleChatSelect = (chat: Chat) => {
    setSelectedChat(chat.name);
    setSelectedChatName(chat.name);
  };

  const handleGlobalChat = () => {
    setSelectedChat('global');
    setSelectedChatName('Global Chat');
  };

  return (
    <div className="h-screen flex bg-gray-100 dark:bg-gray-900">
      {/* Sidebar */}
      <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Chat App</h1>
            <div className="flex items-center space-x-2">
              <ThemeToggle />
              <button
                onClick={logout}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Welcome, {user?.first_name} {user?.last_name}
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 dark:text-white">Chats</h2>
              <button
                onClick={() => setShowCreateChat(true)}
                className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                title="Create new chat"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Global Chat */}
            <button
              onClick={handleGlobalChat}
              className={`w-full text-left p-3 rounded-lg mb-2 transition-colors ${
                selectedChat === 'global'
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white'
              }`}
            >
              <div className="flex items-center">
                <Globe className="w-5 h-5 mr-3 text-green-600" />
                <div>
                  <div className="font-medium">Global Chat</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Join the global conversation
                  </div>
                </div>
              </div>
            </button>

            {/* User Chats */}
            {isLoading ? (
              <div className="animate-pulse space-y-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                ))}
              </div>
            ) : !chats || chats.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No chats yet</p>
                <p className="text-sm">Create your first chat!</p>
              </div>
            ) : (
              (chats || []).map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => handleChatSelect(chat)}
                  className={`w-full text-left p-3 rounded-lg mb-2 transition-colors ${
                    selectedChat === chat.name
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white'
                  }`}
                >
                  <div className="flex items-center">
                    <Users className="w-5 h-5 mr-3 text-blue-600" />
                    <div>
                      <div className="font-medium">{chat.name}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        Created {new Date(chat.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <ChatWindow chatName={selectedChat} chatDisplayName={selectedChatName} />

      {/* Create Chat Modal */}
      {showCreateChat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-96 max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Create New Chat
            </h3>
            
            <form onSubmit={handleCreateChat} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Chat Name
                </label>
                <input
                  type="text"
                  value={newChatData.name}
                  onChange={(e) => setNewChatData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter chat name"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  User ID to chat with
                </label>
                <input
                  type="number"
                  value={newChatData.userId}
                  onChange={(e) => setNewChatData(prev => ({ ...prev, userId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter user ID"
                  required
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCreateChat(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Create Chat
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}