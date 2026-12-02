import { Link } from 'react-router-dom';
import { Eye, Trash2, UserCheck } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { formatDateShort } from '../../utils/formatters';

export function RequestTable({
  requests,
  isAdmin,
  onOpenAssign,
  onRequestDelete,
}) {
  return (
    <>
      {/* Mobile & small tablet card view */}
      <div className="space-y-3 md:hidden">
        {requests.map((item) => {
          const canDelete = isAdmin || item.status === 'Pending';
          return (
            <div key={item._id} className="card space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-indigo-600">
                  {item.requestCode}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <PriorityBadge priority={item.priority} />
                  <StatusBadge status={item.status} />
                </div>
              </div>

              <Link
                to={`/requests/${item._id}`}
                className="block break-words text-base font-semibold text-slate-900 hover:text-indigo-600"
              >
                {item.title}
              </Link>

              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <div>
                  <span className="block text-slate-400">Category</span>
                  <span className="font-medium text-slate-800">{item.category}</span>
                </div>
                <div>
                  <span className="block text-slate-400">Submitted</span>
                  <span className="font-medium text-slate-800">
                    {formatDateShort(item.createdAt)}
                  </span>
                </div>
                {isAdmin && (
                  <div>
                    <span className="block text-slate-400">Requester</span>
                    <span className="font-medium text-slate-800">
                      {item.createdBy?.name || '—'}
                    </span>
                  </div>
                )}
                <div>
                  <span className="block text-slate-400">Assigned Staff</span>
                  <span className="font-medium text-slate-800">
                    {item.assignedTo?.name || 'Unassigned'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                <Link
                  to={`/requests/${item._id}`}
                  className="btn-secondary flex-1 justify-center py-1.5 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View
                </Link>
                {isAdmin && onOpenAssign && (
                  <button
                    type="button"
                    onClick={() => onOpenAssign(item)}
                    className="btn-primary flex-1 justify-center py-1.5 text-xs"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Assign
                  </button>
                )}
                {canDelete && onRequestDelete && (
                  <button
                    type="button"
                    onClick={() => onRequestDelete(item)}
                    className="btn-secondary border-rose-200 px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50"
                    aria-label={`Delete ${item.requestCode}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop table view */}
      <div className="card hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Request</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Status</th>
                {isAdmin && <th className="px-4 py-3.5">Requester</th>}
                <th className="px-4 py-3.5">Assigned Staff</th>
                <th className="px-4 py-3.5">Submitted</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {requests.map((item) => {
                const canDelete = isAdmin || item.status === 'Pending';
                return (
                  <tr key={item._id} className="transition hover:bg-slate-50/80">
                    <td className="max-w-xs px-4 py-3.5">
                      <Link
                        to={`/requests/${item._id}`}
                        className="block font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        <span className="mr-2 font-mono text-xs font-medium text-indigo-600">
                          {item.requestCode}
                        </span>
                        <span className="line-clamp-1">{item.title}</span>
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {item.category}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <PriorityBadge priority={item.priority} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>
                    {isAdmin && (
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {item.createdBy?.name || '—'}
                      </td>
                    )}
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      {item.assignedTo ? (
                        <span className="font-medium text-slate-800">{item.assignedTo.name}</span>
                      ) : (
                        <span className="text-xs italic text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">
                      {formatDateShort(item.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          to={`/requests/${item._id}`}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600"
                          title="View details"
                          aria-label={`View ${item.requestCode}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {isAdmin && onOpenAssign && (
                          <button
                            type="button"
                            onClick={() => onOpenAssign(item)}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                            title="Assign staff"
                            aria-label={`Assign ${item.requestCode}`}
                          >
                            <UserCheck className="h-4 w-4" />
                          </button>
                        )}
                        {canDelete && onRequestDelete && (
                          <button
                            type="button"
                            onClick={() => onRequestDelete(item)}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                            title="Delete request"
                            aria-label={`Delete ${item.requestCode}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
