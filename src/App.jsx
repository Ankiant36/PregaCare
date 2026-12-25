import React, { useCallback, useEffect, useState } from 'react';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AppointmentsPage from './pages/AppointmentsPage';
import DoctorDirectoryPage from './pages/DoctorDirectoryPage';
import HealthRecordsPage from './pages/HealthRecordsPage';
import LoginPage from './pages/LoginPage';
import MedicationManagementPage from './pages/MedicationManagementPage';
import MentalHealthPage from './pages/MentalHealthPage';
import PatientDashboardPage from './pages/PatientDashboardPage';
import PregnancyProfilePage from './pages/PregnancyProfilePage';
import PregnancyTrackerPage from './pages/PregnancyTrackerPage';
import RegisterPage from './pages/RegisterPage';
import SymptomTrackerPage from './pages/SymptomTrackerPage';
import WellnessGuidePage from './pages/WellnessGuidePage';
import { AuthProvider, useAuth } from './services/authContext';
import { LanguageProvider } from './services/languageContext';
import { PREGACARE_BRAND } from './styles/theme';

const PAGE_TITLES = {
  login: 'Sign In',
  register: 'Create Patient Account',
  dashboard: 'Pregnancy Dashboard',
  profile: 'Pregnancy Profile',
  tracker: 'Pregnancy Tracker',
  health: 'Health Records',
  symptoms: 'Symptom Tracker',
  'mental-health': 'Mental Health Support',
  doctors: 'Doctor Directory',
  appointments: 'Appointments',
  medications: 'Medication Management',
  wellness: 'Wellness Guide',
  admin: 'Admin Dashboard',
};

const VALID_PAGES = new Set([
  'dashboard',
  'profile',
  'tracker',
  'health',
  'symptoms',
  'mental-health',
  'doctors',
  'appointments',
  'medications',
  'wellness',
  'admin',
]);

function readHashRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return hash || null;
}

function PregaCareRouter() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [authScreen, setAuthScreen] = useState(() =>
    readHashRoute() === 'register' ? 'register' : 'login'
  );
  const [currentPage, setCurrentPage] = useState(() => {
    const hash = readHashRoute();
    return hash && VALID_PAGES.has(hash) ? hash : 'dashboard';
  });
  const [preselectedDoctorId, setPreselectedDoctorId] = useState('');
  const [announcement, setAnnouncement] = useState('');

  const handleNavigate = useCallback((page) => {
    const target = VALID_PAGES.has(page) ? page : 'dashboard';
    setCurrentPage(target);
    if (window.location.hash !== `#${target}`) {
      window.location.hash = target;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAuthSwitch = useCallback((screen) => {
    setAuthScreen(screen);
    if (window.location.hash !== `#${screen}`) {
      window.location.hash = screen;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Keep state synchronized when the user clicks browser Back/Forward buttons.
  useEffect(() => {
    const onHashChange = () => {
      const hash = readHashRoute();
      if (!isAuthenticated) {
        if (hash === 'register' || hash === 'login') {
          setAuthScreen(hash);
        }
        return;
      }
      if (hash && VALID_PAGES.has(hash)) {
        setCurrentPage(hash);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isAuthenticated]);

  // Redirect authenticated users to their role's landing page.
  useEffect(() => {
    if (isAuthenticated) {
      const defaultPage = isAdmin ? 'admin' : 'dashboard';
      setCurrentPage(defaultPage);
      if (window.location.hash !== `#${defaultPage}`) {
        window.location.hash = defaultPage;
      }
    }
  }, [isAuthenticated, isAdmin]);

  // Update document title and screen-reader route announcement on screen change.
  useEffect(() => {
    const activeKey = isAuthenticated ? currentPage : authScreen;
    const label = PAGE_TITLES[activeKey] || PREGACARE_BRAND.fullTitle;
    document.title = `${label} | ${PREGACARE_BRAND.shortName}`;
    setAnnouncement(`Navigated to ${label}`);
  }, [isAuthenticated, currentPage, authScreen]);

  const handleBookWithDoctor = useCallback(
    (doctorId) => {
      setPreselectedDoctorId(String(doctorId));
      handleNavigate('appointments');
    },
    [handleNavigate]
  );

  if (!isAuthenticated) {
    return (
      <>
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
        {authScreen === 'register' ? (
          <RegisterPage onSwitchToLogin={() => handleAuthSwitch('login')} />
        ) : (
          <LoginPage onSwitchToRegister={() => handleAuthSwitch('register')} />
        )}
      </>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientDashboardPage onNavigate={handleNavigate} />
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
      case 'mental-health':
        return (
          <ProtectedRoute allowedRoles={['patient', 'admin']}>
            <MentalHealthPage onNavigate={handleNavigate} />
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
          <PatientDashboardPage onNavigate={handleNavigate} />
        );
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={handleNavigate}>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <PregaCareRouter />
      </AuthProvider>
    </LanguageProvider>
  );
}
