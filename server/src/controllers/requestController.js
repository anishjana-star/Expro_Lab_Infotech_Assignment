import { ServiceRequest } from '../models/ServiceRequest.js';
import { Staff } from '../models/Staff.js';
import {
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
  REQUEST_STATUSES,
  VALID_STATUS_TRANSITIONS,
} from '../constants/requestConstants.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ALLOWED_SORT_FIELDS = new Set([
  'createdAt',
  'updatedAt',
  'priority',
  'status',
  'title',
]);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function populateRequestQuery(query) {
  return query
    .populate('createdBy', 'name email department role')
    .populate('assignedTo', 'name email department specialization isActive')
    .populate('assignedBy', 'name email')
    .populate('statusHistory.changedBy', 'name email role');
}

function assertRequestAccess(requestDoc, user) {
  if (user.role === 'admin') {
    return;
  }

  const ownerId =
    requestDoc.createdBy?._id?.toString() || requestDoc.createdBy?.toString();
  if (ownerId !== user._id.toString()) {
    throw new ApiError(403, 'Access denied. You can only access your own requests.');
  }
}

async function applyAssignment(requestDoc, staffId, adminUser, note = '') {
  const staffMember = await Staff.findById(staffId);
  if (!staffMember || !staffMember.isActive) {
    throw new ApiError(400, 'Selected staff member was not found or is inactive.');
  }

  const previousStaffId = requestDoc.assignedTo?.toString();
  requestDoc.assignedTo = staffMember._id;
  requestDoc.assignedBy = adminUser._id;
  requestDoc.assignedAt = new Date();

  const shouldMoveToAssigned = requestDoc.status === 'Pending';
  if (shouldMoveToAssigned) {
    requestDoc.status = 'Assigned';
  }

  const actionLabel = previousStaffId ? 'Reassigned' : 'Assigned';
  const historyNote =
    note || `${actionLabel} to ${staffMember.name} (${staffMember.department})`;

  requestDoc.statusHistory.push({
    status: requestDoc.status,
    note: historyNote,
    changedBy: adminUser._id,
  });
}

