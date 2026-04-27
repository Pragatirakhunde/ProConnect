import express from 'express';
import {
  getUserProfile,
  updateProfile,
  uploadProfilePicture,
  addExperience,
  deleteExperience,
  addEducation,
  deleteEducation
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

// Profile routes
router.get('/:id', getUserProfile);
router.put('/profile', protect, updateProfile);
router.put('/profile-picture', protect, upload.single('image'), uploadProfilePicture);

// Experience routes
router.post('/experience', protect, addExperience);
router.delete('/experience/:expId', protect, deleteExperience);

// Education routes
router.post('/education', protect, addEducation);
router.delete('/education/:eduId', protect, deleteEducation);

export default router;