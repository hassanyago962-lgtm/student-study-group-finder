import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Page Imports
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CreateGroup from './pages/CreateGroup.jsx';
import GroupDetails from './pages/GroupDetails.jsx';
import Profile from './pages/Profile.jsx'; 
import Logout from './pages/Logout.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx'; // 1. Added Admin Import

function App() {
  return (
    <Router>
      <div className="App">
        {/* Main Application Routes */}
        <Routes>
          {/* Auth Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/logout" element={<Logout />} /> 

          {/* Dashboard & Profile Routes */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />

          {/* Admin Routes */}
          <Route path="/admin-dashboard" element={<AdminDashboard />} /> {/* 2. Added Admin Route */}

          {/* Group Management Routes */}
          <Route path="/create-group" element={<CreateGroup />} />
          <Route path="/group/:id" element={<GroupDetails />} />
          
        </Routes>
      </div>
    </Router>
  );
}

export default App;
