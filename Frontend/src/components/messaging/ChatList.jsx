import { formatDistanceToNow } from 'date-fns';
import { Search } from 'lucide-react';

const ChatList = ({ conversations, selectedConversation, onSelectConversation }) => {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="text-xl font-bold mb-3">Messages</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search messages"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No conversations yet
          </div>
        ) : (
          conversations.map((conversation) => (
            <button
              key={conversation.partner._id}
              onClick={() => onSelectConversation(conversation)}
              className={`w-full p-4 flex items-center space-x-3 hover:bg-gray-50 border-b transition-colors ${
                selectedConversation?.partner._id === conversation.partner._id
                  ? 'bg-blue-50'
                  : ''
              }`}
            >
              <div className="relative">
                <img
                  src={conversation.partner.profilePicture}
                  alt={conversation.partner.firstName}
                  className="w-12 h-12 rounded-full object-cover"
                />
                {conversation.unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {conversation.unreadCount}
                  </span>
                )}
              </div>

              <div className="flex-1 text-left overflow-hidden">
                <h3 className="font-semibold truncate">
                  {conversation.partner.firstName} {conversation.partner.lastName}
                </h3>
                <p className="text-sm text-gray-600 truncate">
                  {conversation.lastMessage?.content}
                </p>
              </div>

              <div className="text-xs text-gray-400">
                {conversation.lastMessage?.createdAt &&
                  formatDistanceToNow(new Date(conversation.lastMessage.createdAt), {
                    addSuffix: true
                  })}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default ChatList;