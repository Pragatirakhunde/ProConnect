import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import ChatList from '../components/messaging/ChatList';
import ChatWindow from '../components/messaging/ChatWindow';

const Messages = () => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    fetchConversations();

    // Check if redirected from connection list with selected user
    if (location.state?.selectedUser) {
      handleSelectUser(location.state.selectedUser);
    }

    if (socket) {
      socket.on('new_message', (message) => {
        console.log('New message received:', message);
        fetchConversations();
        
        // Update selected conversation if it's the active one
        if (selectedConversation?.partner._id === message.sender._id ||
            selectedConversation?.partner._id === message.receiver._id) {
          setSelectedConversation(prev => ({
            ...prev,
            lastMessage: message
          }));
        }
      });
    }

    return () => {
      if (socket) {
        socket.off('new_message');
      }
    };
  }, [socket]);

  const fetchConversations = async () => {
    try {
      const response = await api.get('/messages/conversations');
      console.log('Conversations fetched:', response.data);
      setConversations(response.data.data || []);
    } catch (error) {
      console.error('Error loading conversations:', error);
      if (error.response?.status !== 404) {
        toast.error('Error loading conversations');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSelectUser = (user) => {
    // Create a conversation object for new chat
    const conversation = {
      partner: user,
      lastMessage: null,
      unreadCount: 0
    };
    setSelectedConversation(conversation);
  };

  const handleSelectConversation = (conversation) => {
    console.log('Selected conversation:', conversation);
    setSelectedConversation(conversation);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] bg-gray-100">
      <div className="max-w-7xl mx-auto h-full">
        <div className="flex h-full bg-white shadow-lg">
          {/* Chat List - Left Sidebar */}
          <div className="w-full md:w-1/3 border-r flex-shrink-0 overflow-hidden">
            <ChatList
              conversations={conversations}
              selectedConversation={selectedConversation}
              onSelectConversation={handleSelectConversation}
            />
          </div>

          {/* Chat Window - Right Side */}
          <div className="hidden md:flex md:w-2/3 flex-col">
            {selectedConversation ? (
              <ChatWindow
                conversation={selectedConversation}
                onMessageSent={fetchConversations}
              />
            ) : (
              <div className="flex items-center justify-center h-full bg-gray-50">
                <div className="text-center">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  <h3 className="mt-4 text-lg font-medium text-gray-900">
                    Select a conversation
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Choose from your existing conversations or start a new one from your connections
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;