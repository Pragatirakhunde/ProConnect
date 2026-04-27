import User from '../models/User.js';
import Post from '../models/Post.js';
import { ProfileAnalyzer } from '../services/profileAnalyzer.js';

// @desc    Get profile optimization dashboard
// @route   GET /api/profile-optimizer/dashboard
// @access  Private
export const getOptimizerDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('connections');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's posts count
    const postsCount = await Post.countDocuments({ 
      author: user._id, 
      isActive: true 
    });

    // Calculate profile score
    const scoreData = ProfileAnalyzer.calculateProfileScore({
      ...user.toObject(),
      postsCount
    });

    // Generate personalized action plan
    const actionPlan = ProfileAnalyzer.generateActionPlan(user, scoreData.breakdown);

    // Generate keyword suggestions
    const keywordSuggestions = ProfileAnalyzer.generateKeywordSuggestions(user);

    // Calculate engagement metrics
    const recentPosts = await Post.find({ 
      author: user._id, 
      isActive: true 
    })
    .sort({ createdAt: -1 })
    .limit(10);

    const totalLikes = recentPosts.reduce((sum, post) => sum + post.likes.length, 0);
    const totalComments = recentPosts.reduce((sum, post) => sum + post.comments.length, 0);

    const analytics = {
      profileViews: Math.floor(Math.random() * 100) + 50, // Placeholder
      searchAppearances: Math.floor(Math.random() * 50) + 20, // Placeholder
      postsCount,
      totalLikes,
      totalComments,
      engagementRate: postsCount > 0 
        ? Math.round(((totalLikes + totalComments) / postsCount) * 10) / 10
        : 0
    };

    res.json({
      success: true,
      data: {
        profileScore: scoreData,
        actionPlan,
        keywordSuggestions,
        analytics
      }
    });
  } catch (error) {
    console.error('Profile optimizer error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Complete an action item
// @route   POST /api/profile-optimizer/complete-action
// @access  Private
export const completeAction = async (req, res) => {
  try {
    const { actionId } = req.body;
    
    // This would typically update a user's completed actions in the database
    // For now, we'll just return success
    
    res.json({
      success: true,
      message: 'Action marked as complete',
      data: { actionId }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};