import React, { Suspense, lazy } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './components/layout/LoginPage';

// Lazy code-split by portal (UI-Blueprint §11)
const AdminPortal = lazy(() =>
  import('./portals/admin/AdminPortal').then((m) => ({ default: m.AdminPortal })),
);

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <img src="/assets/bs-favicon.png" alt="BALSONS" style={{ width: 44, height: 44 }} />
        <div className="spinner" />
        <span className="text-small">Initialising BALSONS EOS V2…</span>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <Suspense
      fallback={
        <div className="loading-screen">
          <div className="spinner" />
          <span className="text-small">Loading portal workspace…</span>
        </div>
      }
    >
      <AdminPortal />
    </Suspense>
  );
};

export const App: React.FC = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
