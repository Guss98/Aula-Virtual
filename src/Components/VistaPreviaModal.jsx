import React, { useState, useEffect } from 'react';

const VistaPreviaModal = ({ isOpen, onClose, tipo, item, mostrarBotonInscripcion = false, onInscribirse, isAdmin = false }) => {
  const [contenidoDetallado, setContenidoDetallado] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeModulo, setActiveModulo] = useState(null);

  useEffect(() => {
    if (isOpen && item) {
      loadDetallesCompletos();
    }
  }, [isOpen, item]);

  const loadDetallesCompletos = async () => {
    setLoading(true);
    try {
      let detalles = { ...item };

      if (tipo === 'curso') {
        // Cargar módulos del curso
        const modulosResponse = await fetch('https://api.aureweb.com/api/aula/modulos/', {
          credentials: 'include'
        });
        if (modulosResponse.ok) {
          const allModulos = await modulosResponse.json();
          const modulosCurso = allModulos.filter(m => m.curso === item.id);
          
          // Para cada módulo, cargar sus contenidos
          for (let modulo of modulosCurso) {
            const contenidosResponse = await fetch('https://api.aureweb.com/api/aula/contenidos/', {
              credentials: 'include'
            });
            if (contenidosResponse.ok) {
              const allContenidos = await contenidosResponse.json();
              modulo.contenidos = allContenidos.filter(c => c.modulo === modulo.id)
                .sort((a, b) => a.orden - b.orden);
            }
          }
          
          detalles.modulos = modulosCurso.sort((a, b) => a.orden - b.orden);
        }
      } else if (tipo === 'modulo') {
        // Cargar contenidos del módulo
        const contenidosResponse = await fetch('https://api.aureweb.com/api/aula/contenidos/', {
          credentials: 'include'
        });
        if (contenidosResponse.ok) {
          const allContenidos = await contenidosResponse.json();
          detalles.contenidos = allContenidos.filter(c => c.modulo === item.id)
            .sort((a, b) => a.orden - b.orden);
        }

        // Si es admin, cargar info del curso
        if (isAdmin) {
          const cursosResponse = await fetch('https://api.aureweb.com/api/aula/cursos/', {
            credentials: 'include'
          });
          if (cursosResponse.ok) {
            const allCursos = await cursosResponse.json();
            const curso = allCursos.find(c => c.id === item.curso);
            if (curso) {
              detalles.cursoInfo = curso;
            }
          }
        }
      }

      setContenidoDetallado(detalles);
    } catch (error) {
      console.error('Error cargando detalles:', error);
    }
    setLoading(false);
  };

  const getTipoIcon = (tipo) => {
    switch (tipo) {
      case 'curso': return '🎓';
      case 'modulo': return '📖';
      case 'contenido': return '📝';
      case 'recurso': return '📚';
      default: return '📄';
    }
  };

  const getContenidoTipoIcon = (tipoContenido) => {
    switch (tipoContenido) {
      case 'VIDEO': return '🎥';
      case 'PDF': return '📄';
      case 'TEXTO': return '📝';
      case 'QUIZ': return '❓';
      default: return '📄';
    }
  };

  const calcularDuracionTotal = (modulos) => {
    let totalMinutos = 0;
    modulos?.forEach(modulo => {
      modulo.contenidos?.forEach(contenido => {
        // Estimar duración por tipo de contenido
        switch (contenido.tipo) {
          case 'VIDEO': totalMinutos += 15; break;
          case 'PDF': totalMinutos += 10; break;
          case 'TEXTO': totalMinutos += 5; break;
          case 'QUIZ': totalMinutos += 8; break;
          default: totalMinutos += 5;
        }
      });
    });
    return totalMinutos;
  };

  const toggleModulo = (moduloId) => {
    setActiveModulo(activeModulo === moduloId ? null : moduloId);
  };

  const renderPreviewContenido = (contenido) => (
    <div key={contenido.id} className="contenido-preview-item">
      <div className="contenido-preview-header">
        <span className="contenido-icon">{getContenidoTipoIcon(contenido.tipo)}</span>
        <div className="contenido-info">
          <h5>{contenido.titulo}</h5>
          <span className="contenido-tipo-badge">{contenido.tipo}</span>
          <span className="contenido-orden">Orden: {contenido.orden}</span>
        </div>
      </div>
      
      {contenido.tipo === 'VIDEO' && contenido.url && (
        <div className="contenido-preview-details">
          <p><strong>Video educativo</strong></p>
          <small>URL: {contenido.url.substring(0, 50)}...</small>
          {contenido.texto && <p className="contenido-description">{contenido.texto}</p>}
        </div>
      )}
      
      {contenido.tipo === 'PDF' && (
        <div className="contenido-preview-details">
          <p><strong>Documento PDF</strong></p>
          {contenido.archivo_pdf_url && (
            <a href={contenido.archivo_pdf_url} target="_blank" rel="noopener noreferrer" className="preview-link">
              Ver PDF
            </a>
          )}
          {contenido.texto && <p className="contenido-description">{contenido.texto}</p>}
        </div>
      )}
      
      {contenido.tipo === 'TEXTO' && contenido.texto && (
        <div className="contenido-preview-details">
          <p><strong>Artículo de texto</strong></p>
          <p className="contenido-description">{contenido.texto.substring(0, 200)}...</p>
        </div>
      )}
      
      {contenido.tipo === 'QUIZ' && contenido.meta && (
        <div className="contenido-preview-details">
          <p><strong>Quiz interactivo</strong></p>
          {typeof contenido.meta === 'object' && contenido.meta.preguntas && (
            <div>
              <small>
                {contenido.meta.preguntas.length} preguntas | 
                Puntaje mínimo: {contenido.meta.puntaje_minimo || 70}%
              </small>
              {isAdmin && contenido.meta.preguntas.length > 0 && (
                <div className="quiz-preview">
                  <p><strong>Preguntas de ejemplo:</strong></p>
                  {contenido.meta.preguntas.slice(0, 2).map((pregunta, idx) => (
                    <div key={idx} className="pregunta-preview">
                      <small>• {pregunta.texto}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="vista-previa-modal">
      <style>{`
        .vista-previa-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
          font-family: var(--font-secondary);
        }

        .vista-previa-content {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          max-width: 900px;
          max-height: 90vh;
          overflow-y: auto;
          width: 100%;
          position: relative;
        }

        .vista-previa-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #e0e0e0;
        }

        .vista-previa-title {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .tipo-icon {
          font-size: 2rem;
          background: var(--neutral-light);
          padding: 0.5rem;
          border-radius: 8px;
        }

        .titulo-info h2 {
          color: var(--primary-green);
          margin: 0 0 0.5rem 0;
          font-family: var(--font-primary);
        }

        .tipo-badge {
          background: var(--secondary-green);
          color: var(--primary-green);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 6px;
          transition: background 0.3s ease;
        }

        .close-btn:hover {
          background: #f0f0f0;
        }

        .vista-previa-body {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .info-section {
          background: #f9f9f9;
          padding: 1.5rem;
          border-radius: 8px;
        }

        .info-section h3 {
          color: var(--primary-green);
          margin: 0 0 1rem 0;
          font-family: var(--font-primary);
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin: 1rem 0;
        }

        .info-item {
          text-align: center;
          padding: 1rem;
          background: white;
          border-radius: 6px;
        }

        .info-number {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--primary-green);
          margin: 0;
        }

        .info-label {
          font-size: 0.9rem;
          color: #666;
          margin: 0.25rem 0 0 0;
        }

        .modulos-preview {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .modulo-preview-item {
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          overflow: hidden;
        }

        .modulo-preview-header {
          background: var(--neutral-light);
          padding: 1rem 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          cursor: pointer;
        }

        .modulo-preview-header:hover {
          background: #e8e8e8;
        }

        .modulo-preview-header.active {
          background: var(--secondary-green);
        }

        .modulo-preview-title {
          font-weight: 600;
          color: var(--primary-green);
          margin: 0;
        }

        .contenidos-count {
          background: var(--accent-gold);
          color: var(--primary-green);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .modulo-preview-content {
          padding: 1rem 1.5rem;
          background: white;
        }

        .contenidos-preview {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: 1rem;
        }

        .contenido-preview-item {
          background: #fafafa;
          padding: 1rem;
          border-radius: 6px;
          border: 1px solid #e0e0e0;
        }

        .contenido-preview-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 0.5rem;
        }

        .contenido-icon {
          font-size: 1.2rem;
        }

        .contenido-info {
          flex: 1;
        }

        .contenido-preview-header h5 {
          color: var(--primary-green);
          margin: 0;
          font-family: var(--font-primary);
        }

        .contenido-tipo-badge {
          background: var(--secondary-green);
          color: var(--primary-green);
          padding: 0.2rem 0.5rem;
          border-radius: 12px;
          font-size: 0.7rem;
          font-weight: 600;
          margin-right: 0.5rem;
        }

        .contenido-orden {
          background: var(--neutral-light);
          color: var(--neutral-dark);
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          font-size: 0.7rem;
          font-weight: 600;
        }

        .contenido-preview-details {
          font-size: 0.9rem;
          color: #666;
        }

        .contenido-preview-details p {
          margin: 0.5rem 0;
        }

        .contenido-preview-details small {
          color: #999;
          font-style: italic;
        }

        .contenido-description {
          background: white;
          padding: 0.75rem;
          border-radius: 4px;
          border-left: 4px solid var(--accent-gold);
          margin: 0.5rem 0;
          line-height: 1.4;
        }

        .preview-link {
          color: var(--accent-gold);
          text-decoration: none;
          font-weight: 600;
        }

        .preview-link:hover {
          text-decoration: underline;
        }

        .quiz-preview {
          background: white;
          padding: 0.75rem;
          border-radius: 4px;
          margin-top: 0.5rem;
        }

        .pregunta-preview {
          margin: 0.25rem 0;
          font-style: italic;
        }

        .vista-previa-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 2rem;
          padding-top: 1rem;
          border-top: 2px solid #e0e0e0;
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
        }

        .btn-primary:hover {
          background: #ffb300;
          transform: translateY(-1px);
        }

        .btn-secondary {
          background: var(--secondary-green);
          color: var(--primary-green);
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .loading-spinner {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 3rem;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--neutral-light);
          border-radius: 50%;
          border-top-color: var(--primary-green);
          animation: spin 1s ease-in-out infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .admin-info {
          background: #fff3cd;
          border: 1px solid #ffeaa7;
          border-radius: 6px;
          padding: 1rem;
          margin-bottom: 1rem;
          font-size: 0.9rem;
        }

        .curso-reference {
          background: #e3f2fd;
          border: 1px solid #90caf9;
          border-radius: 6px;
          padding: 1rem;
          margin-bottom: 1rem;
        }

        @media (max-width: 768px) {
          .vista-previa-content {
            padding: 1rem;
            margin: 0.5rem;
          }

          .info-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .vista-previa-actions {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="vista-previa-content" onClick={e => e.stopPropagation()}>
        <div className="vista-previa-header">
          <div className="vista-previa-title">
            <div className="tipo-icon">{getTipoIcon(tipo)}</div>
            <div className="titulo-info">
              <h2>{item?.titulo || item?.nombre}</h2>
              <span className="tipo-badge">{tipo.toUpperCase()}</span>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        ) : (
          <div className="vista-previa-body">
            {/* Información básica */}
            <div className="info-section">
              <h3>Información General</h3>
              {isAdmin && (
                <div className="admin-info">
                  <strong>Vista de administrador:</strong> Puedes ver todos los detalles técnicos y contenido completo.
                </div>
              )}
              <p>{item?.descripcion}</p>
              
              {contenidoDetallado && (
                <div className="info-grid">
                  {tipo === 'curso' && (
                    <>
                      <div className="info-item">
                        <h4 className="info-number">{contenidoDetallado.modulos?.length || 0}</h4>
                        <p className="info-label">Módulos</p>
                      </div>
                      <div className="info-item">
                        <h4 className="info-number">
                          {contenidoDetallado.modulos?.reduce((total, mod) => total + (mod.contenidos?.length || 0), 0) || 0}
                        </h4>
                        <p className="info-label">Contenidos</p>
                      </div>
                      <div className="info-item">
                        <h4 className="info-number">{Math.round(calcularDuracionTotal(contenidoDetallado.modulos) / 60)}h</h4>
                        <p className="info-label">Duración Est.</p>
                      </div>
                      <div className="info-item">
                        <h4 className="info-number">{item?.nivel || 'BASICO'}</h4>
                        <p className="info-label">Nivel</p>
                      </div>
                    </>
                  )}
                  
                  {tipo === 'modulo' && (
                    <>
                      <div className="info-item">
                        <h4 className="info-number">{contenidoDetallado.contenidos?.length || 0}</h4>
                        <p className="info-label">Contenidos</p>
                      </div>
                      <div className="info-item">
                        <h4 className="info-number">{item?.orden}</h4>
                        <p className="info-label">Orden</p>
                      </div>
                      {contenidoDetallado.cursoInfo && (
                        <div className="info-item">
                          <h4 className="info-number">ID {contenidoDetallado.cursoInfo.id}</h4>
                          <p className="info-label">Curso</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* Referencia al curso para módulos */}
              {tipo === 'modulo' && contenidoDetallado?.cursoInfo && (
                <div className="curso-reference">
                  <h4>Pertenece al curso:</h4>
                  <p><strong>{contenidoDetallado.cursoInfo.titulo}</strong></p>
                  <p>{contenidoDetallado.cursoInfo.descripcion}</p>
                </div>
              )}
            </div>

            {/* Contenido detallado */}
            {tipo === 'curso' && contenidoDetallado?.modulos && (
              <div className="info-section">
                <h3>Módulos del Curso</h3>
                <div className="modulos-preview">
                  {contenidoDetallado.modulos.map(modulo => (
                    <div key={modulo.id} className="modulo-preview-item">
                      <div 
                        className={`modulo-preview-header ${activeModulo === modulo.id ? 'active' : ''}`}
                        onClick={() => toggleModulo(modulo.id)}
                      >
                        <h4 className="modulo-preview-title">{modulo.titulo}</h4>
                        <span className="contenidos-count">
                          {modulo.contenidos?.length || 0} contenidos
                        </span>
                      </div>
                      
                      {activeModulo === modulo.id && (
                        <div className="modulo-preview-content">
                          <p>{modulo.descripcion}</p>
                          <p><strong>Orden en el curso:</strong> {modulo.orden}</p>
                          
                          {modulo.contenidos && modulo.contenidos.length > 0 && (
                            <div className="contenidos-preview">
                              {modulo.contenidos.map(renderPreviewContenido)}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tipo === 'modulo' && contenidoDetallado?.contenidos && (
              <div className="info-section">
                <h3>Contenidos del Módulo</h3>
                <div className="contenidos-preview">
                  {contenidoDetallado.contenidos.map(renderPreviewContenido)}
                </div>
              </div>
            )}

            {tipo === 'contenido' && (
              <div className="info-section">
                <h3>Detalles del Contenido</h3>
                {renderPreviewContenido(item)}
              </div>
            )}

            {tipo === 'recurso' && (
              <div className="info-section">
                <h3>Detalles del Recurso</h3>
                <div className="contenido-preview-item">
                  <div className="contenido-preview-header">
                    <span className="contenido-icon">{getContenidoTipoIcon(item.tipo)}</span>
                    <div className="contenido-info">
                      <h5>{item.titulo}</h5>
                      <span className="contenido-tipo-badge">{item.tipo}</span>
                    </div>
                  </div>
                  <div className="contenido-preview-details">
                    <p>{item.descripcion}</p>
                    {item.autor && <p><strong>Autor:</strong> {item.autor}</p>}
                    {item.tags && <p><strong>Tags:</strong> {item.tags}</p>}
                    {item.contenido_texto && (
                      <div className="contenido-description">
                        {item.contenido_texto.substring(0, 300)}
                        {item.contenido_texto.length > 300 && '...'}
                      </div>
                    )}
                    {item.archivo_url && (
                      <p>
                        <a href={item.archivo_url} target="_blank" rel="noopener noreferrer" className="preview-link">
                          Ver {item.tipo}
                        </a>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="vista-previa-actions">
          <button className="btn-secondary" onClick={onClose}>
            Cerrar
          </button>
          {mostrarBotonInscripcion && tipo === 'curso' && (
            <button className="btn-primary" onClick={() => onInscribirse(item.id)}>
              Inscribirse al Curso
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default VistaPreviaModal;