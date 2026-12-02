import { Staff } from '../models/Staff.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/staff
 * Admin-only: lists staff members available for request assignment.
 */
export const listStaff = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.activeOnly === 'true') {
    filter.isActive = true;
  }

  const staff = await Staff.find(filter).sort({ isActive: -1, name: 1 });

  res.status(200).json({
    success: true,
    count: staff.length,
    data: staff,
  });
});

/**
 * POST /api/staff
 * Admin-only: adds a new staff member to the assignment roster.
 */
export const createStaff = asyncHandler(async (req, res) => {
  const { name, email, department, specialization } = req.body;

  const existing = await Staff.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'A staff member with this email already exists.');
  }

  const staffMember = await Staff.create({
    name,
    email,
    department,
    specialization: specialization || 'General Support',
  });

  res.status(201).json({
    success: true,
    message: 'Staff member added successfully.',
    data: staffMember,
  });
});

/**
 * PATCH /api/staff/:id
 * Admin-only: updates staff details or active availability.
 */
export const updateStaff = asyncHandler(async (req, res) => {
  const staffMember = await Staff.findById(req.params.id);
  if (!staffMember) {
    throw new ApiError(404, 'Staff member not found.');
  }

  const allowedFields = ['name', 'department', 'specialization', 'isActive'];
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      staffMember[field] = req.body[field];
    }
  }

  await staffMember.save();

  res.status(200).json({
    success: true,
    message: 'Staff member updated successfully.',
    data: staffMember,
  });
});
