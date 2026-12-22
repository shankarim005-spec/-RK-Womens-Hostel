import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import PublicHome from './pages/PublicHome';
import ManagementLogin from './pages/ManagementLogin';
import ManagementDashboard from './pages/ManagementDashboard';
import ResetPassword from './pages/ResetPassword';

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => {
    // If hash contains type=recovery or path is /reset-password, route to reset-password
    if (window.location.hash?.includes('type=recovery') || window.location.pathname === '/reset-password') {
      return '/reset-password';
    }
    return window.location.pathname.replace(/\/+$/, '') || '/';
  });

  useEffect(() => {
    const handleLocationChange = () => {
      if (window.location.hash?.includes('type=recovery') || window.location.pathname === '/reset-password') {
        setCurrentPath('/reset-password');
        return;
      }
      const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
      setCurrentPath(normalized);
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const navigate = (path) => {
    const [pathPart] = path.split('?');
    const normalized = pathPart.replace(/\/+$/, '') || '/';
    window.history.pushState({}, '', path);
    setCurrentPath(normalized);
    window.scrollTo(0, 0);
  };

  return (
    <AuthProvider>
      <div key={currentPath} className="page-transition-enter min-h-screen">
        {currentPath === '/management-login' ? (
          <ManagementLogin onNavigate={navigate} />
        ) : currentPath === '/reset-password' ? (
          <ResetPassword onNavigate={navigate} />
        ) : currentPath === '/management-dashboard' ? (
          <ManagementDashboard onNavigate={navigate} />
        ) : (
          <PublicHome onNavigate={navigate} />
        )}
      </div>
    </AuthProvider>
  );
}
