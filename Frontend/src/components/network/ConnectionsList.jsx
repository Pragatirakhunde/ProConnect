import { Link, useNavigate } from 'react-router-dom';
import { MessageSquare, UserMinus } from 'lucide-react';

const ConnectionsList = ({ connections, onRemove }) => {
  const navigate = useNavigate();

  const handleMessage = (connection) => {
    // Navigate to messages page with selected user
    navigate('/messages', { 
      state: { selectedUser: connection },
      replace: false
    });
  };

  if (connections.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No connections yet. Start connecting with people!
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {connections.map((connection) => (
        <div
          key={connection._id}
          className="bg-gray-50 rounded-lg p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex flex-col items-center text-center">
            <Link to={`/profile/${connection._id}`}>
              <img
                src={connection.profilePicture}
                alt={connection.firstName}
                className="w-20 h-20 rounded-full object-cover mb-3 hover:ring-2 hover:ring-blue-500"
              />
            </Link>
            
            <Link
              to={`/profile/${connection._id}`}
              className="font-semibold hover:text-blue-600"
            >
              {connection.firstName} {connection.lastName}
            </Link>
            
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
              {connection.headline || 'Professional'}
            </p>
            
            {connection.location && (
              <p className="text-xs text-gray-500 mb-3">{connection.location}</p>
            )}

            <div className="flex space-x-2 w-full">
              <button
                onClick={() => handleMessage(connection)}
                className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <MessageSquare className="w-4 h-4 mr-1" />
                Message
              </button>
              <button
                onClick={() => onRemove(connection._id)}
                className="px-3 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200 transition-colors"
                title="Remove connection"
              >
                <UserMinus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ConnectionsList;