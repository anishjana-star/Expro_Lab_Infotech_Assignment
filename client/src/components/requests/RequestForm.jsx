import { useState } from 'react';
import {
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
} from '../../constants/requestOptions';

export function RequestForm({
  initialValues = {
    title: '',
    description: '',
    category: 'IT Support',
    priority: 'Medium',
  },
  submitLabel = 'Submit Request',
  submitting = false,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    description: initialValues.description || '',
    category: initialValues.category || 'IT Support',
    priority: initialValues.priority || 'Medium',
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    const title = form.title.trim();
    const description = form.description.trim();

    if (title.length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    } else if (title.length > 140) {
      nextErrors.title = 'Title cannot exceed 140 characters.';
    }

    if (description.length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    } else if (description.length > 2000) {
      nextErrors.description = 'Description cannot exceed 2000 characters.';
    }

    if (!form.category) {
      nextErrors.category = 'Category is required.';
    }

    if (!form.priority) {
      nextErrors.priority = 'Priority is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      priority: form.priority,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label htmlFor="req-title" className="mb-1.5 block text-sm font-medium text-slate-700">
          Request Title <span className="text-rose-500">*</span>
        </label>
        <input
          id="req-title"
          type="text"
          value={form.title}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., VPN authentication timeout on workstation"
          className="input-field"
          maxLength={140}
        />
        <div className="mt-1 flex justify-between text-xs">
          <span className="text-rose-600">{errors.title || ''}</span>
          <span className="text-slate-400">{form.title.length}/140</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="req-category"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Category <span className="text-rose-500">*</span>
          </label>
          <select
            id="req-category"
            value={form.category}
            onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
            className="input-field"
          >
            {REQUEST_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-xs text-rose-600">{errors.category}</p>}
        </div>

        <div>
          <label
            htmlFor="req-priority"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Priority <span className="text-rose-500">*</span>
          </label>
          <select
            id="req-priority"
            value={form.priority}
            onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
            className="input-field"
          >
            {REQUEST_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
          {errors.priority && <p className="mt-1 text-xs text-rose-600">{errors.priority}</p>}
        </div>
      </div>

      <div>
        <label
          htmlFor="req-description"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Description <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="req-description"
          rows={5}
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="Describe the issue, location/device affected, and any steps already tried..."
          className="input-field"
          maxLength={2000}
        />
        <div className="mt-1 flex justify-between text-xs">
          <span className="text-rose-600">{errors.description || ''}</span>
          <span className="text-slate-400">{form.description.length}/2000</span>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end sm:gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="btn-secondary w-full sm:w-auto"
          >
            Cancel
          </button>
        )}
        <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