async function applyStatusTransition(
  requestDoc,
  nextStatus,
  adminUser,
  { staffId, note, resolutionNotes } = {}
) {
  const allowedNext = VALID_STATUS_TRANSITIONS[requestDoc.status] || [];
  if (!allowedNext.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Invalid status transition from "${requestDoc.status}" to "${nextStatus}".`
    );
  }

  if (staffId) {
    const staffMember = await Staff.findById(staffId);
    if (!staffMember || !staffMember.isActive) {
      throw new ApiError(400, 'Selected staff member was not found or is inactive.');
    }
    requestDoc.assignedTo = staffMember._id;
    requestDoc.assignedBy = adminUser._id;
    requestDoc.assignedAt = new Date();
  }

  if (nextStatus === 'Assigned' && !requestDoc.assignedTo) {
    throw new ApiError(400, 'Please assign a staff member before setting status to Assigned.');
  }

  if (nextStatus === 'Pending') {
    requestDoc.assignedTo = null;
    requestDoc.assignedBy = null;
    requestDoc.assignedAt = null;
    requestDoc.resolvedAt = null;
  } else if (nextStatus === 'Resolved') {
    requestDoc.resolvedAt = new Date();
  } else {
    requestDoc.resolvedAt = null;
  }

  if (resolutionNotes !== undefined) {
    requestDoc.resolutionNotes = resolutionNotes;
  }

  requestDoc.status = nextStatus;
  requestDoc.statusHistory.push({
    status: nextStatus,
    note: note || `Status updated to ${nextStatus}`,
    changedBy: adminUser._id,
  });
}

/**
 * GET /api/requests/stats
 * Aggregates total requests and counts by status, priority, and category.
 * Admins receive global stats; standard users receive stats for their own requests.
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const matchStage = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

  const [aggregated] = await ServiceRequest.aggregate([
    { $match: matchStage },
    {
      $facet: {
        totalCount: [{ $count: 'count' }],
        statusCounts: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        priorityCounts: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        categoryCounts: [
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ],
      },
    },
  ]);

  const byStatus = Object.fromEntries(REQUEST_STATUSES.map((status) => [status, 0]));
  for (const row of aggregated?.statusCounts || []) {
    if (row._id in byStatus) {
      byStatus[row._id] = row.count;
    }
  }

  const byPriority = Object.fromEntries(REQUEST_PRIORITIES.map((priority) => [priority, 0]));
  for (const row of aggregated?.priorityCounts || []) {
    if (row._id in byPriority) {
      byPriority[row._id] = row.count;
    }
  }

  const byCategory = (aggregated?.categoryCounts || []).map((row) => ({
    category: row._id,
    count: row.count,
  }));

  const recentRequests = await populateRequestQuery(
    ServiceRequest.find(matchStage).sort({ createdAt: -1 }).limit(5)
  );

  res.status(200).json({
    success: true,
    data: {
      total: aggregated?.totalCount?.[0]?.count || 0,
      byStatus,
      byPriority,
      byCategory,
      recentRequests,
      scope: req.user.role === 'admin' ? 'all' : 'own',
    },
  });
});

/**
 * GET /api/requests
 * Lists requests with search by title/code, filters (status, category, priority), and pagination.
 */
export const listRequests = asyncHandler(async (req, res) => {
  const {
    search = '',
    status = '',
    category = '',
    priority = '',
    unassigned = '',
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    order = 'desc',
  } = req.query;

  const filter = {};
  if (req.user.role !== 'admin') {
    filter.createdBy = req.user._id;
  }

  if (status) {
    filter.status = status;
  }
  if (category) {
    filter.category = category;
  }
  if (priority) {
    filter.priority = priority;
  }
  if (req.user.role === 'admin' && unassigned === 'true') {
    filter.assignedTo = null;
  }

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    const safeRegex = new RegExp(escapeRegex(trimmedSearch), 'i');
    filter.$or = [{ title: safeRegex }, { requestCode: safeRegex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const safeSortField = ALLOWED_SORT_FIELDS.has(sortBy) ? sortBy : 'createdAt';
  const sortDirection = order === 'asc' ? 1 : -1;

  const [requests, total] = await Promise.all([
    populateRequestQuery(
      ServiceRequest.find(filter)
        .sort({ [safeSortField]: sortDirection })
        .skip(skip)
        .limit(limitNum)
    ),
    ServiceRequest.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: requests,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
    meta: {
      categories: REQUEST_CATEGORIES,
      priorities: REQUEST_PRIORITIES,
      statuses: REQUEST_STATUSES,
    },
  });
});

/**
 * POST /api/requests
 * Creates a new service request owned by the authenticated user.
 */
export const createRequest = asyncHandler(async (req, res) => {
  const { title, description, category, priority } = req.body;

  const created = await ServiceRequest.create({
    title,
    description,
    category,
    priority,
    status: 'Pending',
    createdBy: req.user._id,
    statusHistory: [
      {
        status: 'Pending',
        note: 'Request submitted',
        changedBy: req.user._id,
      },
    ],
  });

  const populated = await populateRequestQuery(ServiceRequest.findById(created._id));

  res.status(201).json({
    success: true,
    message: 'Service request submitted successfully.',
    data: populated,
  });
});

/**
 * GET /api/requests/:id
 * Retrieves a single service request if the user owns it or is an Admin.
 */
export const getRequestById = asyncHandler(async (req, res) => {
  const requestDoc = await populateRequestQuery(ServiceRequest.findById(req.params.id));
  if (!requestDoc) {
    throw new ApiError(404, 'Service request not found.');
  }

  assertRequestAccess(requestDoc, req.user);

  res.status(200).json({
    success: true,
    data: requestDoc,
  });
});

/**
 * PUT / PATCH /api/requests/:id
 * Updates request details. Standard users may only edit their own Pending requests
 * and cannot alter workflow status, assignment, or resolution notes.
 */
export const updateRequest = asyncHandler(async (req, res) => {
  const requestDoc = await ServiceRequest.findById(req.params.id);
  if (!requestDoc) {
    throw new ApiError(404, 'Service request not found.');
  }

  assertRequestAccess(requestDoc, req.user);

  const isAdmin = req.user.role === 'admin';
  const { title, description, category, priority, status, assignedTo, resolutionNotes } =
    req.body;

  if (!isAdmin) {
    if (
      status !== undefined ||
      assignedTo !== undefined ||
      resolutionNotes !== undefined
    ) {
      throw new ApiError(
        403,
        'Only administrators can modify request status, assignment, or resolution notes.'
      );
    }

    if (requestDoc.status !== 'Pending') {
      throw new ApiError(
        400,
        'Only Pending requests can be edited by the requester.'
      );
    }
  }

  if (title !== undefined) requestDoc.title = title;
  if (description !== undefined) requestDoc.description = description;
  if (category !== undefined) requestDoc.category = category;
  if (priority !== undefined) requestDoc.priority = priority;

  if (isAdmin) {
    if (resolutionNotes !== undefined && status === undefined) {
      requestDoc.resolutionNotes = resolutionNotes;
    }

    if (assignedTo !== undefined && assignedTo !== null && assignedTo !== '') {
      await applyAssignment(requestDoc, assignedTo, req.user);
    } else if (assignedTo === null || assignedTo === '') {
      requestDoc.assignedTo = null;
      requestDoc.assignedBy = null;
      requestDoc.assignedAt = null;
    }

    if (status !== undefined && status !== requestDoc.status) {
      await applyStatusTransition(requestDoc, status, req.user, { resolutionNotes });
    }
  }

  await requestDoc.save();
  const populated = await populateRequestQuery(ServiceRequest.findById(requestDoc._id));

  res.status(200).json({
    success: true,
    message: 'Service request updated successfully.',
    data: populated,
  });
});

/**
 * PATCH /api/requests/:id/assign
 * Admin-only: assigns a request to an active staff member.
 */
export const assignRequest = asyncHandler(async (req, res) => {
  const requestDoc = await ServiceRequest.findById(req.params.id);
  if (!requestDoc) {
    throw new ApiError(404, 'Service request not found.');
  }

  await applyAssignment(requestDoc, req.body.staffId, req.user, req.body.note);
  await requestDoc.save();

  const populated = await populateRequestQuery(ServiceRequest.findById(requestDoc._id));

  res.status(200).json({
    success: true,
    message: 'Staff member assigned successfully.',
    data: populated,
  });
});

/**
 * PATCH /api/requests/:id/status
 * Admin-only: transitions a request through the status workflow.
 */
export const updateRequestStatus = asyncHandler(async (req, res) => {
  const requestDoc = await ServiceRequest.findById(req.params.id);
  if (!requestDoc) {
    throw new ApiError(404, 'Service request not found.');
  }

  await applyStatusTransition(requestDoc, req.body.status, req.user, {
    staffId: req.body.staffId,
    note: req.body.note,
    resolutionNotes: req.body.resolutionNotes,
  });
  await requestDoc.save();

  const populated = await populateRequestQuery(ServiceRequest.findById(requestDoc._id));

  res.status(200).json({
    success: true,
    message: `Request status updated to ${populated.status}.`,
    data: populated,
  });
});

/**
 * DELETE /api/requests/:id
 * Deletes a request. Admins can delete any request; users can delete only their own Pending requests.
 */
export const deleteRequest = asyncHandler(async (req, res) => {
  const requestDoc = await ServiceRequest.findById(req.params.id);
  if (!requestDoc) {
    throw new ApiError(404, 'Service request not found.');
  }

  assertRequestAccess(requestDoc, req.user);

  if (req.user.role !== 'admin' && requestDoc.status !== 'Pending') {
    throw new ApiError(
      403,
      'You can only delete requests that are still in Pending status.'
    );
  }

  await requestDoc.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Service request deleted successfully.',
  });
});
