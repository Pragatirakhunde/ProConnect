import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import cloudinary from '../config/cloudinary.js';

// @desc    Create post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res) => {
  try {
    const { content, visibility } = req.body;
    
    let imageUrl = '';
    
    // Upload image if provided
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: 'proconnect/posts'
      });
      imageUrl = result.secure_url;
    }
    
    const post = await Post.create({
      author: req.user._id,
      content,
      image: imageUrl,
      visibility: visibility || 'connections'
    });
    
    // Populate author details
    await post.populate('author', 'firstName lastName profilePicture headline');
    
    res.status(201).json({
      success: true,
      data: post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get feed (posts from connections)
// @route   GET /api/posts/feed
// @access  Private
export const getFeed = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Get user's connections
    const user = await User.findById(req.user._id);
    const connectionIds = [...user.connections, req.user._id]; // Include own posts
    
    // Get posts from connections
    const posts = await Post.find({
      author: { $in: connectionIds },
      isActive: true
    })
    .populate('author', 'firstName lastName profilePicture headline')
    .populate({
      path: 'comments',
      populate: {
        path: 'author',
        select: 'firstName lastName profilePicture'
      },
      options: { limit: 3, sort: { createdAt: -1 } }
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
    
    const total = await Post.countDocuments({
      author: { $in: connectionIds },
      isActive: true
    });
    
    res.json({
      success: true,
      count: posts.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: posts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Public
export const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'firstName lastName profilePicture headline')
      .populate({
        path: 'comments',
        populate: {
          path: 'author',
          select: 'firstName lastName profilePicture'
        }
      });
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
export const updatePost = async (req, res) => {
  try {
    let post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    // Check ownership
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    
    const { content, visibility } = req.body;
    
    if (content) post.content = content;
    if (visibility) post.visibility = visibility;
    
    await post.save();
    await post.populate('author', 'firstName lastName profilePicture headline');
    
    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    // Check ownership or admin
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    
    // Soft delete
    post.isActive = false;
    await post.save();
    
    res.json({
      success: true,
      message: 'Post deleted'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Like/Unlike post
// @route   PUT /api/posts/:id/like
// @access  Private
export const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    const userId = req.user._id;
    const likeIndex = post.likes.indexOf(userId);
    
    if (likeIndex === -1) {
      // Like the post
      post.likes.push(userId);
      
      // Create notification (don't notify self)
      if (post.author.toString() !== userId.toString()) {
        await Notification.create({
          recipient: post.author,
          sender: userId,
          type: 'post_like',
          post: post._id
        });
        
        // Emit socket event
        const io = req.app.get('io');
        io.to(post.author.toString()).emit('new_notification', {
          type: 'post_like',
          sender: req.user,
          post: post._id
        });
      }
    } else {
      // Unlike the post
      post.likes.splice(likeIndex, 1);
    }
    
    await post.save();
    
    res.json({
      success: true,
      data: {
        likes: post.likes,
        likesCount: post.likes.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add comment to post
// @route   POST /api/posts/:id/comments
// @access  Private
export const addComment = async (req, res) => {
  try {
    const { content } = req.body;
    
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    // Create comment
    const comment = await Comment.create({
      post: post._id,
      author: req.user._id,
      content
    });
    
    // Add to post
    post.comments.push(comment._id);
    await post.save();
    
    // Populate comment
    await comment.populate('author', 'firstName lastName profilePicture');
    
    // Create notification (don't notify self)
    if (post.author.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.author,
        sender: req.user._id,
        type: 'post_comment',
        post: post._id,
        comment: comment._id
      });
      
      // Emit socket event
      const io = req.app.get('io');
      io.to(post.author.toString()).emit('new_notification', {
        type: 'post_comment',
        sender: req.user,
        post: post._id
      });
    }
    
    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete comment
// @route   DELETE /api/posts/:id/comments/:commentId
// @access  Private
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }
    
    // Check ownership
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    
    // Remove from post
    await Post.findByIdAndUpdate(req.params.id, {
      $pull: { comments: comment._id }
    });
    
    // Delete comment
    await comment.deleteOne();
    
    res.json({
      success: true,
      message: 'Comment deleted'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user's posts
// @route   GET /api/posts/user/:userId
// @access  Public
export const getUserPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      author: req.params.userId,
      isActive: true
    })
    .populate('author', 'firstName lastName profilePicture headline')
    .sort({ createdAt: -1 });
    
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