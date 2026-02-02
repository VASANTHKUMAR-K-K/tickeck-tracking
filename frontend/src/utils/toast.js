import React, { createContext, useState, useContext } from 'react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    }, duration);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const value = {
    success: (message, duration) => addToast(message, 'success', duration),
    error: (message, duration) => addToast(message, 'error', duration),
    info: (message, duration) => addToast(message, 'info', duration),
    warning: (message, duration) => addToast(message, 'warning', duration),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

function ToastContainer({ toasts, removeToast }) {
  return (
    <div style={{
      position: 'fixed',
      top: '80px',
      right: '20px',
      zIndex: 9999,
      maxWidth: '400px',
      pointerEvents: 'none'
    }}>
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`alert alert-dismissible fade show mb-3 shadow-lg border-0 ${
            toast.type === 'success' ? 'alert-success bg-success bg-opacity-10 text-white' :
            toast.type === 'error' ? 'alert-danger bg-danger bg-opacity-10 text-danger' :
            toast.type === 'warning' ? 'alert-warning bg-warning bg-opacity-10 text-dark' :
            'alert-info bg-info bg-opacity-10 text-info'
          }`}
          role="alert"
          style={{
            pointerEvents: 'auto',
            animation: 'slideIn 0.3s ease-out',
            color: 'white'
          }}
        >
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center gap-2 color-white">
              {toast.type === 'success' && <i className="bi bi-check-circle-fill c fs-5"></i>}
              {toast.type === 'error' && <i className="bi bi-exclamation-circle-fill fs-5"></i>}
              {toast.type === 'warning' && <i className="bi bi-exclamation-triangle-fill fs-5"></i>}
              {toast.type === 'info' && <i className="bi bi-info-circle-fill fs-5"></i>}
              <span className="fw-500">{toast.message}</span>
            </div>
            {/* <button
              type="button"
              className="btn-close"
              onClick={() => removeToast(toast.id)}
              aria-label="Close"
              style={{
                filter: toast.type === 'success' ? 'brightness(0.6)' : 
                        toast.type === 'error' ? 'brightness(0.6)' :
                        toast.type === 'warning' ? 'brightness(0.3)' : 'brightness(0.4)'
              }}
            ></button> */}
          </div>
        </div>
      ))}
    </div>
  );
}

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};