import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { 
  ThumbsUp, 
  MessageCircle, 
  MoreHorizontal, 
  Trash2, 
  Edit 
} from 'lucide-react';
import CommentSection from './CommentSection';

const PostCard = ({ post, onDelete, onUpdate }) => {
  const [showComments, setShowComments] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isLiked, setIsLiked] = useState(
    post.likes.includes(useAuth().user?._id)
  );
  const [likesCount, setLikesCount] = useState(post.likes.length);
  const [commentsCount, setCommentsCount] = useState(post.comments.length);
  const { user } = useAuth();

  const isOwner = post.author._id === user._id;

  const handleLike = async () => {
    try {
      const response = await api.put(`/posts/${post._id}/like`);
      setIsLiked(!isLiked);
      setLikesCount(response.data.data.likesCount);
    } catch (error) {
      toast.error('Error liking post');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;

    try {
      await api.delete(`/posts/${post._id}`);
      onDelete(post._id);
      toast.success('Post deleted successfully');
    } catch (error) {
      toast.error('Error deleting post');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Post Header */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <Link 
            to={`/profile/${post.author._id}`}
            className="flex items-center space-x-3"
          >
            <img
              src={post.author.profilePicture}
              alt={post.author.firstName}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <h3 className="font-semibold hover:text-blue-600">
                {post.author.firstName} {post.author.lastName}
              </h3>
              <p className="text-sm text-gray-500">
                {post.author.headline}
              </p>
              <p className="text-xs text-gray-400">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </p>
            </div>
          </Link>

          {isOwner && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>

              {showMenu && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-20">
                    <button
                      onClick={handleDelete}
                      className="w-full flex items-center px-4 py-2 hover:bg-gray-100 text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Post
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Post Content */}
        <div className="mt-4">
          <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
          
          {post.image && (
            <img
              src={post.image}
              alt="Post"
              className="mt-4 w-full rounded-lg object-cover max-h-96"
            />
          )}
        </div>

        {/* Post Stats */}
        <div className="flex items-center justify-between mt-4 pt-2 border-t text-sm text-gray-500">
          <span>{likesCount} {likesCount === 1 ? 'like' : 'likes'}</span>
          <span>{commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}</span>
        </div>

        {/* Post Actions */}
        <div className="flex items-center space-x-4 mt-2 pt-2 border-t">
          <button
            onClick={handleLike}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 rounded-md hover:bg-gray-100 transition-colors ${
              isLiked ? 'text-blue-600' : 'text-gray-600'
            }`}
          >
            <ThumbsUp className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            <span className="font-medium">Like</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex-1 flex items-center justify-center space-x-2 py-2 rounded-md hover:bg-gray-100 transition-colors text-gray-600"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="font-medium">Comment</span>
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <CommentSection 
          postId={post._id} 
          comments={post.comments}
          onCommentAdded={() => setCommentsCount(prev => prev + 1)}
        />
      )}
    </div>
  );
};

export default PostCard;