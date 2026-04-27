import User from '../models/User.js';
import Post from '../models/Post.js';

// @desc    Search users
// @route   GET /api/search/users?q=query
// @access  Private
export const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        data: []
      });
    }

    const users = await User.find({
      $text: { $search: q },
      _id: { $ne: req.user._id } // Exclude self
    })
    .select('firstName lastName profilePicture headline location skills')
    .limit(20);

    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Search posts
// @route   GET /api/search/posts?q=query
// @access  Private
export const searchPosts = async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        data: []
      });
    }

    const posts = await Post.find({
      content: { $regex: q, $options: 'i' },
      isActive: true
    })
    .populate('author', 'firstName lastName profilePicture headline')
    .sort({ createdAt: -1 })
    .limit(20);

    res.json({
      success: true,
      count: posts.length,
      data: posts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};