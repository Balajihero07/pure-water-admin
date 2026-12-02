
import React, { useEffect, useState } from 'react';

import {
  Search,
  RefreshCw,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
} from 'lucide-react';

import {
  getAllSupportTickets,
  updateTicketStatus,
  updateTicketPriority,
} from '../services/serviceDeskService';

import './ServiceDesk.css';

export default function ServiceDesk() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await getAllSupportTickets();
      setTickets(data);
    } catch (error) {
      console.error('Load Support Tickets Error:', error);
      alert('Unable to load support tickets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleStatusChange = async (ticketId, status) => {
    try {
      setUpdating(true);
      await updateTicketStatus(ticketId, status);

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket.id === ticketId ? { ...ticket, status } : ticket
        )
      );

      setSelectedTicket((previous) =>
        previous?.id === ticketId ? { ...previous, status } : previous
      );
    } catch (error) {
      console.error(error);
      alert('Unable to update ticket status.');
    } finally {
      setUpdating(false);
    }
  };

  const handlePriorityChange = async (ticketId, priority) => {
    try {
      setUpdating(true);
      await updateTicketPriority(ticketId, priority);

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket.id === ticketId ? { ...ticket, priority } : ticket
        )
      );

      setSelectedTicket((previous) =>
        previous?.id === ticketId ? { ...previous, priority } : previous
      );
    } catch (error) {
      console.error(error);
      alert('Unable to update ticket priority.');
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';

    const parsedDate = date?.toDate
      ? date.toDate()
      : new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return 'N/A';

    return parsedDate.toLocaleString();
  };

  const filteredTickets = tickets.filter((ticket) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch = [
      ticket.id,
      ticket.customerName,
      ticket.email,
      ticket.phone,
      ticket.subject,
      ticket.message,
    ].some((value) =>
      String(value || '').toLowerCase().includes(search)
    );

    const matchesStatus =
      statusFilter === 'All' || ticket.status === statusFilter;

    const matchesPriority =
      priorityFilter === 'All' || ticket.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const openCount = tickets.filter(
    (ticket) => ticket.status === 'Open'
  ).length;

  const progressCount = tickets.filter(
    (ticket) => ticket.status === 'In Progress'
  ).length;

  const resolvedCount = tickets.filter(
    (ticket) => ticket.status === 'Resolved'
  ).length;

  const criticalCount = tickets.filter(
    (ticket) => ticket.priority === 'Critical'
  ).length;

  return (
    <div className="service-desk-page">
      <div className="service-desk-header">
        <div>
          <h1>Service Desk</h1>
          <p>Manage customer complaints and support requests.</p>
        </div>

        <button
          className="service-refresh-btn"
          onClick={loadTickets}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="service-stats-grid">
        <div className="service-stat-card">
          <div className="service-stat-icon blue">
            <MessageSquare size={21} />
          </div>
          <div>
            <p>Total Tickets</p>
            <h2>{tickets.length}</h2>
          </div>
        </div>

        <div className="service-stat-card">
          <div className="service-stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <p>Open Tickets</p>
            <h2>{openCount}</h2>
          </div>
        </div>

        <div className="service-stat-card">
          <div className="service-stat-icon purple">
            <AlertCircle size={21} />
          </div>
          <div>
            <p>In Progress</p>
            <h2>{progressCount}</h2>
          </div>
        </div>

        <div className="service-stat-card">
          <div className="service-stat-icon green">
            <CheckCircle size={21} />
          </div>
          <div>
            <p>Resolved</p>
            <h2>{resolvedCount}</h2>
          </div>
        </div>

        <div className="service-stat-card">
          <div className="service-stat-icon red">
            <AlertCircle size={21} />
          </div>
          <div>
            <p>Critical Priority</p>
            <h2>{criticalCount}</h2>
          </div>
        </div>
      </div>

      <div className="service-filters">
        <div className="service-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search tickets, customers, email..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
        >
          <option value="All">All Priority</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      <div className="service-table-container">
        <div className="service-table-heading">
          <h2>Customer Support Tickets</h2>
          <span>{filteredTickets.length} tickets</span>
        </div>

        {loading ? (
          <div className="service-empty">
            Loading support tickets...
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="service-empty">
            <MessageSquare size={35} />
            <h3>No support tickets found</h3>
            <p>Customer complaints and support requests will appear here.</p>
          </div>
        ) : (
          <div className="service-table-scroll">
            <table className="service-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td className="ticket-id">
                      #{ticket.id.slice(0, 7)}
                    </td>

                    <td>
                      <strong>{ticket.customerName || 'Unknown'}</strong>
                      <small>{ticket.email || ticket.phone || 'N/A'}</small>
                    </td>

                    <td>{ticket.subject || 'General Support'}</td>

                    <td>
                      <span
                        className={`ticket-priority ${(ticket.priority || 'Medium').toLowerCase()}`}
                      >
                        {ticket.priority || 'Medium'}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`ticket-status ${(ticket.status || 'Open').toLowerCase().replace(' ', '-')}`}
                      >
                        {ticket.status || 'Open'}
                      </span>
                    </td>

                    <td>{formatDate(ticket.createdAt)}</td>

                    <td>
                      <button
                        className="ticket-view-btn"
                        onClick={() => setSelectedTicket(ticket)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedTicket && (
        <div
          className="ticket-modal-overlay"
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className="ticket-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="ticket-modal-header">
              <div>
                <h2>Ticket Details</h2>
                <p>Ticket ID: {selectedTicket.id}</p>
              </div>

              <button
                className="ticket-close-btn"
                onClick={() => setSelectedTicket(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="ticket-details">
              <div>
                <label>Customer Name</label>
                <p>{selectedTicket.customerName || 'N/A'}</p>
              </div>

              <div>
                <label>Email</label>
                <p>{selectedTicket.email || 'N/A'}</p>
              </div>

              <div>
                <label>Phone</label>
                <p>{selectedTicket.phone || 'N/A'}</p>
              </div>

              <div>
                <label>Subject</label>
                <p>{selectedTicket.subject || 'General Support'}</p>
              </div>

              <div className="ticket-message">
                <label>Customer Message</label>
                <p>{selectedTicket.message || 'No message provided.'}</p>
              </div>

              <div>
                <label>Created At</label>
                <p>{formatDate(selectedTicket.createdAt)}</p>
              </div>

              <div>
                <label>Priority</label>
                <select
                  value={selectedTicket.priority || 'Medium'}
                  disabled={updating}
                  onChange={(event) =>
                    handlePriorityChange(
                      selectedTicket.id,
                      event.target.value
                    )
                  }
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div>
                <label>Ticket Status</label>
                <select
                  value={selectedTicket.status || 'Open'}
                  disabled={updating}
                  onChange={(event) =>
                    handleStatusChange(
                      selectedTicket.id,
                      event.target.value
                    )
                  }
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            <div className="ticket-modal-footer">
              <button
                onClick={() => setSelectedTicket(null)}
                className="ticket-done-btn"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
