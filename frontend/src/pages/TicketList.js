import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../utils/toast';
import { ticketService } from '../services/ticketService';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import '../styles/TicketList.css';

export default function TicketList() {
  const navigate = useNavigate();
  const toast = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteModal, setDeleteModal] = useState({ show: false, ticketId: null, ticketTitle: '' });
  const [deleting, setDeleting] = useState(false);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const filters = {
        page: currentPage,
        limit: pageSize
      };
      if (filterStatus) filters.status = filterStatus;
      if (filterPriority) filters.priority = filterPriority;

      const response = await ticketService.getAllTickets(filters);
      setTickets(response.data || []);
      setTotalPages(response.pagination?.totalPages || 1);
      setTotalCount(response.pagination?.totalCount || 0);
      
      if (response.data.length === 0 && currentPage === 1) {
        toast.info('No tickets found. Create one to get started!');
      }
    } catch (err) {
      const errorMsg = err.message || 'Failed to fetch tickets';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, filterStatus, filterPriority, toast]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await ticketService.updateTicket(id, { status: newStatus });
      toast.success('✓ Status updated successfully!');
      fetchTickets();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  const openDeleteModal = (ticketId, ticketTitle) => {
    setDeleteModal({ show: true, ticketId, ticketTitle });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ show: false, ticketId: null, ticketTitle: '' });
  };

  const handleDeleteConfirm = async () => {
    const { ticketId } = deleteModal;
    setDeleting(true);
    try {
      await ticketService.deleteTicket(ticketId);
      toast.success('✓ Ticket deleted successfully!');
      closeDeleteModal();
      fetchTickets();
    } catch (err) {
      toast.error(err.message || 'Failed to delete ticket');
    } finally {
      setDeleting(false);
    }
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'badge bg-danger';
      case 'medium':
        return 'badge bg-warning text-dark';
      case 'low':
        return 'badge bg-info';
      default:
        return 'badge bg-secondary';
    }
  };

  const truncateDescription = (desc, length = 20) => {
    if (!desc) return 'N/A';
    if (desc.length > length) {
      return desc.substring(0, length) + '...';
    }
    return desc;
  };

  return (
    <div className="bg-light" style={{ minHeight: '100vh', paddingTop: '2rem', paddingBottom: '3rem' }}>
      <div className="container-lg">
        <div className="mb-5">
          <div className="row align-items-center mb-4">
            <div className="col-md-6">
              <h1 className="display-5 fw-bold mb-2">🎫 All Tickets</h1>
              <p className="text-muted fs-5 mb-0">Manage and track all your tickets in one place</p>
            </div>
            <div className="col-md-6 text-md-end mt-3 mt-md-0">
              <button
                className="btn btn-success btn-lg"
                onClick={() => navigate('/add')}
              >
                <i className="bi bi-plus-circle"></i> Create New Ticket
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger alert-dismissible fade show mb-4 border-0 shadow-sm" role="alert">
            <div className="d-flex align-items-center">
              <i className="bi bi-exclamation-circle-fill me-2"></i>
              <div>
                <strong>Error!</strong> {error}
              </div>
            </div>
            <button type="button" className="btn-close" onClick={() => setError('')}></button>
          </div>
        )}

        <div className="card mb-4 border-0 shadow-sm">
          <div className="card-header bg-gradient bg-primary bg-opacity-10 border-bottom-0">
            <h5 className="card-title mb-0 text-dark">
              <i className="bi bi-funnel"></i> Filters
            </h5>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-lg-3 col-md-6">
                <label className="form-label fw-bold small">Filter by Status</label>
                <select
                  className="form-select form-select-md"
                  value={filterStatus}
                  onChange={(e) => {
                    setFilterStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="">📋 All Status</option>
                  <option value="open">🔓 Open</option>
                  <option value="inprogress">⏳ In Progress</option>
                  <option value="closed">✅ Closed</option>
                </select>
              </div>

              <div className="col-lg-3 col-md-6">
                <label className="form-label fw-bold small">Filter by Priority</label>
                <select
                  className="form-select form-select-md"
                  value={filterPriority}
                  onChange={(e) => {
                    setFilterPriority(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="">⚡ All Priority</option>
                  <option value="low">🟢 Low</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="high">🔴 High</option>
                </select>
              </div>

              <div className="col-lg-3 col-md-6">
                <label className="form-label fw-bold small">Items per Page</label>
                <select
                  className="form-select form-select-md"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(parseInt(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value="5">5 per page</option>
                  <option value="10">10 per page</option>
                  <option value="15">15 per page</option>
                  <option value="20">20 per page</option>
                </select>
              </div>

              <div className="col-lg-3 col-md-6">
                <label className="form-label fw-bold small">Total Count</label>
                <div className="card bg-primary bg-opacity-10 border-0">
                  <div className="card-body d-flex align-items-center justify-content-center">
                    <span className="fw-bold fs-5 text-primary">{totalCount}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-gradient bg-dark">
            <h5 className="card-title mb-0 text-white">
              <i className="bi bi-table"></i> Tickets List
            </h5>
          </div>
          <div className="card-body p-0">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary mb-3" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-muted">Loading tickets...</p>
              </div>
            ) : tickets.length === 0 ? (
              <div className="alert alert-info m-4 border-0" role="alert">
                <div className="d-flex align-items-center">
                  <i className="bi bi-info-circle-fill me-2 fs-5"></i>
                  <div>
                    <strong>No tickets found!</strong> Click 
                    <span 
                      onClick={() => navigate('/add')} 
                      className="text-primary fw-bold ms-1" 
                      style={{ cursor: 'pointer' }}
                    >
                      "Create New Ticket"
                    </span> to get started.
                  </div>
                </div>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light border-bottom-2">
                    <tr>
                      <th style={{ width: '20%' }} className="fw-bold">Title</th>
                      <th style={{ width: '25%' }} className="fw-bold">Description</th>
                      <th style={{ width: '12%' }} className="fw-bold">Priority</th>
                      <th style={{ width: '15%' }} className="fw-bold">Status</th>
                      <th style={{ width: '13%' }} className="fw-bold">Created</th>
                      <th style={{ width: '15%' }} className="fw-bold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.map((ticket) => (
                      <tr key={ticket._id} className="align-middle">
                        <td className="fw-bold text-dark">{ticket.title}</td>
                        <td>
                          <span 
                            className="text-muted cursor-pointer"
                            title={ticket.description}
                            onClick={() => {
                              if (ticket.description) {
                                toast.info(ticket.description, { autoClose: 5000 });
                              }
                            }}
                            style={{ cursor: 'pointer', textDecoration: 'underline dashed' }}
                          >
                            {truncateDescription(ticket.description)}
                          </span>
                        </td>
                        <td>
                          <span className={getPriorityBadgeClass(ticket.priority)}>
                            {ticket.priority.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <select
                            className="form-select form-select-sm border-primary"
                            value={ticket.status || ''}
                            onChange={(e) => handleStatusChange(ticket._id, e.target.value)}
                            style={{ maxWidth: '150px' }}
                          >
                            <option value="open">Open</option>
                            <option value="inprogress">In Progress</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                        <td className="text-muted">
                          {new Date(ticket.createdAt).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </td>
                        <td className="text-center">
                          <div className="d-flex gap-2 justify-content-center">
                            <button
                              className="btn btn-sm btn-outline-warning"
                              onClick={() => navigate(`/edit/${ticket._id}`)}
                              title="Edit ticket"
                            >
                              <i className="bi bi-pencil"></i> Edit
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => openDeleteModal(ticket._id, ticket.title)}
                              title="Delete ticket"
                            >
                              <i className="bi bi-trash"></i> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {totalPages > 1 && (
          <div className="d-flex justify-content-center gap-2 mt-5 flex-wrap">
            <button
              className="btn btn-outline-primary"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <i className="bi bi-chevron-left"></i> Previous
            </button>
            
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                className={`btn ${currentPage === page ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}

            <button
              className="btn btn-outline-primary"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        )}

        <div className="text-center mt-4 text-muted small">
          <i className="bi bi-info-circle"></i> Page {currentPage} of {totalPages} • Showing {tickets.length} tickets
        </div>
      </div>

      <DeleteConfirmModal
        show={deleteModal.show}
        title="Delete Ticket"
        message={`Are you sure you want to delete ticket "${deleteModal.ticketTitle}"? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={closeDeleteModal}
        isLoading={deleting}
      />
    </div>
  );
}
