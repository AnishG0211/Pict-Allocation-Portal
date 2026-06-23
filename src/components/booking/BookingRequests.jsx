import React, { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { ClipboardList, Check, X, Clock, Trash2 } from 'lucide-react';
import { fetchEvents, updateEvent, deleteEvent } from '../../services/api';
import moment from 'moment';

const BookingRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const allEvents = await fetchEvents();
      // Filter for pending events if needed, but the UI shows all and marks them as processed
      // Let's just fetch all events and sort by start time descending
      allEvents.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
      setRequests(allEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [user]);

  const handleApproval = async (requestId, approved) => {
    try {
      if (approved) {
        await updateEvent(requestId, { status: 'APPROVED' });
      } else {
        // If rejected, permanently delete from the database as requested
        if (window.confirm("Are you sure you want to permanently delete this request from the database?")) {
          await deleteEvent(requestId);
        } else {
          return; // user cancelled
        }
      }
      // Refresh the list from the database
      loadRequests();
    } catch (error) {
      console.error('Error updating request:', error);
      alert('Failed to process request. Please check connection.');
    }
  };

  const getStatusBadge = (status) => {
    if (!status) status = 'PENDING';
    const s = status.toUpperCase();
    switch(s) {
      case 'APPROVED':
        return <span className="status-badge status-approved"><Check size={14} /> Approved</span>;
      case 'REJECTED':
        return <span className="status-badge status-rejected"><X size={14} /> Rejected</span>;
      default:
        return <span className="status-badge status-pending"><Clock size={14} /> Pending</span>;
    }
  };

  return (
    <div className="container-fluid p-4">
      <div className="glass-panel p-4 overflow-hidden position-relative mt-5">
        {/* Background glow */}
        <div className="position-absolute rounded-circle blur-3xl opacity-25" style={{ background: 'var(--accent-primary)', width: '200px', height: '200px', top: '-100px', right: '-100px', filter: 'blur(50px)', zIndex: -1 }}></div>

        <div className="d-flex align-items-center mb-4 pb-3 border-bottom" style={{ borderColor: 'var(--panel-border)' }}>
          <div className="p-2 bg-primary bg-opacity-25 rounded-3 me-3">
            <ClipboardList size={28} className="text-primary" />
          </div>
          <div>
            <h3 className="mb-0 text-white fw-bold">Booking Requests Management</h3>
            <p className="text-secondary mb-0 fs-6 mt-1">Review, approve, and permanently delete requests</p>
          </div>
        </div>

        <div className="table-responsive">
          {loading ? (
            <div className="text-center py-5 text-secondary">Loading requests from database...</div>
          ) : (
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title & Reason</th>
                  <th>Club/Department</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(request => {
                  const status = (request.status || 'PENDING').toUpperCase();
                  return (
                    <tr key={request.id}>
                      <td className="fw-medium">
                        {request.startTime ? moment(request.startTime).format('MMM DD, YYYY HH:mm') : 'N/A'}
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <span className="text-white">{request.title || 'Untitled Event'}</span>
                          <small className="text-secondary" style={{ fontSize: '0.8rem' }}>{request.reason}</small>
                        </div>
                      </td>
                      <td>{request.club}</td>
                      <td>{getStatusBadge(request.status)}</td>
                      <td className="text-end">
                        <div className="d-flex justify-content-end gap-2">
                          {status === 'PENDING' && (
                            <button
                              className="btn btn-sm d-flex align-items-center gap-1 text-white shadow-sm"
                              style={{ background: 'var(--success)', border: 'none', borderRadius: '8px' }}
                              onClick={() => handleApproval(request.id, true)}
                            >
                              <Check size={16} /> Approve
                            </button>
                          )}
                          <button
                            className="btn btn-sm d-flex align-items-center gap-1 text-white shadow-sm"
                            style={{ background: 'var(--danger)', border: 'none', borderRadius: '8px' }}
                            onClick={() => handleApproval(request.id, false)}
                          >
                            <Trash2 size={16} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {!loading && requests.length === 0 && (
            <div className="text-center py-5 text-secondary">
              <ClipboardList size={48} className="mb-3 opacity-50" />
              <p>No requests found in the database.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingRequests;