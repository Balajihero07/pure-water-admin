
import React, { useEffect, useState } from 'react';
import {
  CheckCircle,
  XCircle,
  RefreshCw,
  Users,
  Clock,
} from 'lucide-react';

import {
  getDealerRequests,
  approveDealer,
  rejectDealer,
} from '../services/dealerService';

import './dealerRequests.css';

export default function DealerRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadRequests = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await getDealerRequests();
      setRequests(data);
    } catch (err) {
      console.error(err);
      setError('Unable to load dealer requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleApprove = async (request) => {
    const confirmed = window.confirm(
      `Approve ${request.name}'s dealer registration?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(request.id);
      setError('');
      setSuccess('');

      await approveDealer(request.id, request);

      setSuccess(`${request.name} has been approved successfully.`);
      await loadRequests();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to approve dealer.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (request) => {
    const confirmed = window.confirm(
      `Reject ${request.name}'s dealer registration?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(request.id);
      setError('');
      setSuccess('');

      await rejectDealer(request.id);

      setSuccess(`${request.name}'s registration has been rejected.`);
      await loadRequests();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to reject dealer.');
    } finally {
      setProcessingId(null);
    }
  };

  const pendingRequests = requests.filter(
    (request) => request.status === 'pending'
  );

  const approvedCount = requests.filter(
    (request) => request.status === 'approved'
  ).length;

  const rejectedCount = requests.filter(
    (request) => request.status === 'rejected'
  ).length;

  return (
    <div className="dealer-page">
      <div className="dealer-header">
        <div>
          <h2>Dealer Approvals</h2>
          <p>Review and manage dealer registration requests.</p>
        </div>

        <button
          className="dealer-refresh-btn"
          onClick={loadRequests}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="dealer-stats">
        <div className="dealer-stat-card">
          <Users size={22} />
          <div>
            <h3>{requests.length}</h3>
            <p>Total Requests</p>
          </div>
        </div>

        <div className="dealer-stat-card pending">
          <Clock size={22} />
          <div>
            <h3>{pendingRequests.length}</h3>
            <p>Pending</p>
          </div>
        </div>

        <div className="dealer-stat-card approved">
          <CheckCircle size={22} />
          <div>
            <h3>{approvedCount}</h3>
            <p>Approved</p>
          </div>
        </div>

        <div className="dealer-stat-card rejected">
          <XCircle size={22} />
          <div>
            <h3>{rejectedCount}</h3>
            <p>Rejected</p>
          </div>
        </div>
      </div>

      {error && <div className="dealer-message error">{error}</div>}
      {success && <div className="dealer-message success">{success}</div>}

      <div className="dealer-table-container">
        <div className="dealer-table-heading">
          <h3>Registration Requests</h3>
          <span>{pendingRequests.length} pending</span>
        </div>

        {loading ? (
          <div className="dealer-empty">Loading dealer requests...</div>
        ) : requests.length === 0 ? (
          <div className="dealer-empty">
            No dealer registration requests found.
          </div>
        ) : (
          <div className="dealer-table-scroll">
            <table className="dealer-table">
              <thead>
                <tr>
                  <th>Dealer Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Registered</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td className="dealer-name">{request.name || 'N/A'}</td>
                    <td>{request.email || 'N/A'}</td>
                    <td>{request.phone || 'N/A'}</td>
                    <td>
                      {request.createdAt?.toDate
                        ? request.createdAt.toDate().toLocaleDateString()
                        : 'N/A'}
                    </td>
                    <td>
                      <span
                        className={`dealer-status ${request.status}`}
                      >
                        {request.status || 'Unknown'}
                      </span>
                    </td>
                    <td>
                      {request.status === 'pending' ? (
                        <div className="dealer-actions">
                          <button
                            className="approve-btn"
                            onClick={() => handleApprove(request)}
                            disabled={processingId === request.id}
                          >
                            <CheckCircle size={15} />
                            {processingId === request.id
                              ? 'Please wait'
                              : 'Approve'}
                          </button>

                          <button
                            className="reject-btn"
                            onClick={() => handleReject(request)}
                            disabled={processingId === request.id}
                          >
                            <XCircle size={15} />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="dealer-no-action">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
