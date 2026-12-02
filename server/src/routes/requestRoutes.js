import { Router } from 'express';
import {
  assignRequest,
  createRequest,
  deleteRequest,
  getDashboardStats,
  getRequestById,
  listRequests,
  updateRequest,
  updateRequestStatus,
} from '../controllers/requestController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';
import {
  assignRequestValidator,
  createRequestValidator,
  listRequestsQueryValidator,
  requestIdParamValidator,
  updateRequestValidator,
  updateStatusValidator,
} from '../validators/requestValidators.js';

const router = Router();

router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/', listRequestsQueryValidator, validateRequest, listRequests);
router.post('/', createRequestValidator, validateRequest, createRequest);

router.get('/:id', requestIdParamValidator, validateRequest, getRequestById);
router.put('/:id', updateRequestValidator, validateRequest, updateRequest);
router.patch('/:id', updateRequestValidator, validateRequest, updateRequest);
router.delete('/:id', requestIdParamValidator, validateRequest, deleteRequest);

router.patch(
  '/:id/assign',
  authorize('admin'),
  assignRequestValidator,
  validateRequest,
  assignRequest
);
router.patch(
  '/:id/status',
  authorize('admin'),
  updateStatusValidator,
  validateRequest,
  updateRequestStatus
);

export default router;
