import React, { useState } from 'react';
import RecursosManager from './RecursosManager';
import CursosManager from './CursosManager';
import ModulosManager from './ModulosManager';
import ContenidosManager from './ContenidosManager';
import AdminRegisterForm from './AdminRegisterForm';
import { useAdminAuth } from './AdminAuthContext';

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  
  const { admin, logoutAdmin, isSuperAdmin } = useAdminAuth();

  const sections = [
    { id: 'dashboard', name: 'Dashboard', icon: '📊' },
    { id: 'recursos', name: 'Recursos Públicos', icon: '📚' },
    { id: 'cursos', name: 'Cursos', icon: '🎓' },
    { id: 'modulos', name: 'Módulos', icon: '📖' },
    { id: 'contenidos', name: 'Contenidos', icon: '📝' },
    ...(isSuperAdmin() ? [{ id: 'admins', name: 'Crear Administrador', icon: '👥' }] : [])
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardOverview />;
      case 'recursos':
        return <RecursosManager />;
      case 'cursos':
        return <CursosManager />;
      case 'modulos':
        return <ModulosManager />;
      case 'contenidos':
        return <ContenidosManager />;
      case 'admins':
        return <AdminRegisterForm onRegisterSuccess={() => setActiveSection('dashboard')} />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="admin-dashboard">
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

        .admin-dashboard {
          min-height: 100vh;
          background: var(--neutral-light);
          font-family: var(--font-secondary);
        }

        .dashboard-header {
          background: white;
          border-bottom: 1px solid #e0e0e0;
          padding: 1rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .header-title {
          font-family: var(--font-primary);
          font-size: 1.8rem;
          color: var(--primary-green);
          margin: 0;
        }

        .admin-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .admin-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        .super-admin {
          background: #ff4757;
          color: white;
        }

        .regular-admin {
          background: var(--accent-gold);
          color: var(--primary-green);
        }

        .logout-btn {
          padding: 0.5rem 1rem;
          background: var(--secondary-green);
          color: var(--primary-green);
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .logout-btn:hover {
          background: #90c695;
        }

        .dashboard-body {
          display: flex;
          min-height: calc(100vh - 80px);
        }

        .sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid #e0e0e0;
          padding: 2rem 0;
        }

        .sidebar-nav {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .nav-item {
          margin: 0;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 2rem;
          color: var(--neutral-dark);
          text-decoration: none;
          transition: all 0.3s ease;
          border-left: 4px solid transparent;
          cursor: pointer;
        }

        .nav-link:hover {
          background: var(--neutral-light);
          color: var(--primary-green);
        }

        .nav-link.active {
          background: rgba(255, 193, 7, 0.1);
          color: var(--primary-green);
          border-left-color: var(--accent-gold);
          font-weight: 600;
        }

        .nav-icon {
          font-size: 1.2rem;
        }

        .main-content {
          flex: 1;
          padding: 2rem;
          overflow-y: auto;
        }

        .content-header {
          margin-bottom: 2rem;
        }

        .content-title {
          font-family: var(--font-primary);
          font-size: 2rem;
          color: var(--primary-green);
          margin: 0 0 0.5rem 0;
        }

        .content-subtitle {
          color: var(--neutral-dark);
          opacity: 0.8;
          margin: 0;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          border-left: 4px solid var(--accent-gold);
        }

        .stat-number {
          font-size: 2rem;
          font-weight: 700;
          color: var(--primary-green);
          margin: 0;
        }

        .stat-label {
          color: var(--neutral-dark);
          opacity: 0.8;
          margin: 0.5rem 0 0 0;
        }

        .quick-actions {
          background: white;
          padding: 2rem;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .actions-title {
          font-family: var(--font-primary);
          color: var(--primary-green);
          margin: 0 0 1rem 0;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .action-btn {
          padding: 1rem;
          background: var(--neutral-light);
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: center;
        }

        .action-btn:hover {
          border-color: var(--accent-gold);
          background: rgba(255, 193, 7, 0.1);
        }

        .action-icon {
          font-size: 1.5rem;
          display: block;
          margin-bottom: 0.5rem;
        }

        .action-text {
          font-weight: 600;
          color: var(--primary-green);
        }

        @media (max-width: 768px) {
          .dashboard-header {
            flex-direction: column;
            gap: 1rem;
            padding: 1rem;
          }

          .dashboard-body {
            flex-direction: column;
          }

          .sidebar {
            width: 100%;
            padding: 1rem 0;
          }

          .sidebar-nav {
            display: flex;
            overflow-x: auto;
            padding: 0 1rem;
          }

          .nav-item {
            flex-shrink: 0;
          }

          .nav-link {
            padding: 0.75rem 1rem;
            border-left: none;
            border-bottom: 4px solid transparent;
          }

          .nav-link.active {
            border-left: none;
            border-bottom-color: var(--accent-gold);
          }
        }
      `}</style>

      <header className="dashboard-header">
        <div className="header-left">
          <h1 className="header-title">Panel de Administración</h1>
        </div>
        <div className="admin-info">
          <span>Bienvenido, {admin.username}</span>
          <span className={`admin-badge ${isSuperAdmin() ? 'super-admin' : 'regular-admin'}`}>
            {isSuperAdmin() ? 'SUPER ADMIN' : 'ADMIN'}
          </span>
          <button onClick={logoutAdmin} className="logout-btn">
            Cerrar Sesión
          </button>
        </div>
      </header>

      <div className="dashboard-body">
        <nav className="sidebar">
          <ul className="sidebar-nav">
            {sections.map(section => (
              <li key={section.id} className="nav-item">
                <div
                  className={`nav-link ${activeSection === section.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(section.id)}
                >
                  <span className="nav-icon">{section.icon}</span>
                  <span>{section.name}</span>
                </div>
              </li>
            ))}
          </ul>
        </nav>

        <main className="main-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

const DashboardOverview = () => {
  const [stats, setStats] = useState({
    recursos: 0,
    cursos: 0,
    modulos: 0,
    estudiantes: 0
  });

  // Cargar estadísticas básicas
  React.useEffect(() => {
    const loadStats = async () => {
      try {
        // Simular carga de estadísticas - podrías hacer llamadas reales a la API
        setStats({
          recursos: 24,
          cursos: 8,
          modulos: 32,
          estudiantes: 156
        });
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    };

    loadStats();
  }, []);

  return (
    <div>
      <div className="content-header">
        <h2 className="content-title">Dashboard General</h2>
        <p className="content-subtitle">Resumen de la actividad del aula virtual</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3 className="stat-number">{stats.recursos}</h3>
          <p className="stat-label">Recursos Públicos</p>
        </div>
        <div className="stat-card">
          <h3 className="stat-number">{stats.cursos}</h3>
          <p className="stat-label">Cursos Activos</p>
        </div>
        <div className="stat-card">
          <h3 className="stat-number">{stats.modulos}</h3>
          <p className="stat-label">Módulos Creados</p>
        </div>
        <div className="stat-card">
          <h3 className="stat-number">{stats.estudiantes}</h3>
          <p className="stat-label">Estudiantes Inscritos</p>
        </div>
      </div>

      <div className="quick-actions">
        <h3 className="actions-title">Acciones Rápidas</h3>
        <div className="actions-grid">
          <div className="action-btn" onClick={() => window.location.hash = '#recursos'}>
            <span className="action-icon">📚</span>
            <span className="action-text">Crear Recurso Público</span>
          </div>
          <div className="action-btn" onClick={() => window.location.hash = '#cursos'}>
            <span className="action-icon">🎓</span>
            <span className="action-text">Nuevo Curso</span>
          </div>
          <div className="action-btn" onClick={() => window.location.hash = '#modulos'}>
            <span className="action-icon">📖</span>
            <span className="action-text">Agregar Módulo</span>
          </div>
          <div className="action-btn" onClick={() => window.location.hash = '#contenidos'}>
            <span className="action-icon">📝</span>
            <span className="action-text">Crear Contenido</span>
          </div>
        </div>

        <div style={{ 
          marginTop: '2rem', 
          padding: '1.5rem', 
          background: '#f0f8ff', 
          borderRadius: '8px',
          border: '1px solid #b3d9ff'
        }}>
          <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary-green)' }}>Flujo de Trabajo Recomendado:</h4>
          <ol style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--neutral-dark)' }}>
            <li>Crea <strong>Recursos Públicos</strong> - Visibles para todos sin registro</li>
            <li>Crea <strong>Cursos</strong> - Contenedores principales para estudiantes</li>
            <li>Crea <strong>Módulos</strong> - Organizan el contenido dentro de cada curso</li>
            <li>Crea <strong>Contenidos</strong> - Videos, PDFs, textos y quizzes dentro de módulos</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;