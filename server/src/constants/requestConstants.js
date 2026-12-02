export const USER_ROLES = Object.freeze(['user', 'admin']);

export const REQUEST_CATEGORIES = Object.freeze([
  'IT Support',
  'Hardware',
  'Software',
  'Facilities',
  'Network',
  'Access & Security',
  'Maintenance',
  'Other',
]);

export const REQUEST_PRIORITIES = Object.freeze(['Low', 'Medium', 'High']);

export const REQUEST_STATUSES = Object.freeze([
  'Pending',
  'Assigned',
  'In Progress',
  'Resolved',
]);

export const VALID_STATUS_TRANSITIONS = Object.freeze({
  Pending: ['Pending', 'Assigned', 'In Progress', 'Resolved'],
  Assigned: ['Pending', 'Assigned', 'In Progress', 'Resolved'],
  'In Progress': ['Assigned', 'In Progress', 'Resolved'],
  Resolved: ['Assigned', 'In Progress', 'Resolved'],
});
