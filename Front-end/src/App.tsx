import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';
import TontineGroup from './components/TontineGroup';
import CreateGroup from './components/CreateGroup';
import Profile from './components/Profile';
import Layout from './components/Layout';
import GroupDetail from './components/GroupDetails';


// Types
interface InviteMemberData {
  email: string;
  name?: string;
  phone?: string;
  message?: string;
}

interface MemberUpdateData {
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
}

import {
  inviteMember,
  removeMember,
  updateMemberStatus,
  getGroupMembers,
  getGroupInvitations,
  cancelInvitation,
  resendInvitation,
  getCotisations,
  addCotisation,
  getNextBeneficiary as getNextBeneficiaryFromApi,
} from "./utils/api";


function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const handleLogin = (userData: any) => {
    setIsAuthenticated(true);
    setCurrentUser(userData);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  return (
    <Router>
      {!isAuthenticated ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <Layout currentUser={currentUser} onLogout={handleLogout}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/group/:id" element={<GroupDetail />} />
            <Route path="/tontine/:id" element={<TontineGroup />} />
            <Route path="/create-group" element={<CreateGroup />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Layout>
      )}
    </Router>
  );
}

export default App;