import express from 'express';
import {
  sendMessage,
  getConversation,
  getConversations,
  markAsRead
} from '../controllers/message.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/:receiverId', protect, sendMessage);
router.get('/conversation/:userId', protect, getConversation);
router.get('/conversations', protect, getConversations);
router.put('/read/:userId', protect, markAsRead);

export default router;