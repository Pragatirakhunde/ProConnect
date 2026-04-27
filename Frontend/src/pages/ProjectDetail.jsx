import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Users,
  Clock,
  Briefcase,
  MapPin,
  Check,
  X,
  Send
} from 'lucide-react';

const ProjectDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');

  const isCreator = project?.creator?._id === user?._id;
  const isCollaborator = project?.collaborators?.some(c => c.user._id === user?._id);

  useEffect(() => {
    if (id) {
      fetchProject();
    }
  }, [id]);

  useEffect(() => {
    if (project && user && project.creator?._id === user?._id) {
      fetchRequests();
    }
  }, [project, user]);

  const fetchProject = async () => {
    try {
      const response = await api.get(`/projects/${id}`);
      setProject(response.data.data);
    } catch (error) {
      toast.error('Error loading project');
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const response = await api.get(`/projects/${id}/requests`);
      setRequests(response.data.data);
    } catch (error) {
      console.error('Error loading requests:', error);
    }
  };

  const handleRequestToJoin = async () => {
    if (!requestMessage.trim()) {
      toast.error('Please write a message explaining why you want to join');
      return;
    }

    try {
      const response = await api.post(`/projects/${id}/request`, {
        message: requestMessage,
        proposedRole: 'Collaborator'
      });

      // Show success message from backend
      toast.success(response.data.message || 'Request sent successfully! 🎉');

      setShowRequestModal(false);
      setRequestMessage('');
      fetchProject();
    } catch (error) {
      console.error('Request error:', error);
      const errorMessage = error.response?.data?.message || 'Error sending request. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      const response = await api.put(`/projects/${id}/requests/${requestId}/accept`);
      toast.success(response.data.message || 'Request accepted! 🎉');
      fetchRequests();
      fetchProject();
    } catch (error) {
      console.error('Accept error:', error);
      toast.error(error.response?.data?.message || 'Error accepting request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to reject this request?')) {
      return;
    }

    try {
      const response = await api.put(`/projects/${id}/requests/${requestId}/reject`);
      toast.success(response.data.message || 'Request rejected');
      fetchRequests();
    } catch (error) {
      console.error('Reject error:', error);
      toast.error(error.response?.data?.message || 'Error rejecting request');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!project) {
    return <div>Project not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto py-6 px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold">{project.title}</h1>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${project.status === 'recruiting' ? 'bg-green-100 text-green-800' :
                  project.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                    project.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                      'bg-yellow-100 text-yellow-800'
                  }`}>
                  {project.status}
                </span>
              </div>

              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  {project.teamSize.current}/{project.teamSize.target} team members
                </div>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {project.duration}
                </div>
                <div className="flex items-center">
                  <Briefcase className="w-4 h-4 mr-1" />
                  {project.commitment}
                </div>
              </div>

              <p className="text-gray-700 whitespace-pre-wrap">{project.description}</p>
            </div>

            {!isCreator && !isCollaborator && project.status === 'recruiting' && (
              <button
                onClick={() => setShowRequestModal(true)}
                className="ml-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Request to Join
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Skills Needed */}
            {project.skillsNeeded && project.skillsNeeded.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">Skills Needed</h2>
                <div className="flex flex-wrap gap-2">
                  {project.skillsNeeded.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Collaboration Requests (Creator Only) */}
            {isCreator && requests.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">
                  Collaboration Requests ({requests.length})
                </h2>
                <div className="space-y-4">
                  {requests.map((request) => (
                    <div
                      key={request._id}
                      className="border rounded-lg p-4 hover:bg-gray-50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <img
                            src={request.sender.profilePicture}
                            alt={request.sender.firstName}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <Link
                              to={`/profile/${request.sender._id}`}
                              className="font-semibold hover:text-blue-600"
                            >
                              {request.sender.firstName} {request.sender.lastName}
                            </Link>
                            <p className="text-sm text-gray-600">
                              {request.sender.headline}
                            </p>
                            {request.message && (
                              <p className="text-sm text-gray-700 mt-2">
                                "{request.message}"
                              </p>
                            )}
                            {request.sender.skills && request.sender.skills.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {request.sender.skills.slice(0, 5).map((skill, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleAcceptRequest(request._id)}
                            className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                            title="Accept"
                          >
                            <Check className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleRejectRequest(request._id)}
                            className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                            title="Reject"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Project Creator */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Project Creator</h2>
              <Link
                to={`/profile/${project.creator._id}`}
                className="flex items-center space-x-3 hover:bg-gray-50 p-2 rounded-lg"
              >
                <img
                  src={project.creator.profilePicture}
                  alt={project.creator.firstName}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold">
                    {project.creator.firstName} {project.creator.lastName}
                  </p>
                  <p className="text-sm text-gray-600">{project.creator.headline}</p>
                </div>
              </Link>
            </div>

            {/* Collaborators */}
            {project.collaborators && project.collaborators.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold mb-4">
                  Team ({project.collaborators.length})
                </h2>
                <div className="space-y-3">
                  {project.collaborators.map((collab) => (
                    <Link
                      key={collab._id}
                      to={`/profile/${collab.user._id}`}
                      className="flex items-center space-x-3 hover:bg-gray-50 p-2 rounded-lg"
                    >
                      <img
                        src={collab.user.profilePicture}
                        alt={collab.user.firstName}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-sm">
                          {collab.user.firstName} {collab.user.lastName}
                        </p>
                        <p className="text-xs text-gray-600">{collab.role}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Project Stats */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Project Stats</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Views</span>
                  <span className="font-semibold">{project.viewCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Interested</span>
                  <span className="font-semibold">
                    {project.interestedUsers?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Category</span>
                  <span className="font-semibold capitalize">{project.category}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-2">Request to Join Project</h3>
            <p className="text-sm text-gray-600 mb-4">
              Tell the project creator why you'd be a great fit for this project.
            </p>
            <textarea
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Example: I have 3 years of experience with React and would love to contribute to the frontend development..."
              rows="5"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
              required
            />
            <div className="flex space-x-3">
              <button
                onClick={handleRequestToJoin}
                disabled={!requestMessage.trim()}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4 inline mr-2" />
                Send Request
              </button>
              <button
                onClick={() => {
                  setShowRequestModal(false);
                  setRequestMessage('');
                }}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;