import { Link } from 'react-router-dom';

const ConnectionRequests = ({ requests, onAccept, onReject }) => {
  if (requests.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No pending connection requests
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <div
          key={request._id}
          className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
        >
          <div className="flex items-center space-x-4">
            <Link to={`/profile/${request.sender._id}`}>
              <img
                src={request.sender.profilePicture}
                alt={request.sender.firstName}
                className="w-16 h-16 rounded-full object-cover"
              />
            </Link>
            <div>
              <Link
                to={`/profile/${request.sender._id}`}
                className="font-semibold text-lg hover:text-blue-600"
              >
                {request.sender.firstName} {request.sender.lastName}
              </Link>
              <p className="text-gray-600">{request.sender.headline}</p>
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => onAccept(request._id)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Accept
            </button>
            <button
              onClick={() => onReject(request._id)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ConnectionRequests;