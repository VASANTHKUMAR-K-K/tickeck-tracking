import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../utils/toast';
import { ticketService } from '../services/ticketService';
import '../styles/Form.css';

export default function AddTicket() {
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'open'
  });

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (formData.title.trim().length > 100) {
      newErrors.title = 'Title cannot exceed 100 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (formData.description.trim().length > 1000) {
      newErrors.description = 'Description cannot exceed 1000 characters';
    }

    if (!formData.priority) {
      newErrors.priority = 'Priority is required';
    }

    if (!formData.status) {
      newErrors.status = 'Status is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.warning('⚠ Please fill all required fields correctly');
      return;
    }

    setLoading(true);
    try {
      await ticketService.createTicket(formData);
      toast.success('✓ Ticket created successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Failed to create ticket');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  return (
    <div className="bg-light" style={{ minHeight: '100vh', paddingTop: '2rem', paddingBottom: '3rem' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-7 col-md-9 col-12">
            <div className="card border-0 shadow-lg">
              <div className="card-header bg-gradient bg-success text-white border-0">
                <div className="d-flex align-items-center gap-3">
                  <div className="fs-2">📝</div>
                  <div>
                    <h2 className="mb-0">Create New Ticket</h2>
                    <small className="opacity-75">Fill in the details below to create a new ticket</small>
                  </div>
                </div>
              </div>

              <div className="card-body p-5">
                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <label className="form-label fw-bold mb-2">
                      <i className="bi bi-type"></i> Ticket Title
                      <span className="text-danger ms-1">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control form-control-lg ${errors.title ? 'is-invalid border-danger' : 'border-primary'}`}
                      value={formData.title}
                      onChange={(e) => {
                        setFormData({ ...formData, title: e.target.value });
                        if (errors.title) setErrors({ ...errors, title: '' });
                      }}
                      placeholder="Enter a descriptive title"
                      maxLength="100"
                    />
                    {errors.title && (
                      <div className="invalid-feedback d-block mt-2">
                        <i className="bi bi-exclamation-circle"></i> {errors.title}
                      </div>
                    )}
                    <small className="text-muted d-block mt-2">
                      <i className="bi bi-info-circle"></i> {formData.title.length}/100 characters
                    </small>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-bold mb-2">
                      <i className="bi bi-chat-dots"></i> Description
                      <span className="text-danger ms-1">*</span>
                    </label>
                    <textarea
                      className={`form-control form-control-lg ${errors.description ? 'is-invalid border-danger' : 'border-primary'}`}
                      value={formData.description}
                      onChange={(e) => {
                        setFormData({ ...formData, description: e.target.value });
                        if (errors.description) setErrors({ ...errors, description: '' });
                      }}
                      placeholder="Provide detailed information about the ticket"
                      rows="5"
                      maxLength="1000"
                    />
                    {errors.description && (
                      <div className="invalid-feedback d-block mt-2">
                        <i className="bi bi-exclamation-circle"></i> {errors.description}
                      </div>
                    )}
                    <small className="text-muted d-block mt-2">
                      <i className="bi bi-info-circle"></i> {formData.description.length}/1000 characters
                    </small>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-bold mb-2">
                      <i className="bi bi-exclamation-diamond"></i> Priority
                      <span className="text-danger ms-1">*</span>
                    </label>
                    <select
                      className={`form-select form-select-lg ${errors.priority ? 'is-invalid border-danger' : 'border-primary'}`}
                      value={formData.priority}
                      onChange={(e) => {
                        setFormData({ ...formData, priority: e.target.value });
                        if (errors.priority) setErrors({ ...errors, priority: '' });
                      }}
                    >
                      <option value="low">🟢 Low Priority</option>
                      <option value="medium">🟡 Medium Priority</option>
                      <option value="high">🔴 High Priority</option>
                    </select>
                    {errors.priority && (
                      <div className="invalid-feedback d-block mt-2">
                        <i className="bi bi-exclamation-circle"></i> {errors.priority}
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-bold mb-2">
                      <i className="bi bi-check-circle"></i> Status
                      <span className="text-danger ms-1">*</span>
                    </label>
                    <select
                      className={`form-select form-select-lg ${errors.status ? 'is-invalid border-danger' : 'border-primary'}`}
                      value={formData.status}
                      onChange={(e) => {
                        setFormData({ ...formData, status: e.target.value });
                        if (errors.status) setErrors({ ...errors, status: '' });
                      }}
                    >
                      <option value="open">🔓 Open</option>
                      <option value="inprogress">⏳ In Progress</option>
                      <option value="closed">✅ Closed</option>
                    </select>
                    {errors.status && (
                      <div className="invalid-feedback d-block mt-2">
                        <i className="bi bi-exclamation-circle"></i> {errors.status}
                      </div>
                    )}
                  </div>

                  <div className="alert alert-info border-0 bg-info bg-opacity-10 mb-4">
                    <div className="d-flex gap-2">
                      <i className="bi bi-info-circle-fill text-info mt-1"></i>
                      <div>
                        <strong>Required Fields:</strong> All fields marked with <span className="text-danger">*</span> are mandatory.
                      </div>
                    </div>
                  </div>

                  <div className="d-grid gap-2 d-md-flex">
                    <button
                      type="submit"
                      className="btn btn-success btn-lg fw-bold flex-md-grow-1"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Creating...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle"></i> Create Ticket
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-lg fw-bold"
                      onClick={handleCancel}
                      disabled={loading}
                    >
                      <i className="bi bi-x-circle"></i> Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="text-center mt-4 text-muted small">
              <i className="bi bi-shield-check"></i> Your ticket will be securely saved
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
