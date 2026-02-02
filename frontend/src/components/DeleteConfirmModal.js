import React from 'react';

export default function DeleteConfirmModal({ 
  show, 
  title = 'Delete Confirmation',
  message = 'Are you sure you want to delete this item? This action cannot be undone.',
  onConfirm, 
  onCancel,
  isLoading = false 
}) {
  if (!show) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content border-0 shadow-lg">
            {/* Modal Header */}
            <div className="modal-header border-bottom-0 bg-danger bg-opacity-10">
              <div className="d-flex align-items-center gap-3 w-100">
                <div className="fs-5 text-danger">
                  <i className="bi bi-exclamation-triangle-fill"></i>
                </div>
                <h5 className="modal-title fw-bold text-dark">{title}</h5>
              </div>
              <button 
                type="button" 
                className="btn-close" 
                onClick={onCancel}
                disabled={isLoading}
              />
            </div>

            {/* Modal Body */}
            <div className="modal-body py-4">
              <p className="text-muted mb-0 lh-lg">{message}</p>
            </div>

            {/* Modal Footer */}
            <div className="modal-footer border-top-0 bg-light gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary fw-bold"
                onClick={onCancel}
                disabled={isLoading}
              >
                <i className="bi bi-x-circle"></i> Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger fw-bold"
                onClick={onConfirm}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Deleting...
                  </>
                ) : (
                  <>
                    <i className="bi bi-trash"></i> Delete Permanently
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
