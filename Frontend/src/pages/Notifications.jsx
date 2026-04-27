import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { 
  UserPlus, 
  ThumbsUp, 
  MessageCircle, 
  MessageSquare,
  CheckCheck,
  Users,
  CheckCircle,
  XCircle
} from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();
  const navigate = useNavigate(); // ✅ added

  useEffect(() => {
    fetchNotifications();

    if (socket) {
      socket.on('new_notification', (notification) => {
        setNotifications(prev => [notification, ...prev]);
      });
    }

    return () => {
      if (socket) {
        socket.off('new_notification');
      }
    };
  }, [socket]);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setNotifications(response.data.data);
    } catch (error) {
      toast.error('Error loading notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      setNotifications(prev =>
        prev.map(notif =>
          notif._id === notificationId ? { ...notif, read: true } : notif
        )
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Error marking notifications as read');
    }
  };

  // ✅ Updated Icons
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'connection_request':
      case 'connection_accepted':
        return <UserPlus className="w-5 h-5 text-blue-600" />;
      case 'post_like':
        return <ThumbsUp className="w-5 h-5 text-red-600" />;
      case 'post_comment':
        return <MessageCircle className="w-5 h-5 text-green-600" />;
      case 'message':
        return <MessageSquare className="w-5 h-5 text-purple-600" />;
      case 'collaboration_request':
        return <Users className="w-5 h-5 text-blue-600" />;
      case 'collaboration_accepted':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'collaboration_rejected':
        return <XCircle className="w-5 h-5 text-gray-600" />;
      default:
        return null;
    }
  };

  // ✅ Simplified text (backend controlled)
  const getNotificationText = (notification) => {
    return notification.message;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-3xl mx-auto py-6 px-4">
        <div className="bg-white rounded-lg shadow">
          
          {/* Header */}
          <div className="p-6 border-b flex items-center justify-between">
            <h1 className="text-2xl font-bold">Notifications</h1>
            {notifications.some(n => !n.read) && (
              <button
                onClick={markAllAsRead}
                className="flex items-center text-blue-600 hover:text-blue-700"
              >
                <CheckCheck className="w-5 h-5 mr-1" />
                Mark all as read
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="divide-y">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No notifications yet
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                    !notification.read ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => {
                    if (!notification.read) {
                      markAsRead(notification._id);
                    }
                    if (notification.link) {
                      navigate(notification.link); // ✅ clickable navigation
                    }
                  }}
                >
                  <div className="flex items-start space-x-3">

                    {/* Avatar */}
                    <Link 
                      to={`/profile/${notification.sender._id}`}
                      onClick={(e) => e.stopPropagation()} // ✅ prevent parent click
                    >
                      <img
                        src={notification.sender.profilePicture}
                        alt={notification.sender.firstName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    </Link>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          {getNotificationIcon(notification.type)}
                          <p className="text-sm text-gray-800">
                            {getNotificationText(notification)}
                          </p>
                        </div>

                        {!notification.read && (
                          <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0"></div>
                        )}
                      </div>

                      <p className="text-xs text-gray-500 mt-1 ml-7">
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true
                        })}
                      </p>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Notifications;