import Project from '../models/Project.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Create new project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      skillsNeeded,
      teamSize,
      duration,
      commitment,
      tags
    } = req.body;

    const project = await Project.create({
      title,
      description,
      category,
      skillsNeeded,
      teamSize: {
        current: 1,
        target: teamSize
      },
      duration,
      commitment,
      creator: req.user._id,
      tags: tags || [],
      collaborators: [{
        user: req.user._id,
        role: 'Creator',
        joinedAt: new Date()
      }]
    });

    await project.populate('creator', 'firstName lastName profilePicture headline');

    res.status(201).json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all projects
// @route   GET /api/projects
// @access  Public
export const getProjects = async (req, res) => {
  try {
    const {
      category,
      status = 'recruiting',
      skills,
      page = 1,
      limit = 12
    } = req.query;

    const query = { isActive: true };

    if (category) query.category = category;
    if (status) query.status = status;
    if (skills) query.skillsNeeded = { $in: skills.split(',') };

    const projects = await Project.find(query)
      .populate('creator', 'firstName lastName profilePicture headline')
      .populate('collaborators.user', 'firstName lastName profilePicture')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Project.countDocuments(query);

    res.json({
      success: true,
      count: projects.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: projects
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Public
export const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('creator', 'firstName lastName profilePicture headline')
      .populate('collaborators.user', 'firstName lastName profilePicture headline')
      .populate('interestedUsers', 'firstName lastName');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Express interest in project
// @route   POST /api/projects/:id/interest
// @access  Private
export const expressInterest = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if already interested
    if (project.interestedUsers.includes(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'Already expressed interest'
      });
    }

    project.interestedUsers.push(req.user._id);
    await project.save();

    // Notify project creator
    await Notification.create({
      recipient: project.creator,
      sender: req.user._id,
      type: 'project_interest',
      message: `${req.user.firstName} ${req.user.lastName} is interested in your project: ${project.title}`
    });

    res.json({
      success: true,
      message: 'Interest expressed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add collaborator to project
// @route   POST /api/projects/:id/collaborators
// @access  Private
export const addCollaborator = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is creator
    if (project.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only project creator can add collaborators'
      });
    }

    // Check if already a collaborator
    const isCollaborator = project.collaborators.some(
      collab => collab.user.toString() === userId
    );

    if (isCollaborator) {
      return res.status(400).json({
        success: false,
        message: 'User is already a collaborator'
      });
    }

    project.collaborators.push({
      user: userId,
      role: role || 'Collaborator',
      joinedAt: new Date()
    });

    project.teamSize.current += 1;
    await project.save();

    // Notify user
    await Notification.create({
      recipient: userId,
      sender: req.user._id,
      type: 'project_invitation',
      message: `You've been added to the project: ${project.title}`
    });

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Search projects
// @route   GET /api/projects/search
// @access  Public
export const searchProjects = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        data: []
      });
    }

    const projects = await Project.find({
      $text: { $search: q },
      isActive: true
    })
    .populate('creator', 'firstName lastName profilePicture headline')
    .sort({ createdAt: -1 })
    .limit(20);

    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

import CollaborationRequest from '../models/CollaborationRequest.js';

// ... existing functions ...

// @desc    Request to join project
// @route   POST /api/projects/:id/request
// @access  Private
export const requestToJoin = async (req, res) => {
  try {
    const { message, proposedRole } = req.body;
    const projectId = req.params.id;

    console.log('Request to join project:', projectId);
    console.log('User:', req.user._id);

    // Find project
    const project = await Project.findById(projectId).populate('creator', 'firstName lastName');
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    console.log('Project found:', project.title);

    // Check if user is the creator
    if (project.creator._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot request to join your own project'
      });
    }

    // Check if already a collaborator
    const isCollaborator = project.collaborators.some(
      collab => collab.user.toString() === req.user._id.toString()
    );

    if (isCollaborator) {
      return res.status(400).json({
        success: false,
        message: 'You are already a collaborator on this project'
      });
    }

    // Check if request already exists
    const existingRequest = await CollaborationRequest.findOne({
      project: projectId,
      sender: req.user._id,
      status: 'pending'
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request for this project'
      });
    }

    console.log('Creating collaboration request...');

    // Create collaboration request
    const request = await CollaborationRequest.create({
      project: projectId,
      sender: req.user._id,
      receiver: project.creator._id,
      message: message || '',
      proposedRole: proposedRole || 'Collaborator',
      status: 'pending'
    });

    console.log('Request created:', request._id);

    // Populate request data
    await request.populate('sender', 'firstName lastName profilePicture headline');
    await request.populate('project', 'title');

    // Create notification for project creator
    console.log('Creating notification for creator:', project.creator._id);
    
    const notification = await Notification.create({
      recipient: project.creator._id,
      sender: req.user._id,
      type: 'collaboration_request',
      message: `${req.user.firstName} ${req.user.lastName} wants to join your project: ${project.title}`,
      link: `/projects/${projectId}`,
      data: {
        projectId: projectId,
        requestId: request._id
      }
    });

    console.log('Notification created:', notification._id);

    // Emit socket event if available
    if (req.app.get('io')) {
      const io = req.app.get('io');
      io.to(project.creator._id.toString()).emit('new_notification', notification);
      console.log('Socket notification emitted');
    }

    res.status(201).json({
      success: true,
      data: request,
      message: 'Request sent successfully! The project creator will review your application.'
    });
  } catch (error) {
    console.error('Request to join error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error sending request. Please try again.'
    });
  }
};

