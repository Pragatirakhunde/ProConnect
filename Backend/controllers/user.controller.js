import User from '../models/User.js';
import cloudinary from '../config/cloudinary.js';
import fs from 'fs';

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Public
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('connections', 'firstName lastName profilePicture headline');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      headline,
      bio,
      location,
      skills
    } = req.body;
    
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Update fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (headline) user.headline = headline;
    if (bio) user.bio = bio;
    if (location) user.location = location;
    if (skills) user.skills = skills;
    
    await user.save();
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// @desc    Upload profile picture
// @route   PUT /api/users/profile-picture
// @access  Private
export const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image'
      });
    }

    // Upload to Cloudinary (SIMPLIFIED - no transformations)
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'proconnect/profiles'
    });

    // Delete local file
    fs.unlinkSync(req.file.path);

    // Update user
    const user = await User.findById(req.user._id);
    user.profilePicture = result.secure_url;
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      data: { profilePicture: result.secure_url }
    });
  } catch (error) {
    console.error('Upload error:', error);
    if (req.file?.path) fs.unlinkSync(req.file.path);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add experience
// @route   POST /api/users/experience
// @access  Private
export const addExperience = async (req, res) => {
  try {
    const { title, company, location, startDate, endDate, current, description } = req.body;
    
    const user = await User.findById(req.user._id);
    
    user.experience.unshift({
      title,
      company,
      location,
      startDate,
      endDate,
      current,
      description
    });
    
    await user.save();
    
    res.json({
      success: true,
      data: user.experience
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete experience
// @route   DELETE /api/users/experience/:expId
// @access  Private
export const deleteExperience = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    user.experience = user.experience.filter(
      exp => exp._id.toString() !== req.params.expId
    );
    
    await user.save();
    
    res.json({
      success: true,
      data: user.experience
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add education
// @route   POST /api/users/education
// @access  Private
export const addEducation = async (req, res) => {
  try {
    const { school, degree, field, startDate, endDate, current, description } = req.body;
    
    const user = await User.findById(req.user._id);
    
    user.education.unshift({
      school,
      degree,
      field,
      startDate,
      endDate,
      current,
      description
    });
    
    await user.save();
    
    res.json({
      success: true,
      data: user.education
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete education
// @route   DELETE /api/users/education/:eduId
// @access  Private
export const deleteEducation = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    user.education = user.education.filter(
      edu => edu._id.toString() !== req.params.eduId
    );
    
    await user.save();
    
    res.json({
      success: true,
      data: user.education
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};