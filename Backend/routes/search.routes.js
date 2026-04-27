import express from 'express';
import { searchUsers, searchPosts } from '../controllers/search.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/users', protect, searchUsers);
router.get('/posts', protect, searchPosts);

export default router;