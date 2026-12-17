import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import AppLayout from './components/layout/AppLayout';

import Dashboard from './pages/Dashboard';
import MedicalReports from './pages/MedicalReports';
import AIAssistant from './pages/AIAssistant';
import Fitness from './pages/Fitness';
import ExerciseDetail from './pages/ExerciseDetail';
import DoctorInstructions from './pages/DoctorInstructions';
import MedicineReminders from './pages/MedicineReminders';
import RecoveryTracking from './pages/RecoveryTracking';
import HealthRecords from './pages/HealthRecords';
import Appointments from './pages/Appointments';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';

// Protected Route Guard
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-medical-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Loading CareVista...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Authenticated Dashboard Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="reports" element={<MedicalReports />} />
              <Route path="assistant" element={<AIAssistant />} />
              <Route path="fitness" element={<Fitness />} />
              <Route path="fitness/exercise/:id" element={<ExerciseDetail />} />
              <Route path="instructions" element={<DoctorInstructions />} />
              <Route path="reminders" element={<MedicineReminders />} />
              <Route path="recovery" element={<RecoveryTracking />} />
              <Route path="records" element={<HealthRecords />} />
              <Route path="appointments" element={<Appointments />} />
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
