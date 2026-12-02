export const REQUEST_CATEGORIES = [
  'IT Support',
  'Hardware',
  'Software',
  'Facilities',
  'Network',
  'Access & Security',
  'Maintenance',
  'Other',
];

export const REQUEST_PRIORITIES = ['Low', 'Medium', 'High'];

export const REQUEST_STATUSES = ['Pending', 'Assigned', 'In Progress', 'Resolved'];

export const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  Assigned: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20',
  'In Progress': 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
};

export const PRIORITY_STYLES = {
  Low: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
  Medium: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  High: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
};
