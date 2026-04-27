import express from 'express';
import { 
  getOptimizerDashboard, 
  completeAction 
} from '../controllers/profileOptimizer.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect); // All routes are protected

router.get('/dashboard', getOptimizerDashboard);
router.post('/complete-action', completeAction);

export default router;