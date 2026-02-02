import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { ToastProvider } from './utils/toast'; 
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import TicketList from './pages/TicketList';
import AddTicket from './pages/AddTicket';
import EditTicket from './pages/EditTicket';

function Navbar() {
  const navigate = useNavigate();
  
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm border-bottom border-secondary">
      <div className="container-fluid">
        <div 
          className="navbar-brand fw-bold fs-5 cursor-pointer d-flex align-items-center gap-2"
          onClick={() => navigate('/')}
          style={{ cursor: 'pointer' }}
        >
          <span className="fs-4">🎫</span>
          <span>Ticket Tracker</span>
        </div>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <button 
                className="nav-link btn btn-link"
                onClick={() => navigate('/')}
                style={{ cursor: 'pointer', textDecoration: 'none' }}
              >
                All Tickets
              </button>
            </li>
            <li className="nav-item">
              <button 
                className="nav-link btn btn-success btn-sm text-white ms-2"
                onClick={() => navigate('/add')}
                style={{ cursor: 'pointer' }}
              >
                + New Ticket
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

function App() {
  return (
    <ToastProvider>
      <Router>
        <Navbar />
        
        <Routes>
          <Route path="/" element={<TicketList />} />
          <Route path="/add" element={<AddTicket />} />
          <Route path="/edit/:id" element={<EditTicket />} />
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;