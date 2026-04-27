import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import ConnectionRequests from '../components/network/ConnectionRequests';
import ConnectionsList from '../components/network/ConnectionsList';

const Network = () => {
  const [activeTab, setActiveTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [requestsRes, connectionsRes] = await Promise.all([
        api.get('/connections/requests'),
        api.get('/connections')
      ]);
      
      setRequests(requestsRes.data.data);
      setConnections(connectionsRes.data.data);
    } catch (error) {
      toast.error('Error loading network data');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (connectionId) => {
    try {
      await api.put(`/connections/accept/${connectionId}`);
      toast.success('Connection request accepted');
      fetchData();
    } catch (error) {
      toast.error('Error accepting request');
    }
  };

  const handleReject = async (connectionId) => {
    try {
      await api.put(`/connections/reject/${connectionId}`);
      toast.success('Connection request rejected');
      fetchData();
    } catch (error) {
      toast.error('Error rejecting request');
    }
  };

  const handleRemove = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this connection?')) return;

    try {
      await api.delete(`/connections/${userId}`);
      toast.success('Connection removed');
      fetchData();
    } catch (error) {
      toast.error('Error removing connection');
    }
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
      <div className="max-w-5xl mx-auto py-6 px-4">
        <div className="bg-white rounded-lg shadow">
          {/* Tabs */}
          <div className="border-b">
            <div className="flex">
              <button
                onClick={() => setActiveTab('requests')}
                className={`px-6 py-4 font-medium ${
                  activeTab === 'requests'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Requests ({requests.length})
              </button>
              <button
                onClick={() => setActiveTab('connections')}
                className={`px-6 py-4 font-medium ${
                  activeTab === 'connections'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Connections ({connections.length})
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'requests' ? (
              <ConnectionRequests
                requests={requests}
                onAccept={handleAccept}
                onReject={handleReject}
              />
            ) : (
              <ConnectionsList
                connections={connections}
                onRemove={handleRemove}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Network;