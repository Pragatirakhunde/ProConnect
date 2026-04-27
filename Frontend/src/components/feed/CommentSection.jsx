import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { Send, Trash2 } from 'lucide-react';

const CommentSection = ({ postId, comments: initialComments, onCommentAdded }) => {
  const [comments, setComments] = useState(initialComments || []);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (initialComments) {
      setComments(initialComments);
    }
  }, [initialComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newComment.trim()) return;

    setLoading(true);

    try {
      const response = await api.post(`/posts/${postId}/comments`, {
        content: newComment
      });

      setComments(prev => [...prev, response.data.data]);
      setNewComment('');
      onCommentAdded();
      toast.success('Comment added');
    } catch (error) {
      toast.error('Error adding comment');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await api.delete(`/posts/${postId}/comments/${commentId}`);
      setComments(prev => prev.filter(c => c._id !== commentId));
      toast.success('Comment deleted');
    } catch (error) {
      toast.error('Error deleting comment');
    }
  };

  return (
    <div className="border-t bg-gray-50 p-4">
      {/* Comments List */}
      <div className="space-y-4 mb-4">
        {comments.map(comment => (
          <div key={comment._id} className="flex space-x-3">
            <Link to={`/profile/${comment.author._id}`}>
              <img
                src={comment.author.profilePicture}
                alt={comment.author.firstName}
                className="w-8 h-8 rounded-full object-cover"
              />
            </Link>
            <div className="flex-1">
              <div className="bg-white rounded-lg p-3">
                <Link 
                  to={`/profile/${comment.author._id}`}
                  className="font-semibold text-sm hover:text-blue-600"
                >
                  {comment.author.firstName} {comment.author.lastName}
                </Link>
                <p className="text-sm text-gray-800 mt-1">{comment.content}</p>
              </div>
              <div className="flex items-center space-x-4 mt-1 px-3 text-xs text-gray-500">
                <span>
                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                </span>
                {comment.author._id === user._id && (
                  <button
                    onClick={() => handleDelete(comment._id)}
                    className="hover:text-red-600"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Comment */}
      <form onSubmit={handleSubmit} className="flex space-x-3">
        <img
          src={user?.profilePicture}
          alt={user?.firstName}
          className="w-8 h-8 rounded-full object-cover"
        />
        <div className="flex-1 flex space-x-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading || !newComment.trim()}
            className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default CommentSection;