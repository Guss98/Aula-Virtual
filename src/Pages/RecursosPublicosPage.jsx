import React, { useState, useEffect } from 'react';
import { useAuth } from '../Context/AuthContext';

const RecursosPublicosPage = () => {
  const [recursos, setRecursos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('');
  const [showRegistroForm, setShowRegistroForm] = useState(false);
  
  const { user } = useAuth();

  const tipos = [
    { value: 'PDF', label: 'PDF' },
    { value: 'VIDEO', label: 'Video' },
    { value: 'TEXTO', label: 'Texto' }
  ];

  useEffect(() => {
    loadRecursos();
  }, []);

  const loadRecursos = async () => {
    setLoading(true);
    try {
      // Los recursos son públicos, no necesitan autenticación
      const response = await fetch('https://api.aureweb.com/api/recursos/', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setRecursos(data);
      } else {
        console.error('Error cargando recursos:', response.status);
      }
    } catch (error) {
      console.error('Error cargando recursos:', error);
    }
    setLoading(false);
  };

  const searchRecursos = async () => {
    if (!searchTerm.trim()) {
      loadRecursos();
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`https://api.aureweb.com/api/recursos/buscar/?q=${encodeURIComponent(searchTerm)}`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setRecursos(data);
      }
    } catch (error) {
      console.error('Error buscando recursos:', error);
    }
    setLoading(false);
  };

  const getResourceIcon = (tipo) => {
    switch (tipo) {
      case 'VIDEO':
        return '🎥';
      case 'PDF':
        return '📄';
      case 'TEXTO':
        return '📝';
      default:
        return '📚';
    }
  };

  const getResourceTypeLabel = (tipo) => {
    switch (tipo) {
      case 'VIDEO':
        return 'Video';
      case 'PDF':
        return 'Documento PDF';
      case 'TEXTO':
        return 'Artículo';
      default:
        return 'Recurso';
    }
  };

  const handleResourceClick = (recurso) => {
    if (recurso.tipo === 'PDF' && recurso.archivo_url) {
      window.open(recurso.archivo_url, '_blank');
    } else if (recurso.tipo === 'VIDEO' && recurso.url) {
      window.open(recurso.url, '_blank');
    }
  };

  const filteredRecursos = recursos.filter(recurso => {
    const matchesSearch = recurso.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         recurso.descripcion.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (recurso.tags && recurso.tags.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterTipo === '' || recurso.tipo === filterTipo;
    return matchesSearch && matchesType;
  });

  return (
    <div className="recursos-publicos-page">
      <style>{`
        .recursos-publicos-page {
          font-family: var(--font-secondary);
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
        }

        .hero-section {
          background: linear-gradient(135deg, var(--primary-green) 0%, #2d5a3d 100%);
          color: white;
          padding: 3rem 2rem;
          border-radius: 12px;
          text-align: center;
          margin-bottom: 3rem;
        }

        .hero-section h1 {
          font-family: var(--font-primary);
          font-size: 2.5rem;
          margin-bottom: 1rem;
          font-weight: 700;
        }

        .hero-section p {
          font-size: 1.1rem;
          max-width: 600px;
          margin: 0 auto 2rem auto;
          line-height: 1.6;
          opacity: 0.9;
        }

        .hero-cta {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .btn-primary {
          background: var(--accent-gold);
          color: var(--primary-green);
          border: none;
          padding: 1rem 2rem;
          border-radius: 6px;
          font-family: var(--font-secondary);
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-block;
        }

        .btn-primary:hover {
          background: #ffb300;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 193, 7, 0.3);
        }

        .btn-secondary {
          background: transparent;
          color: white;
          border: 2px solid var(--secondary-green);
          padding: 1rem 2rem;
          border-radius: 6px;
          font-family: var(--font-secondary);
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-block;
        }

        .btn-secondary:hover {
          background: var(--secondary-green);
          color: var(--primary-green);
        }

        .filters-section {
          background: white;
          padding: 2rem;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          margin-bottom: 2rem;
        }

        .filters-grid {
          display: grid;
          grid-template-columns: 1fr 200px 150px auto;
          gap: 1rem;
          align-items: end;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          font-weight: 600;
          color: var(--neutral-dark);
          margin-bottom: 0.5rem;
        }

        .form-group input,
        .form-group select {
          padding: 0.75rem;
          border: 2px solid #e0e0e0;
          border-radius: 6px;
          font-size: 1rem;
          font-family: var(--font-secondary);
          transition: border-color 0.3s ease;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: var(--accent-gold);
        }

        .recursos-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 2rem;
        }

        .resource-card {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
          cursor: pointer;
          border-left: 4px solid var(--accent-gold);
        }

        .resource-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }

        .resource-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .resource-icon {
          font-size: 2rem;
          width: 60px;
          height: 60px;
          background: var(--neutral-light);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .resource-card h3 {
          font-family: var(--font-primary);
          color: var(--primary-green);
          font-size: 1.3rem;
          margin: 0;
          line-height: 1.3;
        }

        .resource-type {
          display: inline-block;
          background: var(--secondary-green);
          color: var(--primary-green);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .resource-card p {
          color: var(--neutral-dark);
          line-height: 1.6;
          margin: 0 0 1rem 0;
        }

        .resource-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #e0e0e0;
          font-size: 0.9rem;
          color: #666;
        }

        .resource-tags {
          background: #f0f8ff;
          color: #1565c0;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.8rem;
          margin-top: 0.5rem;
        }

        .loading {
          text-align: center;
          padding: 4rem 2rem;
          color: var(--neutral-dark);
        }

        .loading-spinner {
          display: inline-block;
          width: 40px;
          height: 40px;
          border: 3px solid var(--neutral-light);
          border-radius: 50%;
          border-top-color: var(--primary-green);
          animation: spin 1s ease-in-out infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: var(--neutral-dark);
        }

        .empty-state-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
          opacity: 0.5;
        }

        .empty-state h3 {
          font-family: var(--font-primary);
          font-size: 1.5rem;
          color: var(--primary-green);
          margin-bottom: 0.5rem;
        }

        .user-info {
          background: var(--secondary-green);
          color: var(--primary-green);
          padding: 1rem 2rem;
          text-align: center;
          font-weight: 600;
          border-radius: 8px;
          margin-bottom: 2rem;
        }

        .premium-cta {
          background: var(--primary-green);
          color: white;
          padding: 3rem 2rem;
          border-radius: 12px;
          text-align: center;
          margin-top: 3rem;
        }

        .premium-cta h2 {
          font-family: var(--font-primary);
          font-size: 2rem;
          margin-bottom: 1rem;
        }

        .premium-cta p {
          font-size: 1.1rem;
          margin-bottom: 2rem;
          opacity: 0.9;
        }

        @media (max-width: 768px) {
          .recursos-publicos-page {
            padding: 1rem;
          }

          .hero-section {
            padding: 2rem 1rem;
          }

          .hero-section h1 {
            font-size: 2rem;
          }

          .filters-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .recursos-grid {
            grid-template-columns: 1fr;
          }

          .resource-card {
            padding: 1.5rem;
          }

          .hero-cta {
            flex-direction: column;
            align-items: center;
          }
        }
      `}</style>

      {/* Mostrar información del usuario si está logueado */}
      {user && (
        <div className="user-info">
          Bienvenido, {user.username} | 
          {user.is_staff ? ' Administrador' : ' Usuario registrado'} | 
          Tienes acceso a cursos y módulos exclusivos
        </div>
      )}

      {/* Hero Section */}
      <section className="hero-section">
        <h1>Recursos Educativos Gratuitos</h1>
        <p>
          Explora nuestra colección de materiales educativos sobre cambio climático, 
          sostenibilidad y medio ambiente. Disponibles para todos, sin necesidad de registro.
        </p>
        <div className="hero-cta">
          {!user ? (
            <>
              <button 
                className="btn-primary"
                onClick={() => setShowRegistroForm(true)}
              >
                Crear Cuenta Gratuita
              </button>
              <a href="/login" className="btn-secondary">
                Iniciar Sesión
              </a>
            </>
          ) : (
            <a href="/cursos" className="btn-primary">
              Ver Mis Cursos
            </a>
          )}
        </div>
      </section>

      {/* Filtros */}
      <div className="filters-section">
        <div className="filters-grid">
          <div className="form-group">
            <label>Buscar recursos</label>
            <input
              type="text"
              placeholder="Buscar por título, descripción o tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchRecursos()}
            />
          </div>
          
          <div className="form-group">
            <label>Tipo</label>
            <select value={filterTipo} onChange={(e) => setFilterTipo(e.target.value)}>
              <option value="">Todos</option>
              {tipos.map(tipo => (
                <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
              ))}
            </select>
          </div>

          <button className="btn-primary" onClick={searchRecursos}>
            Buscar
          </button>

          <button 
            className="btn-secondary" 
            onClick={() => {
              setSearchTerm('');
              setFilterTipo('');
              loadRecursos();
            }}
          >
            Limpiar
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Cargando recursos...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredRecursos.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <h3>No se encontraron recursos</h3>
          <p>
            {searchTerm || filterTipo 
              ? "No hay recursos que coincidan con tu búsqueda. Intenta con otros términos."
              : "Aún no hay recursos disponibles. Los administradores pueden agregar contenido desde el panel de administración."
            }
          </p>
        </div>
      )}

      {/* Recursos Grid */}
      {!loading && filteredRecursos.length > 0 && (
        <div className="recursos-grid">
          {filteredRecursos.map((recurso) => (
            <div
              key={recurso.id}
              className="resource-card"
              onClick={() => handleResourceClick(recurso)}
            >
              <div className="resource-header">
                <div className="resource-icon">
                  {getResourceIcon(recurso.tipo)}
                </div>
                <h3>{recurso.titulo}</h3>
              </div>
              
              <div className="resource-type">
                {getResourceTypeLabel(recurso.tipo)}
              </div>
              
              <p>{recurso.descripcion}</p>

              {recurso.tipo === 'TEXTO' && recurso.contenido_texto && (
                <p style={{
                  fontSize: '0.9rem',
                  color: '#666',
                  fontStyle: 'italic',
                  lineHeight: 1.4
                }}>
                  {recurso.contenido_texto.substring(0, 150)}
                  {recurso.contenido_texto.length > 150 && '...'}
                </p>
              )}

              {recurso.tags && (
                <div className="resource-tags">
                  {recurso.tags}
                </div>
              )}

              <div className="resource-meta">
                <span>
                  {recurso.autor && `Por ${recurso.autor}`}
                </span>
                <span>
                  {new Date(recurso.fecha_creacion).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Call to Action para registro */}
      {!user && (
        <div className="premium-cta">
          <h2>¿Quieres Aprender Más?</h2>
          <p>
            Regístrate gratuitamente para acceder a cursos completos, módulos estructurados, 
            evaluaciones interactivas y seguimiento de tu progreso.
          </p>
          <div className="hero-cta">
            <button 
              className="btn-primary"
              onClick={() => setShowRegistroForm(true)}
            >
              Crear Cuenta Gratuita
            </button>
            <a href="/login" className="btn-secondary">
              Ya tengo cuenta
            </a>
          </div>
        </div>
      )}

      {/* Modal de Registro */}
      {showRegistroForm && (
        <RegistroModal 
          onClose={() => setShowRegistroForm(false)} 
        />
      )}
    </div>
  );
};

// Componente Modal de Registro
const RegistroModal = ({ onClose }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    nombre: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (!formData.nombre.trim()) {
      setError('El nombre es requerido');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('https://api.aureweb.com/api/auth/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          nombre: formData.nombre
        })
      });
      
      if (response.ok) {
        alert('¡Cuenta creada exitosamente! Ya puedes iniciar sesión.');
        onClose();
        window.location.href = '/login';
      } else {
        const errorData = await response.text();
        setError('Error al crear la cuenta: ' + errorData);
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Error al crear la cuenta. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '400px',
        fontFamily: 'var(--font-secondary)'
      }}>
        <h3 style={{
          fontFamily: 'var(--font-primary)',
          color: 'var(--primary-green)',
          marginBottom: '1.5rem',
          textAlign: 'center'
        }}>
          Crear Cuenta Gratuita
        </h3>

        {error && (
          <div style={{
            background: '#fee',
            color: '#c33',
            padding: '0.75rem',
            borderRadius: '4px',
            marginBottom: '1rem',
            fontSize: '0.9rem'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500',
              color: 'var(--neutral-dark)'
            }}>
              Usuario *
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                fontFamily: 'var(--font-secondary)',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500',
              color: 'var(--neutral-dark)'
            }}>
              Nombre Completo *
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                fontFamily: 'var(--font-secondary)',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500',
              color: 'var(--neutral-dark)'
            }}>
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                fontFamily: 'var(--font-secondary)',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500',
              color: 'var(--neutral-dark)'
            }}>
              Contraseña *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                fontFamily: 'var(--font-secondary)',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.5rem', 
              fontWeight: '500',
              color: 'var(--neutral-dark)'
            }}>
              Confirmar Contraseña *
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                fontFamily: 'var(--font-secondary)',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ 
            display: 'flex', 
            gap: '1rem', 
            justifyContent: 'flex-end' 
          }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'none',
                border: '2px solid var(--secondary-green)',
                color: 'var(--secondary-green)',
                padding: '0.75rem 1.5rem',
                borderRadius: '4px',
                cursor: 'pointer',
                fontFamily: 'var(--font-secondary)'
              }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                background: 'var(--accent-gold)',
                color: 'var(--primary-green)',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '4px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontWeight: '600',
                fontFamily: 'var(--font-secondary)',
                opacity: loading ? '0.6' : '1'
              }}
            >
              {loading ? 'Creando...' : 'Crear Cuenta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecursosPublicosPage;