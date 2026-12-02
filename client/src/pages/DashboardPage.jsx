import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader,
  PlusCircle,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { requestsApi } from '../services/api';
import { extractErrorMessage, formatDateShort } from '../utils/formatters';
import { StatCard } from '../components/dashboard/StatCard';
import { BreakdownCard } from '../components/dashboard/BreakdownCard';
import { PriorityBadge, StatusBadge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';

export function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await requestsApi.getStats();
      setStats(response.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard metrics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard metrics..." />;
  }

  if (error) {
    return <ErrorAlert message={error} onRetry={fetchStats} />;
  }

  const total = stats?.total || 0;
  const byStatus = stats?.byStatus || {};
  const byPriority = stats?.byPriority || {};
  const byCategory = stats?.byCategory || [];
  const recentRequests = stats?.recentRequests || [];

  const priorityItems = [
    { label: 'High Priority', count: byPriority.High || 0, barColor: 'bg-rose-500' },
    { label: 'Medium Priority', count: byPriority.Medium || 0, barColor: 'bg-amber-500' },
    { label: 'Low Priority', count: byPriority.Low || 0, barColor: 'bg-slate-400' },
  ];

  const categoryItems = byCategory.slice(0, 6).map((item) => ({
    label: item.category,
    count: item.count,
    barColor: 'bg-indigo-600',
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {isAdmin ? 'Operations Dashboard' : `Welcome, ${user?.name}`}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isAdmin
              ? 'Live overview of all service requests across the organization.'
              : 'Live summary of your submitted service requests and resolution progress.'}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          {isAdmin && (
            <Link to="/admin/assign" className="btn-secondary w-full sm:w-auto">
              <UserCheck className="h-4 w-4" />
              Assignment Queue
            </Link>
          )}
          <Link to="/requests/new" className="btn-primary w-full sm:w-auto">
            <PlusCircle className="h-4 w-4" />
            New Request
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        <div className="col-span-2 sm:col-span-1">
          <StatCard
            title="Total Requests"
            value={total}
            subtitle={isAdmin ? 'All submissions' : 'Your submissions'}
            icon={ClipboardList}
            iconBg="bg-slate-100"
            iconColor="text-slate-700"
          />
        </div>
        <StatCard
          title="Pending"
          value={byStatus.Pending || 0}
          subtitle="Awaiting triage"
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
        <StatCard
          title="Assigned"
          value={byStatus.Assigned || 0}
          subtitle="Routed to staff"
          icon={UserCheck}
          iconBg="bg-sky-50"
          iconColor="text-sky-600"
        />
        <StatCard
          title="In Progress"
          value={byStatus['In Progress'] || 0}
          subtitle="Actively worked"
          icon={Loader}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
        />
        <StatCard
          title="Resolved"
          value={byStatus.Resolved || 0}
          subtitle="Completed"
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <BreakdownCard title="By Priority" items={priorityItems} total={total} />
        <BreakdownCard title="Top Categories" items={categoryItems} total={total} />

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent Requests</h2>
            <Link to="/requests" className="text-xs font-semibold text-indigo-600 hover:text-indigo-500">
              View all
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No requests submitted yet. Create your first request to get started.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {recentRequests.map((reqItem) => (
                <li key={reqItem._id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    to={`/requests/${reqItem._id}`}
                    className="group block space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium text-indigo-600">
                        {reqItem.requestCode}
                      </span>
                      <StatusBadge status={reqItem.status} />
                    </div>
                    <p className="line-clamp-1 text-sm font-medium text-slate-900 group-hover:text-indigo-600">
                      {reqItem.title}
                    </p>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{reqItem.category}</span>
                      <div className="flex items-center gap-2">
                        <PriorityBadge priority={reqItem.priority} />
                        <span>{formatDateShort(reqItem.createdAt)}</span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
