import { useEffect, useState } from 'react';
import { UserCheck, X } from 'lucide-react';

export function AssignModal({
  isOpen,
  request,
  staffList,
  submitting = false,
  onAssign,
  onClose,
}) {
  const [staffId, setStaffId] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && request) {
      setStaffId(request.assignedTo?._id || '');
      setNote('');
      setError('');
    }
  }, [isOpen, request]);

  if (!isOpen || !request) return null;

  const activeStaff = staffList.filter((member) => member.isActive);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!staffId) {
      setError('Please select a staff member.');
      return;
    }
    setError('');
    onAssign(request._id, { staffId, note: note.trim() });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-5 sm:p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="shrink-0 rounded-lg bg-indigo-50 p-2 text-indigo-600">
              <UserCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-slate-900">Assign Request</h3>
              <p className="truncate text-xs text-slate-500">
                {request.requestCode} · {request.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="assign-staff" className="mb-1.5 block text-sm font-medium text-slate-700">
              Select Staff Member <span className="text-rose-500">*</span>
            </label>
            <select
              id="assign-staff"
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              className="input-field"
            >
              <option value="">-- Choose staff member --</option>
              {activeStaff.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name} ({member.department})
                </option>
              ))}
            </select>
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
          </div>

          <div>
            <label htmlFor="assign-note" className="mb-1.5 block text-sm font-medium text-slate-700">
              Assignment Note <span className="text-slate-400">(optional)</span>
            </label>
            <textarea
              id="assign-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add instructions or context for the assigned staff member..."
              className="input-field"
              maxLength={300}
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn-secondary w-full sm:w-auto"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
              {submitting ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
