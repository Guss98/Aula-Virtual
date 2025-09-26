import React, { useState, useEffect } from 'react';
import { useAuth } from '../Context/AuthContext';
import VistaPreviaModal from './VistaPreviaModal';

const EstudianteViewerEnhanced = () => {
  const [activeTab, setActiveTab] = useState('cursos');
  const [cursos, setCursos] = useState([]);
  const [modulos, setModulos] = useState([]);
  const [recursos, setRecursos] = useState([]);
  const [misCursos, setMisCursos] = useState([]);
  const [cursoActivo, setCursoActivo] = useState(null);
  const [moduloActivo, setModuloActivo] = useState(null);
  const [contenidoActivo, setContenidoActivo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progreso, setProgreso] = useState({});
  
  // Estados para vista previa
  const [showPreview, setShowPreview] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [previewType, setPreviewType] = useState(null);
  
  // Quiz states
  const [quizActivo, setQuizActivo] = useState(null);
  const [respuestasQuiz, setRespuestasQuiz] = useState({});
  const [resultadoQuiz, setResultadoQuiz] = useState(null);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user, activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'cursos':
          await loadCursos();
          await loadMisCursos();
          break;
        case 'modulos':
          await loadModulos();
          break;
        case 'recursos':
          await loadRecursos();
          break;
        case 'mis_cursos':
          await loadMisCursos();
          break;
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
    }
    setLoading(false);
  };

  const loadCursos = async () => {
    try {
      const response = await fetch('https://api.aureweb.com/api/aula/cursos/', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setCursos(data);
      }
    } catch (error) {
      console.error('Error cargando cursos:', error);
    }
  };

  const loadModulos = async () => {
    try {
      const response = await fetch('https://api.aureweb.com/api/aula/modulos/', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setModulos(data);
      }
    } catch (error) {
      console.error('Error cargando módulos:', error);
    }
  };

  const loadRecursos = async () => {
    try {
      // Los recursos son públicos
      const response = await fetch('https://api.aureweb.com/api/recursos/', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setRecursos(data);
      }
    } catch (error) {
      console.error('Error cargando recursos:', error);
    }
  };

  const loadMisCursos = async () => {
    try {
      const response = await fetch('https://api.aureweb.com/api/aula/cursos/mis_cursos/', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setMisCursos(Array.isArray(data) ? data : [data]);
      }
    } catch (error) {
      console.error('Error cargando mis cursos:', error);
    }
  };

  const inscribirseACurso = async (cursoId) => {
    setLoading(true);
    try {
      const response = await fetch(`https://api.aureweb.com/api/aula/cursos/${cursoId}/inscribir/`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({})
      });
      
      if (response.ok) {
        await loadMisCursos();
        alert('Te has inscrito exitosamente al curso');
        setActiveTab('mis_cursos');
      }
    } catch (error) {
      console.error('Error inscribiéndose:', error);
      alert('Error al inscribirse al curso');
    }
    setLoading(false);
  };

  const handlePreview = (item, type) => {
    setPreviewItem(item);
    setPreviewType(type);
    setShowPreview(true);
  };

  const closePreview = () => {
    setShowPreview(false);
    setPreviewItem(null);
    setPreviewType(null);
  };

  const getCursoName = (cursoId) => {
    if (!cursoId) return 'Curso no especificado';
    const curso = cursos.find(c => c.id === cursoId);
    return curso ? curso.titulo : `Curso ${cursoId}`;
  };

  const getTipoIcon = (tipo) => {
    switch (tipo) {
      case 'VIDEO': return '🎥';
      case 'PDF': return '📄';
      case 'TEXTO': return '📝';
      case 'QUIZ': return '❓';
      default: return '📄';
    }
  };

  if (!user) {
    return (
      <div className="auth-required">
        <h2>Acceso Requerido</h2>
        <p>Necesitas iniciar sesión como estudiante para ver los contenidos.</p>
      </div>
    );
  }

  return (
    <div className="estudiante-viewer-enhanced">
      <style>{`
        .estudiante-viewer-enhanced {
          font-family: var(--font-secondary);
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
        }

        .tabs-container {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          border-bottom: 2px solid #e0e0e0;
        }

        .tab-button {
          padding: 1rem 2rem;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 1rem;
          color: #666;
          border-bottom: 3px solid transparent;
          transition: all 0.3s ease;
          font-family: var(--font-secondary);
          font-weight: 600;
        }

        .tab-button.active {
          color: var(--primary-green);
          border-bottom-color: var(--primary-green);
        }

        .content-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 2rem;
        }

        .item-card {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          transition: all 0.3s ease;
          border-left: 4px solid var(--accent-gold);
          position: relative;
        }

        .item-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.15);
        }

        .item-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .item-card h3 {
          color: var(--primary-green);
          margin: 0 0 0.5rem 0;
          font-family: var(--font-primary);
        }

        .item-type {
          background: var(--secondary-green);
          color: var(--primary-green);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .item-card p {
          color: var(--neutral-dark);
          line-height: 1.6;
          margin: 0 0 1.5rem 0;
        }

        .item-actions {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .btn-primary {
          background: var(--accent-gold);
          color: var(--primary-green);
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          font-family: var(--font-secondary);
        }

        .btn-primary:hover {
          background: #ffb300;
          transform: translateY(-1px);
        }

        .btn-preview {
          background: var(--secondary-green);
          color: var(--primary-green);
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          font-family: var(--font-secondary);
        }

        .btn-preview:hover {
          background: #90c695;
        }

        .item-meta {
          font-size: 0.9rem;
          color: #666;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #e0e0e0;
        }

        .inscrito-badge {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: #28a745;
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .curso-info {
          background: #f0f8ff;
          border: 1px solid #b3d9ff;
          border-radius: 6px;
          padding: 0.75rem;
          margin: 0.5rem 0;
          font-size: 0.9rem;
          color: #1565c0;
        }

        .loading {
          text-align: center;
          padding: 2rem;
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

        @media (max-width: 768px) {
          .estudiante-viewer-enhanced {
            padding: 1rem;
          }

          .content-grid {
            grid-template-columns: 1fr;
          }

          .tabs-container {
            overflow-x: auto;
            padding-bottom: 0.5rem;
          }

          .tab-button {
            flex-shrink: 0;
            padding: 0.75rem 1rem;
          }
        }
      `}</style>

      <div className="tabs-container">
        <button
          className={`tab-button ${activeTab === 'cursos' ? 'active' : ''}`}
          onClick={() => setActiveTab('cursos')}
        >
          Cursos Disponibles
        </button>
        <button
          className={`tab-button ${activeTab === 'modulos' ? 'active' : ''}`}
          onClick={() => setActiveTab('modulos')}
        >
          Módulos Disponibles
        </button>
        <button
          className={`tab-button ${activeTab === 'recursos' ? 'active' : ''}`}
          onClick={() => setActiveTab('recursos')}
        >
          Recursos Públicos
        </button>
        <button
          className={`tab-button ${activeTab === 'mis_cursos' ? 'active' : ''}`}
          onClick={() => setActiveTab('mis_cursos')}
        >
          Mis Cursos ({misCursos.length})
        </button>
      </div>

      {loading && (
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Cargando...</p>
        </div>
      )}

      {/* Tab Cursos Disponibles */}
      {activeTab === 'cursos' && !loading && (
        <div className="content-grid">
          {cursos.map(curso => {
            const yaInscrito = misCursos.some(mc => mc.id === curso.id);
            return (
              <div key={curso.id} className="item-card">
                {yaInscrito && <div className="inscrito-badge">Inscrito</div>}
                
                <div className="item-header">
                  <div>
                    <h3>{curso.titulo}</h3>
                    <span className="item-type">CURSO</span>
                  </div>
                </div>
                
                <p>{curso.descripcion}</p>
                
                <div className="item-meta">
                  {curso.duracion_estimada && <p>Duración: {curso.duracion_estimada} minutos</p>}
                  {curso.nivel && <p>Nivel: {curso.nivel}</p>}
                  <p>Creado: {new Date(curso.created_at).toLocaleDateString()}</p>
                </div>

                <div className="item-actions">
                  <button 
                    className="btn-preview"
                    onClick={() => handlePreview(curso, 'curso')}
                  >
                    Vista Previa
                  </button>
                  <button 
                    className="btn-primary"
                    onClick={() => inscribirseACurso(curso.id)}
                    disabled={loading || yaInscrito}
                  >
                    {yaInscrito ? 'Ya Inscrito' : 'Inscribirse'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab Módulos Disponibles */}
      {activeTab === 'modulos' && !loading && (
        <div className="content-grid">
          {modulos.map(modulo => (
            <div key={modulo.id} className="item-card">
              <div className="item-header">
                <div>
                  <h3>{modulo.titulo}</h3>
                  <span className="item-type">MÓDULO</span>
                </div>
              </div>
              
              <p>{modulo.descripcion}</p>
              
              <div className="curso-info">
                Pertenece al curso: <strong>{getCursoName(modulo.curso)}</strong>
              </div>
              
              <div className="item-meta">
                <p>Orden: {modulo.orden}</p>
                <p>Contenidos: {modulo.contenidos?.length || 0}</p>
              </div>

              <div className="item-actions">
                <button 
                  className="btn-preview"
                  onClick={() => handlePreview(modulo, 'modulo')}
                >
                  Vista Previa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab Recursos Públicos */}
      {activeTab === 'recursos' && !loading && (
        <div className="content-grid">
          {recursos.map(recurso => (
            <div key={recurso.id} className="item-card">
              <div className="item-header">
                <div>
                  <h3>{recurso.titulo}</h3>
                  <span className="item-type">{recurso.tipo}</span>
                </div>
                <div style={{fontSize: '2rem'}}>
                  {getTipoIcon(recurso.tipo)}
                </div>
              </div>
              
              <p>{recurso.descripcion}</p>
              
              <div className="item-meta">
                {recurso.autor && <p>Autor: {recurso.autor}</p>}
                {recurso.tags && <p>Tags: {recurso.tags}</p>}
                <p>Creado: {new Date(recurso.fecha_creacion).toLocaleDateString()}</p>
              </div>

              <div className="item-actions">
                <button 
                  className="btn-preview"
                  onClick={() => handlePreview(recurso, 'recurso')}
                >
                  Vista Previa
                </button>
                {recurso.archivo_url && (
                  <button 
                    className="btn-primary"
                    onClick={() => window.open(recurso.archivo_url, '_blank')}
                  >
                    Abrir {recurso.tipo}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab Mis Cursos */}
      {activeTab === 'mis_cursos' && !loading && (
        <div className="content-grid">
          {misCursos.map(curso => (
            <div key={curso.id} className="item-card">
              <div className="item-header">
                <div>
                  <h3>{curso.titulo}</h3>
                  <span className="item-type">MI CURSO</span>
                </div>
              </div>
              
              <p>{curso.descripcion}</p>
              
              <div className="item-meta">
                <p>Inscrito: {new Date(curso.created_at).toLocaleDateString()}</p>
                {curso.progreso && <p>Progreso: {Object.keys(curso.progreso).length} contenidos vistos</p>}
              </div>

              <div className="item-actions">
                <button 
                  className="btn-preview"
                  onClick={() => handlePreview(curso, 'curso')}
                >
                  Vista Previa
                </button>
                <button 
                  className="btn-primary"
                  onClick={() => {
                    // Aquí podrías navegar al curso completo o abrir vista detallada
                    alert(`Continuando con curso: ${curso.titulo}`);
                  }}
                >
                  Continuar Curso
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty States */}
      {!loading && (
        <>
          {activeTab === 'cursos' && cursos.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">🎓</div>
              <h3>No hay cursos disponibles</h3>
              <p>Los administradores pueden agregar cursos desde el panel de administración.</p>
            </div>
          )}
          
          {activeTab === 'modulos' && modulos.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">📖</div>
              <h3>No hay módulos disponibles</h3>
              <p>Los módulos aparecerán aquí una vez que los administradores los creen.</p>
            </div>
          )}
          
          {activeTab === 'recursos' && recursos.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">📚</div>
              <h3>No hay recursos disponibles</h3>
              <p>Los recursos públicos aparecerán aquí una vez que se agreguen.</p>
            </div>
          )}
          
          {activeTab === 'mis_cursos' && misCursos.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">📚</div>
              <h3>No tienes cursos inscritos</h3>
              <p>Ve a "Cursos Disponibles" para inscribirte a un curso.</p>
            </div>
          )}
        </>
      )}

      {/* Modal de Vista Previa */}
      {showPreview && (
        <VistaPreviaModal
          isOpen={showPreview}
          onClose={closePreview}
          tipo={previewType}
          item={previewItem}
          mostrarBotonInscripcion={previewType === 'curso' && !misCursos.some(mc => mc.id === previewItem?.id)}
          onInscribirse={inscribirseACurso}
        />
      )}
    </div>
  );
};

export default EstudianteViewerEnhanced;