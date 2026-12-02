import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { requestsApi, staffApi } from '../services/api';
import { extractErrorMessage } from '../utils/formatters';
import { RequestFilters } from '../components/requests/RequestFilters';
import { RequestTable } from '../components/requests/RequestTable';
import { AssignModal } from '../components/requests/AssignModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

const INITIAL_FILTERS = {
  search: '',
  status: '',
  category: '',
  priority: '',
};

export function RequestsPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [staffList, setStaffList] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [assignTarget, setAssignTarget] = useState(null);
  const [assigning, setAssigning] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await requestsApi.list({
        search: debouncedSearch || undefined,
        status: filters.status || undefined,
        category: filters.category || undefined,
        priority: filters.priority || undefined,
        page,
        limit: 10,
      });
      setRequests(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load service requests.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters.status, filters.category, filters.priority, page]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useEffect(() => {
    if (!isAdmin) return;
    staffApi
      .list({ activeOnly: true })
      .then((res) => setStaffList(res.data || []))
      .catch(() => {});
  }, [isAdmin]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    if (field !== 'search') {
      setPage(1);
    }
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch('');
    setPage(1);
  };

  const handleAssignSubmit = async (requestId, payload) => {
    setAssigning(true);
    try {
      await requestsApi.assign(requestId, payload);
      toast.success('Request assigned successfully.');
      setAssignTarget(null);
      fetchRequests();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to assign request.'));
    } finally {
      setAssigning(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await requestsApi.remove(deleteTarget._id);
      toast.success(`Request ${deleteTarget.requestCode} deleted.`);
      setDeleteTarget(null);
      fetchRequests();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete request.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {isAdmin ? 'All Service Requests' : 'My Service Requests'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search by title or code and filter by status, category, or priority.
          </p>
        </div>

        <Link to="/requests/new" className="btn-primary w-full sm:w-auto">
          <PlusCircle className="h-4 w-4" />
          New Request
        </Link>
      </div>

      <RequestFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {loading ? (
        <LoadingSpinner label="Loading requests..." />
      ) : error ? (
        <ErrorAlert message={error} onRetry={fetchRequests} />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No matching requests found"
          description={
            filters.search || filters.status || filters.category || filters.priority
              ? 'Try adjusting or resetting your search and filter criteria.'
              : 'You have not submitted any service requests yet.'
          }
          action={
            <Link to="/requests/new" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Create Request
            </Link>
          }
        />
      ) : (
        <>
          <RequestTable
            requests={requests}
            isAdmin={isAdmin}
            onOpenAssign={(item) => setAssignTarget(item)}
            onRequestDelete={(item) => setDeleteTarget(item)}
          />

          <div className="flex flex-col items-center justify-between gap-3 text-sm text-slate-600 sm:flex-row">
            <p>
              Showing page <span className="font-semibold text-slate-900">{pagination.page}</span>{' '}
              of <span className="font-semibold text-slate-900">{pagination.totalPages}</span> (
              {pagination.total} total)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="btn-secondary px-3 py-1.5"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary px-3 py-1.5"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}

      <AssignModal
        isOpen={Boolean(assignTarget)}
        request={assignTarget}
        staffList={staffList}
        submitting={assigning}
        onAssign={handleAssignSubmit}
        onClose={() => setAssignTarget(null)}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Service Request"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}" (${deleteTarget?.requestCode})?`}
        confirmLabel="Delete Request"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
