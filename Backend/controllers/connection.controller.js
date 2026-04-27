import Connection from '../models/Connection.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Send connection request
// @route   POST /api/connections/request/:userId
// @access  Private
export const sendConnectionRequest = async (req, res) => {
  try {
    const senderId = req.user._id;
    const receiverId = req.params.userId;
    
    // Check if trying to connect to self
    if (senderId.toString() === receiverId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot send connection request to yourself'
      });
    }
    
    // Check if receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Check if connection already exists
    const existingConnection = await Connection.findOne({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId }
      ]
    });
    
    if (existingConnection) {
      return res.status(400).json({
        success: false,
        message: 'Connection request already exists'
      });
    }
    
    // Create connection request
    const connection = await Connection.create({
      sender: senderId,
      receiver: receiverId,
      status: 'pending'
    });
    
    // Create notification
    await Notification.create({
      recipient: receiverId,
      sender: senderId,
      type: 'connection_request'
    });
    
    // Emit socket event (will implement later)
    const io = req.app.get('io');
    io.to(receiverId.toString()).emit('new_notification', {
      type: 'connection_request',
      sender: req.user
    });
    
    res.status(201).json({
      success: true,
      data: connection
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Accept connection request
// @route   PUT /api/connections/accept/:connectionId
// @access  Private
export const acceptConnectionRequest = async (req, res) => {
  try {
    const connection = await Connection.findById(req.params.connectionId);
    
    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found'
      });
    }
    
    // Check if user is the receiver
    if (connection.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    
    // Update connection status
    connection.status = 'accepted';
    await connection.save();
    
    // Add to each user's connections array
    await User.findByIdAndUpdate(connection.sender, {
      $addToSet: { connections: connection.receiver }
    });
    
    await User.findByIdAndUpdate(connection.receiver, {
      $addToSet: { connections: connection.sender }
    });
    
    // Create notification
    await Notification.create({
      recipient: connection.sender,
      sender: connection.receiver,
      type: 'connection_accepted'
    });
    
    // Emit socket event
    const io = req.app.get('io');
    io.to(connection.sender.toString()).emit('new_notification', {
      type: 'connection_accepted',
      sender: req.user
    });
    
    res.json({
      success: true,
      data: connection
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reject connection request
// @route   PUT /api/connections/reject/:connectionId
// @access  Private
export const rejectConnectionRequest = async (req, res) => {
  try {
    const connection = await Connection.findById(req.params.connectionId);
    
    if (!connection) {
      return res.status(404).json({
        success: false,
        message: 'Connection request not found'
      });
    }
    
    // Check if user is the receiver
    if (connection.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }
    
    // Update status or delete
    connection.status = 'rejected';
    await connection.save();
    
    res.json({
      success: true,
      message: 'Connection request rejected'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get connection requests
// @route   GET /api/connections/requests
// @access  Private
export const getConnectionRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      receiver: req.user._id,
      status: 'pending'
    })
    .populate('sender', 'firstName lastName profilePicture headline')
    .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user connections
// @route   GET /api/connections
// @access  Private
export const getConnections = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('connections', 'firstName lastName profilePicture headline location');
    
    res.json({
      success: true,
      count: user.connections.length,
      data: user.connections
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Remove connection
// @route   DELETE /api/connections/:userId
// @access  Private
export const removeConnection = async (req, res) => {
  try {
    const userId = req.user._id;
    const connectionId = req.params.userId;
    
    // Remove from both users' connections
    await User.findByIdAndUpdate(userId, {
      $pull: { connections: connectionId }
    });
    
    await User.findByIdAndUpdate(connectionId, {
      $pull: { connections: userId }
    });
    
    // Delete connection document
    await Connection.deleteOne({
      $or: [
        { sender: userId, receiver: connectionId },
        { sender: connectionId, receiver: userId }
      ]
    });
    
    res.json({
      success: true,
      message: 'Connection removed'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};