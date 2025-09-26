import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { AuthProvider, useAuth } from './Context/AuthContext';
import RecursosPublicosPage from './Pages/RecursosPublicosPage'
import CursoViewer from './Pages/CursoViewer'; // Ya existe
import FormularioRegistroUsuarios from './Components/FormularioRegistroUsuarios'; // Ya existe
import AdminPanel from './Pages/AdminPanel'; // Ya existe
import LoginForm from './Components/LoginForm'; // Ya existe
import AdminAuthController from './admin/AdminAuthController'; // Ya existe
import EstudianteViewerEnhanced from './Components/EstudianteViewerEnhanced';
import DashboardProgreso from './Components/DashboardProgreso';

export default function App() {
  const [showRegistroModal, setShowRegistroModal] = useState(false);

  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent showRegistroModal={showRegistroModal} setShowRegistroModal={setShowRegistroModal} />
      </BrowserRouter>
    </AuthProvider>
  );
}

const AppContent = ({ showRegistroModal, setShowRegistroModal }) => {
  const { user, logout } = useAuth();

  return (
    <>
      <style>{`
        :root {
          --primary-green: #183029;
          --secondary-green: #a5d6a7;
          --accent-gold: #ffc107;
          --neutral-light: #f9f9f9;
          --neutral-dark: #333;
          --font-primary: 'Alte Haas GroteskRegular', Arial, sans-serif;
          --font-secondary: 'Inter', Arial, serif;
        }

        .topbar {
          background: var(--primary-green);
          color: white;
          padding: 1rem 0;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .brand {
          font-family: var(--font-primary);
          font-size: 1.5rem;
          color: white;
          text-decoration: none;
          font-weight: 700;
        }

        .nav {
          display: flex;
          gap: 2rem;
          align-items: center;
        }

        .nav a {
          color: white;
          text-decoration: none;
          font-weight: 500;
          transition: color 0.3s ease;
        }

        .nav a:hover {
          color: var(--accent-gold);
        }

        .btn-registro {
          background: var(--accent-gold);
          color: var(--primary-green);
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: var(--font-secondary);
        }

        .btn-registro:hover {
          background: #ffb300;
          transform: translateY(-1px);
        }

        .admin-link {
          background: rgba(255, 193, 7, 0.2);
          padding: 0.5rem 1rem;
          border-radius: 6px;
          border: 1px solid var(--accent-gold);
          font-size: 0.9rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .admin-link:hover {
          background: var(--accent-gold);
          color: var(--primary-green) !important;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .user-badge {
          background: var(--secondary-green);
          color: var(--primary-green);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .btn-logout {
          background: #ff4757;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: var(--font-secondary);
          font-size: 0.9rem;
        }

        .btn-logout:hover {
          background: #ff3838;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .modal-content {
          position: relative;
          background: white;
          border-radius: 12px;
          max-width: 90vw;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-close {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: #f0f0f0;
          border: none;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 1.2rem;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal-close:hover {
          background: #e0e0e0;
        }

        .footer {
          background: var(--neutral-dark);
          color: white;
          padding: 2rem 0;
          text-align: center;
          margin-top: auto;
        }

        body {
          margin: 0;
          padding: 0;
          font-family: var(--font-secondary);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        #root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        @media (max-width: 768px) {
          .container {
            flex-direction: column;
            gap: 1rem;
          }

          .nav {
            gap: 1rem;
          }

          .modal-content {
            margin: 0;
            max-width: 95vw;
          }

          .user-info {
            flex-direction: column;
            gap: 0.5rem;
          }
        }
      `}</style>

      <header className="topbar">
        <div className="container">
          <Link to="/" className="brand">Cuyo Sostenible · Aula</Link>
          <nav className="nav">
            <Link to="/recursos">Recursos Públicos</Link>
            
            {user ? (
              <>
                <Link to="/cursos">Mis Cursos</Link>
                <Link to="/progreso">Mi Progreso</Link>
                {(user.is_staff || user.is_superuser) && (
                  <Link to="/admin">Panel Admin</Link>
                )}
                <div className="user-info">
                  <span>{user.username}</span>
                  <span className="user-badge">
                    {user.is_staff ? 'Admin' : 'Estudiante'}
                  </span>
                  <button className="btn-logout" onClick={logout}>
                    Salir
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login">Iniciar Sesión</Link>
                <Link to="/admin-auth" className="admin-link">Admin</Link>
                <button 
                  className="btn-registro"
                  onClick={() => setShowRegistroModal(true)}
                >
                  Crear Cuenta
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="container" style={{ padding: "16px 0", flex: 1 }}>
        <Routes>
          <Route path="/" element={<RecursosPublicosPage />} />
          <Route path="/recursos" element={<RecursosPublicosPage />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/cursos" element={user ? <CursoViewer /> : <LoginRequired />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/admin-auth" element={<AdminAuthController />} />
          <Route path="/cursos" element={user ? <EstudianteViewerEnhanced /> : <LoginRequired />} />
          <Route path="/progreso" element={user ? <DashboardProgreso /> : <LoginRequired />} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="container">
          © {new Date().getFullYear()} Jóvenes por el Clima Mendoza - Aula Virtual
        </div>
      </footer>

      {/* Modal de Registro */}
      {showRegistroModal && (
        <div className="modal-overlay" onClick={() => setShowRegistroModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close"
              onClick={() => setShowRegistroModal(false)}
            >
              ×
            </button>
            <FormularioRegistroUsuarios />
          </div>
        </div>
      )}
    </>
  );
};

// Componente para mostrar cuando se requiere login
const LoginRequired = () => {
  return (
    <div style={{
      textAlign: 'center',
      padding: '4rem 2rem',
      background: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      fontFamily: 'var(--font-secondary)'
    }}>
      <h2 style={{
        color: 'var(--primary-green)',
        marginBottom: '1rem',
        fontFamily: 'var(--font-primary)'
      }}>
        Acceso Restringido
      </h2>
      <p style={{ marginBottom: '2rem', fontSize: '1.1rem' }}>
        Necesitas iniciar sesión como estudiante para ver los cursos y módulos.
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
        <Link 
          to="/login" 
          style={{
            background: 'var(--accent-gold)',
            color: 'var(--primary-green)',
            padding: '1rem 2rem',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: '600'
          }}
        >
          Iniciar Sesión
        </Link>
        <Link 
          to="/recursos" 
          style={{
            background: 'var(--secondary-green)',
            color: 'var(--primary-green)',
            padding: '1rem 2rem',
            borderRadius: '6px',
            textDecoration: 'none',
            fontWeight: '600'
          }}
        >
          Ver Recursos Públicos
        </Link>
      </div>
    </div>
  );
};

