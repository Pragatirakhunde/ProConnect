import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Home, 
  Users, 
  MessageSquare, 
  Bell, 
  User, 
  LogOut,
  Search,
  TrendingUp
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    fetchUnreadCounts();

    if (socket) {
      socket.on('new_notification', () => {
        setUnreadNotifications(prev => prev + 1);
      });

      socket.on('new_message', () => {
        setUnreadMessages(prev => prev + 1);
      });
    }

    return () => {
      if (socket) {
        socket.off('new_notification');
        socket.off('new_message');
      }
    };
  }, [socket]);

  const fetchUnreadCounts = async () => {
    try {
      const [notifRes, msgRes] = await Promise.all([
        api.get('/notifications'),
        api.get('/messages/conversations')
      ]);
      
      setUnreadNotifications(notifRes.data.unreadCount || 0);
      
      const unread = msgRes.data.data.reduce((acc, conv) => acc + conv.unreadCount, 0);
      setUnreadMessages(unread);
    } catch (error) {
      console.error('Error fetching unread counts:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Search */}
          <div className="flex items-center space-x-4 flex-1">
            <Link to="/" className="flex items-center">
              <span className="text-2xl font-bold text-blue-600">ProConnect</span>
            </Link>
            
            <div className="hidden md:block flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onClick={() => navigate('/search')}
                />
              </div>
            </div>
          </div>

          {/* Navigation Icons */}
          <div className="flex items-center space-x-6">
            <NavLink to="/" icon={Home} label="Home" />
            <NavLink to="/network" icon={Users} label="Network" />
            <NavLink 
              to="/messages" 
              icon={MessageSquare} 
              label="Messages" 
              badge={unreadMessages}
            />
            <NavLink 
              to="/notifications" 
              icon={Bell} 
              label="Notifications" 
              badge={unreadNotifications}
            />
            <NavLink to="/profile-optimizer" icon={TrendingUp} label="Optimizer" />
            <NavLink to="/community" icon={Users} label="Community" />

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center space-x-2 hover:bg-gray-100 p-2 rounded-md"
              >
                <img
                  src={user?.profilePicture}
                  alt={user?.firstName}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span className="hidden md:block text-sm font-medium">Me</span>
              </button>

              {showProfileMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowProfileMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-2 z-20">
                    <Link
                      to={`/profile/${user?._id}`}
                      className="flex items-center px-4 py-2 hover:bg-gray-100"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <User className="w-5 h-5 mr-3" />
                      View Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center px-4 py-2 hover:bg-gray-100 text-left"
                    >
                      <LogOut className="w-5 h-5 mr-3" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ to, icon: Icon, label, badge }) => {
  return (
    <Link
      to={to}
      className="relative flex flex-col items-center hover:text-blue-600 transition-colors"
    >
      <div className="relative">
        <Icon className="w-6 h-6" />
        {badge > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </div>
      <span className="text-xs mt-1 hidden md:block">{label}</span>
    </Link>
  );
};

export default Navbar;