import express from 'express';
import {
  sendConnectionRequest,
  acceptConnectionRequest,
  rejectConnectionRequest,
  getConnectionRequests,
  getConnections,
  removeConnection
} from '../controllers/connection.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/request/:userId', protect, sendConnectionRequest);
router.put('/accept/:connectionId', protect, acceptConnectionRequest);
router.put('/reject/:connectionId', protect, rejectConnectionRequest);
router.get('/requests', protect, getConnectionRequests);
router.get('/', protect, getConnections);
router.delete('/:userId', protect, removeConnection);

export default router;