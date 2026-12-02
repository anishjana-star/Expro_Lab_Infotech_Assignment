export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatDateShort(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const apiMessage =
    error?.response?.data?.message || error?.response?.data?.errors?.[0]?.message;
  if (apiMessage) {
    return apiMessage;
  }

  if (error?.response?.status >= 500 && !error?.response?.data) {
    return 'Backend API server is unreachable. Please ensure the backend is running on port 5000.';
  }

  return error?.message || fallback;
}
