import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import './AdminApp.css';

function AdminApp() {
  const [admin, setAdmin] = useState(() => {
    const savedAdmin = localStorage.getItem('admin');
    return savedAdmin ? JSON.parse(savedAdmin) : null;
  });

  const login = (adminData) => {
    setAdmin(adminData);
    localStorage.setItem('admin', JSON.stringify(adminData));
  };

  const logout = () => {
    setAdmin(null);
    localStorage.removeItem('admin');
  };

  return (
    <div className="admin-app">
      <Routes>
        <Route
          path="/login"
          element={admin ? <Navigate to="/" /> : <AdminLogin onLogin={login} />}
        />
        <Route
          path="/"
          element={admin ? <AdminDashboard admin={admin} onLogout={logout} /> : <Navigate to="/login" />}
        />
        <Route path="*" element={<Navigate to={admin ? "/" : "/login"} />} />
      </Routes>
      <Toaster />
    </div>
  );
}

export default AdminApp;