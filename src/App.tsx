
import { useState } from 'react';

import KainTapWelcome from './components/KainTapWelcome';
import StudentLogin from './components/StudentLogin';
import KainTapDashboard from './components/KainTapDashboard';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';

import { logoutAdmin } from './services/adminAuth';

type Page =
  | 'welcome'
  | 'login'
  | 'dashboard'
  | 'admin-login'
  | 'admin-dashboard';

export default function App() {
  const [currentPage, setCurrentPage] =
    useState<Page>('welcome');

  const [studentId, setStudentId] = useState('');
  const [adminEmail, setAdminEmail] = useState('');

  // Student login or guest login.
  const handleContinue = (id: string) => {
    const normalizedId = id.replace(/\D/g, '');

    setStudentId(normalizedId);
    setCurrentPage('dashboard');
  };

  // Student logout.
  const handleLogout = () => {
    setStudentId('');
    setCurrentPage('welcome');
  };

  // Admin authentication successful.
  const handleAdminSuccess = (email: string) => {
    setAdminEmail(email);
    setCurrentPage('admin-dashboard');
  };

  // Admin logout.
  const handleAdminLogout = async () => {
    try {
      await logoutAdmin();

      setAdminEmail('');
      setCurrentPage('welcome');
    } catch (error) {
      console.error('ADMIN LOGOUT ERROR:', error);
      alert('Unable to log out. Please try again.');
    }
  };

  const openAdminLogin = () => {
    setCurrentPage('admin-login');
  };

  return (
    <>
      {/* WELCOME PAGE */}
      {currentPage === 'welcome' && (
        <KainTapWelcome
          onStartOrder={() => setCurrentPage('login')}
          onCheckBalance={() => setCurrentPage('login')}
          onAdminLogin={openAdminLogin}
        />
      )}

      {/* STUDENT LOGIN */}
      {currentPage === 'login' && (
        <>
          <KainTapWelcome
            onStartOrder={() => setCurrentPage('login')}
            onCheckBalance={() => setCurrentPage('login')}
            onAdminLogin={openAdminLogin}
          />

          <StudentLogin
            onBack={() => setCurrentPage('welcome')}
            onContinue={handleContinue}
          />
        </>
      )}

      {/* STUDENT DASHBOARD */}
      {currentPage === 'dashboard' && (
        <KainTapDashboard
          studentId={studentId}
          onLogout={handleLogout}
        />
      )}

      {/* ADMIN LOGIN */}
      {currentPage === 'admin-login' && (
        <AdminLogin
          onBack={() => setCurrentPage('welcome')}
          onSuccess={handleAdminSuccess}
        />
      )}

      {/* ADMIN DASHBOARD */}
      {currentPage === 'admin-dashboard' && (
        <AdminDashboard
          adminEmail={adminEmail}
          onLogout={handleAdminLogout}
        />
      )}
    </>
  );
}
