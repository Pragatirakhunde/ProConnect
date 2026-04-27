import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Search as SearchIcon, Users, FileText, UserPlus } from 'lucide-react';

const Search = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      const timeoutId = setTimeout(() => {
        handleSearch();
      }, 500); // Debounce search

      return () => clearTimeout(timeoutId);
    } else {
      setUsers([]);
      setPosts([]);
    }
  }, [searchQuery, activeTab]);

  const handleSearch = async () => {
    setLoading(true);

    try {
      if (activeTab === 'users') {
        const response = await api.get(`/search/users?q=${searchQuery}`);
        setUsers(response.data.data);
      } else {
        const response = await api.get(`/search/posts?q=${searchQuery}`);
        setPosts(response.data.data);
      }
    } catch (error) {
      toast.error('Error searching');
    } finally {
      setLoading(false);
    }
  };

  const sendConnectionRequest = async (userId) => {
    try {
      await api.post(`/connections/request/${userId}`);
      toast.success('Connection request sent!');
      setUsers(users.filter(user => user._id !== userId));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error sending request');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto py-6 px-4">
        <div className="bg-white rounded-lg shadow">
          {/* Search Header */}
          <div className="p-6 border-b">
            <h1 className="text-2xl font-bold mb-4">Search</h1>
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search people or posts..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b">
            <div className="flex">
              <button
                onClick={() => setActiveTab('users')}
                className={`flex items-center px-6 py-4 font-medium ${
                  activeTab === 'users'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Users className="w-5 h-5 mr-2" />
                People
              </button>
              <button
                onClick={() => setActiveTab('posts')}
                className={`flex items-center px-6 py-4 font-medium ${
                  activeTab === 'posts'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <FileText className="w-5 h-5 mr-2" />
                Posts
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="p-6">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              </div>
            ) : searchQuery.length < 2 ? (
              <div className="text-center py-8 text-gray-500">
                Enter at least 2 characters to search
              </div>
            ) : activeTab === 'users' ? (
              <div className="space-y-4">
                {users.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No users found
                  </div>
                ) : (
                  users.map((user) => (
                    <div
                      key={user._id}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100"
                    >
                      <div className="flex items-center space-x-4">
                        <Link to={`/profile/${user._id}`}>
                          <img
                            src={user.profilePicture}
                            alt={user.firstName}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                        </Link>
                        <div>
                          <Link
                            to={`/profile/${user._id}`}
                            className="font-semibold text-lg hover:text-blue-600"
                          >
                            {user.firstName} {user.lastName}
                          </Link>
                          <p className="text-gray-600">{user.headline}</p>
                          {user.location && (
                            <p className="text-sm text-gray-500">{user.location}</p>
                          )}
                          {user.skills && user.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {user.skills.slice(0, 3).map((skill, index) => (
                                <span
                                  key={index}
                                  className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => sendConnectionRequest(user._id)}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Connect
                      </button>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {posts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No posts found
                  </div>
                ) : (
                  posts.map((post) => (
                    <Link
                      key={post._id}
                      to={`/profile/${post.author._id}`}
                      className="block p-4 bg-gray-50 rounded-lg hover:bg-gray-100"
                    >
                      <div className="flex items-center space-x-3 mb-3">
                        <img
                          src={post.author.profilePicture}
                          alt={post.author.firstName}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <h3 className="font-semibold">
                            {post.author.firstName} {post.author.lastName}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {post.author.headline}
                          </p>
                        </div>
                      </div>
                      <p className="text-gray-800 line-clamp-3">{post.content}</p>
                      {post.image && (
                        <img
                          src={post.image}
                          alt="Post"
                          className="mt-3 rounded-lg max-h-48 object-cover"
                        />
                      )}
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Search;