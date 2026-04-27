import express from 'express';
import {
  createProject,
  getProjects,
  getProject,
  expressInterest,
  searchProjects,
  requestToJoin,
  getProjectRequests,
  acceptRequest,
  rejectRequest,
  getMyRequests
} from '../controllers/project.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/search', searchProjects);
router.get('/my-requests', protect, getMyRequests);
router.get('/', getProjects);
router.get('/:id', getProject);
router.get('/:id/requests', protect, getProjectRequests);

router.post('/', protect, createProject);
router.post('/:id/interest', protect, expressInterest);
router.post('/:id/request', protect, requestToJoin);

router.put('/:id/requests/:requestId/accept', protect, acceptRequest);
router.put('/:id/requests/:requestId/reject', protect, rejectRequest);

export default router;