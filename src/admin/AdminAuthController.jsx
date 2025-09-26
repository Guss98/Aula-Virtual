import React, { useState } from 'react';
import { AdminAuthProvider, useAdminAuth } from './AdminAuthContext';
import AdminLoginForm from './AdminLoginForm';
import AdminRegisterForm from './AdminRegisterForm';
import AdminDashboard from './AdminDashboard';

// Componente interno que usa el contexto
const AdminAuthContent = () => {
  const [currentView, setCurrentView] = useState('login'); // 'login' | 'register' | 'dashboard'
  const { admin, isAdminAuthenticated, isSuperAdmin, loading, logoutAdmin } = useAdminAuth();

  if (loading) {
    return (
      <div style={{
        textAlign: 'center', 
        padding: '3rem',
        fontFamily: 'Inter, Arial, serif'
      }}>
        <h3>Cargando sistema de administración...</h3>
      </div>
    );
  }

  if (isAdminAuthenticated()) {
  return <AdminDashboard />;
}

  // Vista de login/registro para usuarios no autenticados
  return (
    <div>
      <div style={{
        textAlign: 'center', 
        marginBottom: '1rem',
        padding: '1rem'
      }}>
        <button 
          onClick={() => setCurrentView('login')}
          style={{
            margin: '0 0.5rem',
            padding: '0.75rem 1.5rem',
            background: currentView === 'login' ? '#ffc107' : 'transparent',
            color: currentView === 'login' ? '#183029' : '#ffc107',
            border: '2px solid #ffc107',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            transition: 'all 0.3s ease'
          }}
        >
          Iniciar Sesión
        </button>
      </div>

      {currentView === 'login' && (
        <AdminLoginForm onLoginSuccess={() => setCurrentView('dashboard')} />
      )}
    </div>
  );
};

// Componente principal exportado
const AdminAuthController = () => {
  return (
    <AdminAuthProvider>
      <AdminAuthContent />
    </AdminAuthProvider>
  );
};

export default AdminAuthController;