import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import { handleGoogleRedirect } from './lib/googleAuth';

handleGoogleRedirect();

function AppInner() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FFF3E0, #F0F4FF)' }}>
        <div className="text-center">
          <div className="text-5xl mb-4">✅</div>
          <div className="w-10 h-10 rounded-full border-4 border-orange-200 border-t-orange-400 animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  if (!user) return <AuthPage />;
  return <Dashboard user={user} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
