import { RotateCcw, Search } from 'lucide-react';
import {
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
  REQUEST_STATUSES,
} from '../../constants/requestOptions';

export function RequestFilters({ filters, onChange, onReset }) {
  const hasActiveFilters = Boolean(
    filters.search || filters.status || filters.category || filters.priority
  );

  return (
    <div className="card p-3.5 sm:p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative sm:col-span-2 lg:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            placeholder="Search by title or request code..."
            className="input-field pl-9"
            aria-label="Search requests by title"
          />
        </div>

        <div className="lg:col-span-2">
          <select
            value={filters.status}
            onChange={(e) => onChange('status', e.target.value)}
            className="input-field"
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            {REQUEST_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            value={filters.category}
            onChange={(e) => onChange('category', e.target.value)}
            className="input-field"
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {REQUEST_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
          <select
            value={filters.priority}
            onChange={(e) => onChange('priority', e.target.value)}
            className="input-field flex-1"
            aria-label="Filter by priority"
          >
            <option value="">All Priorities</option>
            {REQUEST_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              title="Reset filters"
              className="btn-secondary shrink-0 px-3"
              aria-label="Reset filters"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
