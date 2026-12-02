import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { requestsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../utils/formatters';
import { RequestForm } from '../components/requests/RequestForm';

export function CreateRequestPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      const response = await requestsApi.create(payload);
      toast.success('Service request submitted successfully.');
      navigate(`/requests/${response.data._id}`);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to submit service request.');
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          to="/requests"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Requests
        </Link>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          Submit Service Request
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Provide clear details so our support team can triage and assign your request quickly.
        </p>
      </div>

      <div className="card p-5 sm:p-8">
        {serverError && (
          <div className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {serverError}
          </div>
        )}
        <RequestForm
          submitLabel="Submit Request"
          submitting={submitting}
          onSubmit={handleSubmit}
          onCancel={() => navigate('/requests')}
        />
      </div>
    </div>
  );
}