// @desc    Get collaboration requests for a project
// @route   GET /api/projects/:id/requests
// @access  Private (Creator only)
export const getProjectRequests = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    if (project.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const requests = await CollaborationRequest.find({
      project: req.params.id,
      status: 'pending'
    })
      .populate('sender', 'firstName lastName profilePicture headline skills')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Accept collaboration request
// @route   PUT /api/projects/:id/requests/:requestId/accept
// @access  Private (Creator only)
export const acceptRequest = async (req, res) => {
  try {
    const { id: projectId, requestId } = req.params;

    // Find project
    const project = await Project.findById(projectId);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is creator
    if (project.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only project creator can accept requests'
      });
    }

    // Find request
    const request = await CollaborationRequest.findById(requestId)
      .populate('sender', 'firstName lastName');
    
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request has already been processed'
      });
    }

    console.log('Accepting request from:', request.sender.firstName);

    // Update request status
    request.status = 'accepted';
    await request.save();

    // Add user to collaborators
    project.collaborators.push({
      user: request.sender._id,
      role: request.proposedRole,
      joinedAt: new Date()
    });

    project.teamSize.current += 1;

    // Update status if team is full
    if (project.teamSize.current >= project.teamSize.target) {
      project.status = 'in-progress';
    }

    await project.save();

    console.log('Project updated, creating notification...');

    // Create notification for the sender
    const notification = await Notification.create({
      recipient: request.sender._id,
      sender: req.user._id,
      type: 'collaboration_accepted',
      message: `Great news! Your request to join "${project.title}" has been accepted! 🎉`,
      link: `/projects/${projectId}`,
      data: {
        projectId: projectId,
        role: request.proposedRole
      }
    });

    console.log('Notification created:', notification._id);

    // Emit socket event
    if (req.app.get('io')) {
      const io = req.app.get('io');
      io.to(request.sender._id.toString()).emit('new_notification', notification);
    }

    res.json({
      success: true,
      message: `${request.sender.firstName} has been added to the project!`,
      data: project
    });
  } catch (error) {
    console.error('Accept request error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reject collaboration request
// @route   PUT /api/projects/:id/requests/:requestId/reject
// @access  Private (Creator only)
export const rejectRequest = async (req, res) => {
  try {
    const { id: projectId, requestId } = req.params;

    // Find project
    const project = await Project.findById(projectId);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is creator
    if (project.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only project creator can reject requests'
      });
    }

    // Find request
    const request = await CollaborationRequest.findById(requestId)
      .populate('sender', 'firstName lastName');
    
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Request has already been processed'
      });
    }

    // Update request status
    request.status = 'rejected';
    await request.save();

    console.log('Request rejected, creating notification...');

    // Create notification for the sender
    const notification = await Notification.create({
      recipient: request.sender._id,
      sender: req.user._id,
      type: 'collaboration_rejected',
      message: `Your request to join "${project.title}" was not accepted this time. Keep exploring other opportunities!`,
      link: `/community`,
      data: {
        projectId: projectId
      }
    });

    // Emit socket event
    if (req.app.get('io')) {
      const io = req.app.get('io');
      io.to(request.sender._id.toString()).emit('new_notification', notification);
    }

    res.json({
      success: true,
      message: 'Request rejected'
    });
  } catch (error) {
    console.error('Reject request error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get my collaboration requests (sent)
// @route   GET /api/projects/my-requests
// @access  Private
export const getMyRequests = async (req, res) => {
  try {
    const requests = await CollaborationRequest.find({
      sender: req.user._id
    })
    .populate('project', 'title description category')
    .populate('receiver', 'firstName lastName profilePicture')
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