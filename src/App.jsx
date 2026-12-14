import React, { useEffect, useState } from 'react';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AppointmentsPage from './pages/AppointmentsPage';
import DoctorDirectoryPage from './pages/DoctorDirectoryPage';
import HealthRecordsPage from './pages/HealthRecordsPage';
import LoginPage from './pages/LoginPage';
import MedicationManagementPage from './pages/MedicationManagementPage';
import PatientDashboardPage from './pages/PatientDashboardPage';
import PregnancyProfilePage from './pages/PregnancyProfilePage';
import PregnancyTrackerPage from './pages/PregnancyTrackerPage';
import RegisterPage from './pages/RegisterPage';
import SymptomTrackerPage from './pages/SymptomTrackerPage';
import WellnessGuidePage from './pages/WellnessGuidePage';
import { AuthProvider, useAuth } from './services/authContext';

function PregaCareRouter() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [authScreen, setAuthScreen] = useState('login');
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [preselectedDoctorId, setPreselectedDoctorId] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      setCurrentPage(isAdmin ? 'admin' : 'dashboard');
    }
  }, [isAuthenticated, isAdmin]);

  if (!isAuthenticated) {
    if (authScreen === 'register') {
      return <RegisterPage onSwitchToLogin={() => setAuthScreen('login')} />;
    }
    return <LoginPage onSwitchToRegister={() => setAuthScreen('register')} />;
  }

  const handleBookWithDoctor = (doctorId) => {
    setPreselectedDoctorId(String(doctorId));
    setCurrentPage('appointments');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientDashboardPage onNavigate={setCurrentPage} />
          </ProtectedRoute>
        );
      case 'profile':
        return (
          <ProtectedRoute allowedRoles={['patient']}>
            <PregnancyProfilePage />
          </ProtectedRoute>
        );
      case 'tracker':
        return (
          <ProtectedRoute allowedRoles={['patient']}>
            <PregnancyTrackerPage />
          </ProtectedRoute>
        );
      case 'health':
        return (
          <ProtectedRoute allowedRoles={['patient']}>
            <HealthRecordsPage />
          </ProtectedRoute>
        );
      case 'symptoms':
        return (
          <ProtectedRoute allowedRoles={['patient']}>
            <SymptomTrackerPage />
          </ProtectedRoute>
        );
      case 'doctors':
        return (
          <ProtectedRoute allowedRoles={['patient', 'admin']}>
            <DoctorDirectoryPage onBookWithDoctor={handleBookWithDoctor} />
          </ProtectedRoute>
        );
      case 'appointments':
        return (
          <ProtectedRoute allowedRoles={['patient']}>
            <AppointmentsPage preselectedDoctorId={preselectedDoctorId} />
          </ProtectedRoute>
        );
      case 'medications':
        return (
          <ProtectedRoute allowedRoles={['patient']}>
            <MedicationManagementPage />
          </ProtectedRoute>
        );
      case 'wellness':
        return (
          <ProtectedRoute allowedRoles={['patient', 'admin']}>
            <WellnessGuidePage />
          </ProtectedRoute>
        );
      case 'admin':
        return (
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        );
      default:
        return isAdmin ? (
          <AdminDashboardPage />
        ) : (
          <PatientDashboardPage onNavigate={setCurrentPage} />
        );
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PregaCareRouter />
    </AuthProvider>
  );
}
