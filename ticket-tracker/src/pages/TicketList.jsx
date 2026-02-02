import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ticketService } from '../services/ticketService.jsx'
import 'bootstrap/dist/css/bootstrap.min.css'

export default function TicketList() {
  const navigate = useNavigate()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterPriority, setFilterPriority] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)

  const fetchTickets = async () => {
    setLoading(true)
    setError('')
    try {
      const filters = { page: currentPage, limit: pageSize }
      if (filterStatus) filters.status = filterStatus
      if (filterPriority) filters.priority = filterPriority

      const response = await ticketService.getAllTickets(filters)
      
      // Safety: check if response and response.data exist
      const data = response?.data || []
      if (data.length === 0 && currentPage > 1) {
        setCurrentPage(1)
        return
      }
      setTickets(data)
      setTotalPages(response?.pagination?.totalPages || 1)
      setTotalCount(response?.pagination?.totalCount || 0)
    } catch (err) {
      setError(err.message || 'Failed to fetch tickets')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [currentPage, pageSize, filterStatus, filterPriority])

  const handleStatusChange = async (id, newStatus) => {
    try {
      await ticketService.updateTicket(id, { status: newStatus })
      toast.success('Status updated successfully!')
      fetchTickets() 
    } catch (err) {
      toast.error(err.message || 'Failed to update status')
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      try {
        await ticketService.deleteTicket(id)
        toast.success('Ticket deleted successfully!')
        fetchTickets() // Refreshes the list after delete
      } catch (err) {
        toast.error(err.message || 'Failed to delete ticket')
      }
    }
  }

  // FIXED: Added null check for 'priority'
  const getPriorityBadgeClass = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'badge bg-danger'
      case 'medium': return 'badge bg-warning text-dark'
      case 'low': return 'badge bg-info'
      default: return 'badge bg-secondary'
    }
  }

  // FIXED: Added null check for 'status'
  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'open': return 'badge bg-primary'
      case 'inprogress': return 'badge bg-warning text-dark'
      case 'closed': return 'badge bg-success'
      default: return 'badge bg-secondary'
    }
  }

  // FIXED: This was the main crash point. Added safety for null/undefined 'desc'
  const truncateDescription = (desc, length = 10) => {
    if (!desc || typeof desc !== 'string') return 'No description'
    if (desc.length > length) {
      return desc.substring(0, length) + '...'
    }
    return desc
  }

  const showFullDescription = (desc) => {
    toast.info(desc || 'No description available', { autoClose: 5000 })
  }

  return (
    <div className="container-fluid py-4" style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="display-5 fw-bold mb-0">🎫 Ticket Tracker</h1>
              <p className="text-muted">Manage your tickets efficiently</p>
            </div>
            <button className="btn btn-success btn-lg" onClick={() => navigate('/add')}>
              + New Ticket
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <strong>Error!</strong> {error}
          <button type="button" className="btn-close" onClick={() => setError('')}></button>
        </div>
      )}

      {/* Filters Section */}
      <div className="row mb-4">
        <div className="col-md-3">
          <label className="form-label fw-bold">Status</label>
          <select className="form-select" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}>
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="inprogress">In Progress</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div className="col-md-3">
          <label className="form-label fw-bold">Priority</label>
          <select className="form-select" value={filterPriority} onChange={(e) => { setFilterPriority(e.target.value); setCurrentPage(1); }}>
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="col-md-3">
          <label className="form-label fw-bold">Items</label>
          <select className="form-select" value={pageSize} onChange={(e) => { setPageSize(parseInt(e.target.value)); setCurrentPage(1); }}>
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
          </select>
        </div>
        <div className="col-md-3 text-center">
          <label className="form-label fw-bold">Total</label>
          <div className="p-2 bg-white border rounded fw-bold">{totalCount}</div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-primary" /></div>
          ) : tickets.length === 0 ? (
            <div className="alert alert-info m-3">No tickets found.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket) => (
                    <tr key={ticket?._id || Math.random()}>
                      <td><strong>{ticket?.title || 'Untitled'}</strong></td>
                      <td>
                        <span 
                          className="text-muted" 
                          style={{ cursor: 'pointer' }} 
                          onClick={() => showFullDescription(ticket?.description)}
                        >
                          {truncateDescription(ticket?.description, 15)}
                        </span>
                      </td>
                      <td>
                        <span className={getPriorityBadgeClass(ticket?.priority)}>
                          {ticket?.priority || 'normal'}
                        </span>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={ticket?.status || 'open'}
                          onChange={(e) => handleStatusChange(ticket?._id, e.target.value)}
                        >
                          <option value="open">Open</option>
                          <option value="inprogress">In Progress</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>
                      <td className="text-muted">
                        {ticket?.createdAt ? new Date(ticket.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td>
                        <button className="btn btn-sm btn-warning me-2" onClick={() => navigate(`/edit/${ticket?._id}`)}>Edit</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(ticket?._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center gap-2 mt-4">
          <button className="btn btn-sm btn-outline-primary" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Prev</button>
          <span className="align-self-center">Page {currentPage} of {totalPages}</span>
          <button className="btn btn-sm btn-outline-primary" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
        </div>
      )}
    </div>
  )
}