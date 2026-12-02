import { Router } from 'express';
import {
  createStaff,
  listStaff,
  updateStaff,
} from '../controllers/staffController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  createStaffValidator,
  updateStaffValidator,
} from '../validators/staffValidators.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/', listStaff);
router.post('/', createStaffValidator, validateRequest, createStaff);
router.patch('/:id', updateStaffValidator, validateRequest, updateStaff);

export default router;
