import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, UserCheck, Users } from 'lucide-react';
import { requestsApi, staffApi } from '../services/api';
import { REQUEST_STATUSES } from '../constants/requestOptions';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage, formatDateShort } from '../utils/formatters';
import { PriorityBadge, StatusBadge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

const QUEUE_TABS = [
  { id: 'unassigned', label: 'Unassigned Queue' },
  { id: 'Pending', label: 'Pending' },
  { id: 'Assigned', label: 'Assigned' },
  { id: 'In Progress', label: 'In Progress' },
  { id: 'all', label: 'All Requests' },
];

export function AdminAssignmentPage() {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('unassigned');
  const [requests, setRequests] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [selectedStaffByReq, setSelectedStaffByReq] = useState({});
  const [busyId, setBusyId] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showAddStaff, setShowAddStaff] = useState(false);
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    department: '',
    specialization: '',
  });
  const [savingStaff, setSavingStaff] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (activeTab === 'unassigned') {
        params.unassigned = 'true';
      } else if (activeTab !== 'all') {
        params.status = activeTab;
      }

      const [reqRes, staffRes] = await Promise.all([
        requestsApi.list(params),
        staffApi.list(),
      ]);

      const loadedRequests = reqRes.data || [];
      setRequests(loadedRequests);
      setStaffList(staffRes.data || []);

      const initialSelections = {};
      for (const item of loadedRequests) {
        initialSelections[item._id] = item.assignedTo?._id || '';
      }
      setSelectedStaffByReq(initialSelections);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load admin assignment workspace.'));
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeStaff = staffList.filter((member) => member.isActive);

  const handleAssign = async (requestId) => {
    const staffId = selectedStaffByReq[requestId];
    if (!staffId) {
      toast.error('Select a staff member first.');
      return;
    }

    setBusyId(requestId);
    try {
      await requestsApi.assign(requestId, { staffId });
      toast.success('Request assigned successfully.');
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to assign staff.'));
    } finally {
      setBusyId('');
    }
  };

  const handleStatusChange = async (requestId, status) => {
    setBusyId(requestId);
    try {
      await requestsApi.updateStatus(requestId, { status });
      toast.success(`Status changed to ${status}.`);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to update status.'));
    } finally {
      setBusyId('');
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!staffForm.name.trim() || !staffForm.email.trim() || !staffForm.department.trim()) {
      toast.error('Name, email, and department are required.');
      return;
    }

    setSavingStaff(true);
    try {
      await staffApi.create({
        name: staffForm.name.trim(),
        email: staffForm.email.trim(),
        department: staffForm.department.trim(),
        specialization: staffForm.specialization.trim() || 'General Support',
      });
      toast.success('Staff member added to roster.');
      setStaffForm({ name: '', email: '', department: '', specialization: '' });
      setShowAddStaff(false);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to add staff member.'));
    } finally {
      setSavingStaff(false);
    }
  };

  const handleToggleStaffActive = async (member) => {
    try {
      await staffApi.update(member._id, { isActive: !member.isActive });
      toast.success(
        `${member.name} marked as ${member.isActive ? 'inactive' : 'active'}.`
      );
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update staff availability.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Admin Assignment & Triage
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Assign incoming service requests to staff members and manage workflow progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddStaff((prev) => !prev)}
          className="btn-secondary w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          {showAddStaff ? 'Hide Staff Form' : 'Add Staff Member'}
        </button>
      </div>

      {showAddStaff && (
        <div className="card p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-slate-900">Add New Staff Member</h2>
          <form
            onSubmit={handleAddStaff}
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
          >
            <input
              type="text"
              placeholder="Full name *"
              value={staffForm.name}
              onChange={(e) => setStaffForm((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
            />
            <input
              type="email"
              placeholder="Email address *"
              value={staffForm.email}
              onChange={(e) => setStaffForm((p) => ({ ...p, email: e.target.value }))}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Department *"
              value={staffForm.department}
              onChange={(e) => setStaffForm((p) => ({ ...p, department: e.target.value }))}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Specialization"
              value={staffForm.specialization}
              onChange={(e) => setStaffForm((p) => ({ ...p, specialization: e.target.value }))}
              className="input-field"
            />
            <button type="submit" disabled={savingStaff} className="btn-primary sm:col-span-2 lg:col-span-1">
              {savingStaff ? 'Adding...' : 'Save Staff'}
            </button>
          </form>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-3 sm:flex-wrap">
        {QUEUE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading assignment queue..." />
      ) : error ? (
        <ErrorAlert message={error} onRetry={loadData} />
      ) : requests.length === 0 ? (
        <EmptyState
          title="Queue is clear"
          description="There are no service requests matching this queue view."
        />
      ) : (
        <>
          {/* Mobile & Tablet Card Queue */}
          <div className="space-y-3 lg:hidden">
            {requests.map((item) => {
              const isBusy = busyId === item._id;
              return (
                <div key={item._id} className="card space-y-3.5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-indigo-600">
                      {item.requestCode}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <PriorityBadge priority={item.priority} />
                      <StatusBadge status={item.status} />
                    </div>
                  </div>

                  <div>
                    <Link
                      to={`/requests/${item._id}`}
                      className="block break-words text-base font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.category} · {item.createdBy?.name || 'Unknown'} ·{' '}
                      {formatDateShort(item.createdAt)}
                    </p>
                  </div>

                  <div className="space-y-2.5 border-t border-slate-100 pt-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500">
                        Assign Staff
                      </label>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <select
                          value={selectedStaffByReq[item._id] || ''}
                          onChange={(e) =>
                            setSelectedStaffByReq((prev) => ({
                              ...prev,
                              [item._id]: e.target.value,
                            }))
                          }
                          disabled={isBusy}
                          className="input-field flex-1 py-2 text-sm"
                          aria-label={`Select staff for ${item.requestCode}`}
                        >
                          <option value="">-- Select staff --</option>
                          {activeStaff.map((member) => (
                            <option key={member._id} value={member._id}>
                              {member.name} ({member.department})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={isBusy || !selectedStaffByReq[item._id]}
                          onClick={() => handleAssign(item._id)}
                          className="btn-primary shrink-0 py-2 text-xs"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          Assign
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-500">
                        Workflow Status
                      </label>
                      <select
                        value={item.status}
                        disabled={isBusy}
                        onChange={(e) => handleStatusChange(item._id, e.target.value)}
                        className="input-field py-2 text-sm"
                        aria-label={`Update status for ${item.requestCode}`}
                      >
                        {REQUEST_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table Queue */}
          <div className="card hidden overflow-hidden lg:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3.5">Request</th>
                    <th className="px-4 py-3.5">Requester</th>
                    <th className="px-4 py-3.5">Priority</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Assign Staff</th>
                    <th className="px-4 py-3.5">Workflow Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {requests.map((item) => {
                    const isBusy = busyId === item._id;
                    return (
                      <tr key={item._id} className="hover:bg-slate-50/70">
                        <td className="max-w-xs px-4 py-3.5">
                          <Link
                            to={`/requests/${item._id}`}
                            className="font-semibold text-slate-900 hover:text-indigo-600"
                          >
                            <span className="mr-2 font-mono text-xs text-indigo-600">
                              {item.requestCode}
                            </span>
                            <span className="line-clamp-1">{item.title}</span>
                          </Link>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {item.category} · {formatDateShort(item.createdAt)}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                          {item.createdBy?.name || '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <PriorityBadge priority={item.priority} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex min-w-[230px] items-center gap-2">
                            <select
                              value={selectedStaffByReq[item._id] || ''}
                              onChange={(e) =>
                                setSelectedStaffByReq((prev) => ({
                                  ...prev,
                                  [item._id]: e.target.value,
                                }))
                              }
                              disabled={isBusy}
                              className="input-field py-1.5 text-xs"
                              aria-label={`Select staff for ${item.requestCode}`}
                            >
                              <option value="">-- Select staff --</option>
                              {activeStaff.map((member) => (
                                <option key={member._id} value={member._id}>
                                  {member.name} ({member.department})
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={isBusy || !selectedStaffByReq[item._id]}
                              onClick={() => handleAssign(item._id)}
                              className="btn-primary shrink-0 px-3 py-1.5 text-xs"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
                              Assign
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={item.status}
                            disabled={isBusy}
                            onChange={(e) => handleStatusChange(item._id, e.target.value)}
                            className="input-field min-w-[140px] py-1.5 text-xs"
                            aria-label={`Update status for ${item.requestCode}`}
                          >
                            {REQUEST_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <div className="card p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Users className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Staff Roster ({staffList.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {staffList.map((member) => (
            <div
              key={member._id}
              className="flex min-w-0 flex-col justify-between rounded-xl border border-slate-200 p-3.5"
            >
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-semibold text-slate-900">{member.name}</p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      member.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {member.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs font-medium text-indigo-600">
                  {member.department}
                </p>
                <p className="mt-1 truncate text-xs text-slate-500">{member.specialization}</p>
                <p className="mt-1 truncate text-xs text-slate-400">{member.email}</p>
              </div>

              <button
                type="button"
                onClick={() => handleToggleStaffActive(member)}
                className="btn-secondary mt-3 w-full py-1.5 text-xs"
              >
                {member.isActive ? 'Mark Inactive' : 'Mark Active'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
