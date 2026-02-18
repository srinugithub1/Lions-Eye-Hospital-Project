import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Registration from './pages/Registration';
import Screening from './pages/Screening';
import ScreeningTwo from './pages/ScreeningTwo';
import DoctorDashboard from './pages/DoctorDashboard';
import QueueList from './pages/QueueList';
import PharmacyBilling from './pages/pharmacy/PharmacyBilling';
import PharmacyInventory from './pages/pharmacy/PharmacyInventory';
import PharmacyVendors from './pages/pharmacy/PharmacyVendors';
import TodaysAppointments from './pages/TodaysAppointments';
import Reports from './pages/Reports';
import SearchPatient from './pages/SearchPatient';

import StaffLayout from './pages/staff/StaffLayout';
import StaffRegistration from './pages/staff/StaffRegistration';
import StaffAttendance from './pages/staff/StaffAttendance';
import StaffLeave from './pages/staff/StaffLeave';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const user = localStorage.getItem('user');
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Protected Routes wrapped in Layout */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/dashboard-reg" replace />} />
          <Route path="dashboard-reg" element={<Dashboard />} />
          <Route path="registration" element={<Registration />} />
          <Route path="today" element={<TodaysAppointments />} />
          <Route path="reports" element={<Reports />} />
          <Route path="search-patient" element={<SearchPatient />} />

          <Route path="queue-s1" element={<QueueList title="Screening 1" stage="screening1" nextPath="/screening" />} />
          <Route path="screening" element={<Screening />} />

          <Route path="queue-s2" element={<QueueList title="Screening 2" stage="screening2" nextPath="/screening-2" />} />
          <Route path="screening-2" element={<ScreeningTwo />} />

          <Route path="queue-doc" element={<QueueList title="Doctor Consultation" stage="doctor" nextPath="/doctor" />} />
          <Route path="doctor" element={<DoctorDashboard />} />

          {/* Pharmacy Routes */}
          <Route path="pharmacy/billing" element={<PharmacyBilling />} />
          <Route path="pharmacy/inventory" element={<PharmacyInventory />} />
          <Route path="pharmacy/vendors" element={<PharmacyVendors />} />

          {/* Staff Routes */}
          <Route path="staff" element={<StaffLayout />}>
            <Route path="registration" element={<StaffRegistration />} />
            <Route path="attendance" element={<StaffAttendance />} />
            <Route path="leave" element={<StaffLeave />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
