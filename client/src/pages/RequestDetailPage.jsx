import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  History,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { requestsApi, staffApi } from '../services/api';
import { REQUEST_STATUSES } from '../constants/requestOptions';
import { extractErrorMessage, formatDateTime } from '../utils/formatters';
import { PriorityBadge, StatusBadge } from '../components/common/Badge';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { RequestForm } from '../components/requests/RequestForm';

export function RequestDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [request, setRequest] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [assignNote, setAssignNote] = useState('');
  const [assigning, setAssigning] = useState(false);

  const [nextStatus, setNextStatus] = useState('Pending');
  const [statusNote, setStatusNote] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadRequest = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await requestsApi.getById(id);
      const data = response.data;
      setRequest(data);
      setSelectedStaffId(data.assignedTo?._id || '');
      setNextStatus(data.status);
      setResolutionNotes(data.resolutionNotes || '');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load request details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  useEffect(() => {
    if (!isAdmin) return;
    staffApi
      .list({ activeOnly: true })
      .then((res) => setStaffList(res.data || []))
      .catch(() => {});
  }, [isAdmin]);

  const handleEditSubmit = async (payload) => {
    setSavingEdit(true);
    try {
      const res = await requestsApi.update(request._id, payload);
      setRequest(res.data);
      setEditing(false);
      toast.success('Request updated successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update request.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStaffId) {
      toast.error('Please select a staff member to assign.');
      return;
    }
    setAssigning(true);
    try {
      const res = await requestsApi.assign(request._id, {
        staffId: selectedStaffId,
        note: assignNote.trim() || undefined,
      });
      setRequest(res.data);
      setNextStatus(res.data.status);
      setAssignNote('');
      toast.success('Staff member assigned.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to assign staff.'));
    } finally {
      setAssigning(false);
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    setUpdatingStatus(true);
    try {
      const res = await requestsApi.updateStatus(request._id, {
        status: nextStatus,
        note: statusNote.trim() || undefined,
        resolutionNotes: resolutionNotes.trim(),
      });
      setRequest(res.data);
      setStatusNote('');
      toast.success(`Status updated to ${res.data.status}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update status.'));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await requestsApi.remove(request._id);
      toast.success('Service request deleted.');
      navigate('/requests', { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete request.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading request details..." />;
  }

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Link
          to="/requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Requests
        </Link>
        <ErrorAlert message={error || 'Request not found.'} onRetry={loadRequest} />
      </div>
    );
  }

  const canEdit = isAdmin || request.status === 'Pending';
  const canDelete = isAdmin || request.status === 'Pending';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/requests"
            className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Requests
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-700">
              {request.requestCode}
            </span>
            <StatusBadge status={request.status} />
            <PriorityBadge priority={request.priority} />
          </div>
          <h1 className="mt-2 break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {request.title}
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {canEdit && !editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="btn-secondary flex-1 sm:flex-none"
            >
              <Edit3 className="h-4 w-4" />
              Edit Request
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="btn-danger flex-1 sm:flex-none"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      {!isAdmin && request.status !== 'Pending' && (
        <div className="rounded-xl border border-slate-200 bg-slate-100/80 px-4 py-3 text-xs text-slate-600">
          This request is currently <strong>{request.status}</strong>. Editing and deletion are
          locked for requesters once a request leaves Pending status.
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <div className="card p-5 sm:p-6">
            {editing ? (
              <>
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Edit Request</h2>
                <RequestForm
                  initialValues={{
                    title: request.title,
                    description: request.description,
                    category: request.category,
                    priority: request.priority,
                  }}
                  submitLabel="Save Changes"
                  submitting={savingEdit}
                  onSubmit={handleEditSubmit}
                  onCancel={() => setEditing(false)}
                />
              </>
            ) : (
              <div className="space-y-5">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Description
                  </h2>
                  <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-700">
                    {request.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500">Submitted By</p>
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {request.createdBy?.name || 'Unknown'}
                      </p>
                      <p className="break-all text-xs text-slate-500">
                        {request.createdBy?.email} · {request.createdBy?.department || 'General'}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-start gap-2.5">
                    <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500">Assigned Staff</p>
                      {request.assignedTo ? (
                        <>
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {request.assignedTo.name}
                          </p>
                          <p className="break-all text-xs text-slate-500">
                            {request.assignedTo.department} · {request.assignedTo.email}
                          </p>
                        </>
                      ) : (
                        <p className="text-sm italic text-slate-400">Not yet assigned</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Calendar className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Created At</p>
                      <p className="text-sm text-slate-800">{formatDateTime(request.createdAt)}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-slate-400" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Category & Resolved</p>
                      <p className="text-sm text-slate-800">{request.category}</p>
                      {request.resolvedAt && (
                        <p className="text-xs text-emerald-700">
                          Resolved {formatDateTime(request.resolvedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {request.resolutionNotes && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                      Resolution Notes
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm text-emerald-900">
                      {request.resolutionNotes}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="card p-6">
            <div className="mb-4 flex items-center gap-2">
              <History className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">Status & Activity Timeline</h2>
            </div>

            {request.statusHistory?.length ? (
              <ol className="space-y-4 border-l-2 border-slate-200 pl-4">
                {[...request.statusHistory].reverse().map((entry, idx) => (
                  <li key={`${entry.changedAt}-${idx}`} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-indigo-600 ring-4 ring-white" />
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={entry.status} />
                      <span className="text-xs text-slate-500">
                        {formatDateTime(entry.changedAt)}
                      </span>
                    </div>
                    {entry.note && <p className="mt-1 text-sm text-slate-700">{entry.note}</p>}
                    <p className="mt-0.5 text-xs text-slate-500">
                      Updated by {entry.changedBy?.name || 'System'}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-slate-500">No activity recorded yet.</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {isAdmin ? (
            <>
              <div className="card p-5">
                <h2 className="text-sm font-semibold text-slate-900">Assign Staff Member</h2>
                <form onSubmit={handleAssignSubmit} className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="detail-staff"
                      className="mb-1 block text-xs font-medium text-slate-600"
                    >
                      Staff Member
                    </label>
                    <select
                      id="detail-staff"
                      value={selectedStaffId}
                      onChange={(e) => setSelectedStaffId(e.target.value)}
                      className="input-field"
                    >
                      <option value="">-- Select staff --</option>
                      {staffList.map((member) => (
                        <option key={member._id} value={member._id}>
                          {member.name} ({member.department})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="detail-assign-note"
                      className="mb-1 block text-xs font-medium text-slate-600"
                    >
                      Assignment Note (optional)
                    </label>
                    <input
                      id="detail-assign-note"
                      type="text"
                      value={assignNote}
                      onChange={(e) => setAssignNote(e.target.value)}
                      placeholder="e.g., Prioritized for today"
                      className="input-field"
                      maxLength={300}
                    />
                  </div>
                  <button type="submit" disabled={assigning} className="btn-primary w-full">
                    {assigning
                      ? 'Assigning...'
                      : request.assignedTo
                        ? 'Reassign Staff'
                        : 'Assign Staff'}
                  </button>
                </form>
              </div>

              <div className="card p-5">
                <h2 className="text-sm font-semibold text-slate-900">Update Workflow Status</h2>
                <form onSubmit={handleStatusSubmit} className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="detail-status"
                      className="mb-1 block text-xs font-medium text-slate-600"
                    >
                      Status
                    </label>
                    <select
                      id="detail-status"
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="input-field"
                    >
                      {REQUEST_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="detail-status-note"
                      className="mb-1 block text-xs font-medium text-slate-600"
                    >
                      Activity Note (optional)
                    </label>
                    <input
                      id="detail-status-note"
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Summary of action taken"
                      className="input-field"
                      maxLength={300}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="detail-resolution-notes"
                      className="mb-1 block text-xs font-medium text-slate-600"
                    >
                      Resolution Notes
                    </label>
                    <textarea
                      id="detail-resolution-notes"
                      rows={3}
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      placeholder="Document root cause or fix details..."
                      className="input-field"
                      maxLength={1000}
                    />
                  </div>

                  <button type="submit" disabled={updatingStatus} className="btn-secondary w-full">
                    {updatingStatus ? 'Updating...' : 'Update Status'}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-slate-900">Workflow Progress</h2>
              <ol className="mt-4 space-y-3">
                {REQUEST_STATUSES.map((step, index) => {
                  const currentIndex = REQUEST_STATUSES.indexOf(request.status);
                  const completed = index <= currentIndex;
                  return (
                    <li key={step} className="flex items-center gap-3">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          completed
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span
                        className={`text-sm ${
                          completed ? 'font-semibold text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {step}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmDeleteOpen}
        title="Delete Service Request"
        description={`Are you sure you want to permanently delete "${request.title}" (${request.requestCode})?`}
        confirmLabel="Delete Request"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
