import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import ProfileHeader from '../components/profile/ProfileHeader';
import ProfileAbout from '../components/profile/ProfileAbout';
import ProfileExperience from '../components/profile/ProfileExperience';
import ProfileEducation from '../components/profile/ProfileEducation';
import PostCard from '../components/feed/PostCard';

const Profile = () => {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  const isOwnProfile = currentUser?._id === id;

  useEffect(() => {
    fetchProfile();
    fetchUserPosts();
  }, [id]);

  const fetchProfile = async () => {
    try {
      const response = await api.get(`/users/${id}`);
      setProfile(response.data.data);
    } catch (error) {
      toast.error('Error loading profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await api.get(`/posts/user/${id}`);
      setPosts(response.data.data);
    } catch (error) {
      console.error('Error loading posts:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Profile not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto py-6 px-4">
        <div className="space-y-4">
          {/* Profile Header */}
          <ProfileHeader 
            profile={profile} 
            isOwnProfile={isOwnProfile}
            onUpdate={setProfile}
          />

          {/* About Section */}
          <ProfileAbout 
            profile={profile}
            isOwnProfile={isOwnProfile}
            onUpdate={setProfile}
          />

          {/* Experience Section */}
          <ProfileExperience
            experience={profile.experience}
            isOwnProfile={isOwnProfile}
            onUpdate={fetchProfile}
          />

          {/* Education Section */}
          <ProfileEducation
            education={profile.education}
            isOwnProfile={isOwnProfile}
            onUpdate={fetchProfile}
          />

          {/* Posts Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Posts</h2>
            <div className="space-y-4">
              {posts.length === 0 ? (
                <p className="text-gray-600 text-center py-8">No posts yet</p>
              ) : (
                posts.map(post => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onDelete={(postId) => setPosts(prev => prev.filter(p => p._id !== postId))}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;