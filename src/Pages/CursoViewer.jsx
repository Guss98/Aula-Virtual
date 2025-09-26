import React, { useState, useEffect } from 'react';
import { useAuth } from '../Context/AuthContext';
import axios from '../AxiosInstance';

const CursoViewer = () => {
  const [cursos, setCursos] = useState([]);
  const [misCursos, setMisCursos] = useState([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState(null);
  const [modulosDelCurso, setModulosDelCurso] = useState([]);
  const [contenidoActivo, setContenidoActivo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('disponibles');
  const [quizActivo, setQuizActivo] = useState(null);
  const [respuestasQuiz, setRespuestasQuiz] = useState({});
  const [resultadoQuiz, setResultadoQuiz] = useState(null);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadCursos();
      loadMisCursos();
    }
  }, [user]);

  const loadCursos = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/aula/cursos/');
      setCursos(response.data);
    } catch (error) {
      console.error('Error cargando cursos:', error);
    }
    setLoading(false);
  };

  const loadMisCursos = async () => {
    try {
      const response = await axios.get('/api/aula/cursos/mis_cursos/');
      setMisCursos(Array.isArray(response.data) ? response.data : [response.data]);
    } catch (error) {
      console.error('Error cargando mis cursos:', error);
    }
  };

  const loadModulosDelCurso = async (cursoId) => {
    setLoading(true);
    try {
      const response = await axios.get('/api/aula/modulos/');
      const modulosFiltrados = response.data.filter(modulo => modulo.curso === cursoId);
      // Ordenar módulos por orden
      modulosFiltrados.sort((a, b) => a.orden - b.orden);
      setModulosDelCurso(modulosFiltrados);
    } catch (error) {
      console.error('Error cargando módulos:', error);
    }
    setLoading(false);
  };

  const inscribirseACurso = async (cursoId) => {
    setLoading(true);
    try {
      await axios.post(`/api/aula/cursos/${cursoId}/inscribir/`);
      await loadMisCursos();
      alert('¡Te has inscrito al curso exitosamente!');
    } catch (error) {
      console.error('Error inscribiéndose al curso:', error);
      alert('Error al inscribirse al curso');
    }
    setLoading(false);
  };

  const verCurso = async (curso) => {
    setCursoSeleccionado(curso);
    await loadModulosDelCurso(curso.id);
  };

  const completarContenido = async (contenidoId) => {
    try {
      await axios.post(`/api/aula/contenidos/${contenidoId}/completar/`);
      alert('¡Contenido completado!');
      // Recargar módulos para actualizar progreso
      if (cursoSeleccionado) {
        await loadModulosDelCurso(cursoSeleccionado.id);
      }
    } catch (error) {
      console.error('Error completando contenido:', error);
    }
  };

  const iniciarQuiz = (contenido) => {
    setQuizActivo(contenido);
    setRespuestasQuiz({});
    setResultadoQuiz(null);
  };

  const manejarRespuestaQuiz = (preguntaId, respuesta) => {
    setRespuestasQuiz(prev => ({
      ...prev,
      [preguntaId]: respuesta
    }));
  };

  const enviarQuiz = async () => {
    if (!quizActivo) return;
    
    setLoading(true);
    try {
      const response = await axios.post(`/api/aula/contenidos/${quizActivo.id}/responder_quiz/`, {
        respuestas: respuestasQuiz
      });
      setResultadoQuiz(response.data);
    } catch (error) {
      console.error('Error enviando quiz:', error);
      alert('Error al enviar el quiz');
    }
    setLoading(false);
  };

  const cerrarQuiz = () => {
    setQuizActivo(null);
    setRespuestasQuiz({});
    setResultadoQuiz(null);
    // Recargar módulos para actualizar progreso si el quiz fue aprobado
    if (resultadoQuiz?.aprobado && cursoSeleccionado) {
      loadModulosDelCurso(cursoSeleccionado.id);
    }
  };

  const renderContenido = (contenido) => {
    switch (contenido.tipo) {
      case 'VIDEO':
        return (
          <div className="contenido-video">
            {contenido.url && (
              <iframe
                width="100%"
                height="315"
                src={contenido.url.includes('youtube.com') || contenido.url.includes('youtu.be') 
                  ? contenido.url.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')
                  : contenido.url}
                title={contenido.titulo}
                frameBorder="0"
                allowFullScreen
              />
            )}
            <p>{contenido.texto}</p>
          </div>
        );
      
      case 'PDF':
        return (
          <div className="contenido-pdf">
            {contenido.archivo_pdf_url && (
              <a href={contenido.archivo_pdf_url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Ver PDF
              </a>
            )}
            <p>{contenido.texto}</p>
          </div>
        );
      
      case 'TEXTO':
        return (
          <div className="contenido-texto">
            <div dangerouslySetInnerHTML={{ __html: contenido.texto.replace(/\n/g, '<br>') }} />
          </div>
        );
      
      case 'QUIZ':
        return (
          <div className="contenido-quiz">
            <h4>Quiz: {contenido.titulo}</h4>
            <p>{contenido.texto}</p>
            <button className="btn-primary" onClick={() => iniciarQuiz(contenido)}>
              Realizar Quiz
            </button>
          </div>
        );
      
      default:
        return <p>{contenido.texto}</p>;
    }
  };

  if (!user) {
    return (
      <div className="curso-viewer">
        <div className="auth-required">
          <h2>Acceso Restringido</h2>
          <p>Necesitas iniciar sesión como estudiante para ver los cursos.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="curso-viewer">
      <style>{`
        .curso-viewer {
          font-family: var(--font-secondary);
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
        }

        .curso-tabs {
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

        .cursos-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 2rem;
          margin-bottom: 2rem;
        }

        .curso-card {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          transition: all 0.3s ease;
          border-left: 4px solid var(--accent-gold);
        }

        .curso-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.15);
        }

        .curso-card h3 {
          color: var(--primary-green);
          margin: 0 0 1rem 0;
          font-family: var(--font-primary);
          font-size: 1.3rem;
        }

        .curso-card p {
          color: var(--neutral-dark);
          line-height: 1.6;
          margin: 0 0 1.5rem 0;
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
          text-decoration: none;
          display: inline-block;
        }

        .btn-primary:hover {
          background: #ffb300;
          transform: translateY(-1px);
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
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
          font-family: var(--font-secondary);
          margin-right: 1rem;
        }

        .curso-detalle {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }

        .curso-detalle-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #e0e0e0;
        }

        .curso-detalle h2 {
          color: var(--primary-green);
          margin: 0;
          font-family: var(--font-primary);
        }

        .modulos-lista {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .modulo-item {
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          overflow: hidden;
          transition: all 0.3s ease;
        }

        .modulo-header {
          background: var(--neutral-light);
          padding: 1rem 1.5rem;
          cursor: pointer;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .modulo-header:hover {
          background: #e8e8e8;
        }

        .modulo-title {
          font-weight: 600;
          color: var(--primary-green);
          margin: 0;
        }

        .modulo-contenidos {
          padding: 1rem 1.5rem;
          background: white;
        }

        .contenido-item {
          padding: 1rem;
          border: 1px solid #e0e0e0;
          border-radius: 6px;
          margin-bottom: 1rem;
          background: #fafafa;
        }

        .contenido-item h5 {
          color: var(--primary-green);
          margin: 0 0 0.5rem 0;
          font-family: var(--font-primary);
        }

        .contenido-tipo {
          display: inline-block;
          background: var(--secondary-green);
          color: var(--primary-green);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .contenido-video iframe {
          border-radius: 8px;
          margin-bottom: 1rem;
        }

        .contenido-actions {
          margin-top: 1rem;
          display: flex;
          gap: 0.5rem;
        }

        .quiz-modal {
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
        }

        .quiz-content {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          max-width: 700px;
          max-height: 90vh;
          overflow-y: auto;
          width: 100%;
        }

        .quiz-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #e0e0e0;
        }

        .quiz-header h3 {
          color: var(--primary-green);
          margin: 0;
          font-family: var(--font-primary);
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          padding: 0.5rem;
        }

        .pregunta-item {
          background: #f9f9f9;
          padding: 1.5rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
        }

        .pregunta-item h4 {
          color: var(--primary-green);
          margin: 0 0 1rem 0;
        }

        .opciones-lista {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .opcion-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          background: white;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .opcion-item:hover {
          background: rgba(165, 214, 167, 0.1);
        }

        .opcion-item input {
          margin: 0;
        }

        .quiz-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 2rem;
          padding-top: 1rem;
          border-top: 2px solid #e0e0e0;
        }

        .resultado-quiz {
          text-align: center;
          padding: 2rem;
        }

        .resultado-quiz.aprobado {
          background: rgba(76, 175, 80, 0.1);
          border: 2px solid #4caf50;
          border-radius: 8px;
        }

        .resultado-quiz.reprobado {
          background: rgba(244, 67, 54, 0.1);
          border: 2px solid #f44336;
          border-radius: 8px;
        }

        .puntaje {
          font-size: 2rem;
          font-weight: 700;
          margin: 1rem 0;
        }

        .puntaje.aprobado { color: #4caf50; }
        .puntaje.reprobado { color: #f44336; }

        .auth-required {
          text-align: center;
          padding: 4rem 2rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }

        .auth-required h2 {
          color: var(--primary-green);
          margin-bottom: 1rem;
          font-family: var(--font-primary);
        }

        .loading {
          text-align: center;
          padding: 2rem;
          color: var(--neutral-dark);
        }

        @media (max-width: 768px) {
          .curso-viewer {
            padding: 1rem;
          }

          .cursos-grid {
            grid-template-columns: 1fr;
          }

          .curso-detalle-header {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }

          .quiz-content {
            padding: 1rem;
          }
        }
      `}</style>

      {!cursoSeleccionado ? (
        <>
          <div className="curso-tabs">
            <button
              className={`tab-button ${activeTab === 'disponibles' ? 'active' : ''}`}
              onClick={() => setActiveTab('disponibles')}
            >
              Cursos Disponibles
            </button>
            <button
              className={`tab-button ${activeTab === 'inscrito' ? 'active' : ''}`}
              onClick={() => setActiveTab('inscrito')}
            >
              Mis Cursos
            </button>
          </div>

          {loading && <div className="loading">Cargando cursos...</div>}

          {activeTab === 'disponibles' && (
            <div className="cursos-grid">
              {cursos.map(curso => (
                <div key={curso.id} className="curso-card">
                  <h3>{curso.titulo}</h3>
                  <p>{curso.descripcion}</p>
                  {curso.imagen_portada && (
                    <img 
                      src={curso.imagen_portada} 
                      alt={curso.titulo}
                      style={{width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem'}}
                    />
                  )}
                  <button 
                    className="btn-primary"
                    onClick={() => inscribirseACurso(curso.id)}
                    disabled={loading}
                  >
                    Inscribirse
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'inscrito' && (
            <div className="cursos-grid">
              {misCursos.map(curso => (
                <div key={curso.id} className="curso-card">
                  <h3>{curso.titulo}</h3>
                  <p>{curso.descripcion}</p>
                  {curso.imagen_portada && (
                    <img 
                      src={curso.imagen_portada} 
                      alt={curso.titulo}
                      style={{width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '1rem'}}
                    />
                  )}
                  <button 
                    className="btn-primary"
                    onClick={() => verCurso(curso)}
                  >
                    Ver Curso
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="curso-detalle">
          <div className="curso-detalle-header">
            <h2>{cursoSeleccionado.titulo}</h2>
            <button 
              className="btn-secondary"
              onClick={() => {
                setCursoSeleccionado(null);
                setModulosDelCurso([]);
                setContenidoActivo(null);
              }}
            >
              Volver a Cursos
            </button>
          </div>

          <p>{cursoSeleccionado.descripcion}</p>

          <div className="modulos-lista">
            {modulosDelCurso.map(modulo => (
              <div key={modulo.id} className="modulo-item">
                <div className="modulo-header">
                  <h4 className="modulo-title">{modulo.titulo || modulo.nombre}</h4>
                  <span>{modulo.contenidos?.length || 0} contenidos</span>
                </div>
                
                <div className="modulo-contenidos">
                  <p>{modulo.descripcion}</p>
                  
                  {modulo.contenidos && modulo.contenidos.length > 0 && (
                    <div>
                      <h5>Contenidos:</h5>
                      {modulo.contenidos
                        .sort((a, b) => a.orden - b.orden)
                        .map(contenido => (
                          <div key={contenido.id} className="contenido-item">
                            <h5>{contenido.titulo}</h5>
                            <span className="contenido-tipo">{contenido.tipo}</span>
                            
                            {contenidoActivo?.id === contenido.id ? (
                              <div>
                                {renderContenido(contenido)}
                                <div className="contenido-actions">
                                  <button 
                                    className="btn-secondary"
                                    onClick={() => setContenidoActivo(null)}
                                  >
                                    Ocultar
                                  </button>
                                  {contenido.tipo !== 'QUIZ' && (
                                    <button 
                                      className="btn-primary"
                                      onClick={() => completarContenido(contenido.id)}
                                    >
                                      Marcar como Completado
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="contenido-actions">
                                <button 
                                  className="btn-primary"
                                  onClick={() => setContenidoActivo(contenido)}
                                >
                                  Ver Contenido
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de Quiz */}
      {quizActivo && (
        <div className="quiz-modal">
          <div className="quiz-content">
            <div className="quiz-header">
              <h3>{quizActivo.titulo}</h3>
              <button className="close-btn" onClick={cerrarQuiz}>×</button>
            </div>

            {!resultadoQuiz ? (
              <>
                <p>{quizActivo.texto}</p>
                
                {quizActivo.meta?.preguntas && quizActivo.meta.preguntas.map(pregunta => (
                  <div key={pregunta.id} className="pregunta-item">
                    <h4>{pregunta.texto}</h4>
                    
                    {pregunta.tipo === 'MULTIPLE_CHOICE' && (
                      <div className="opciones-lista">
                        {pregunta.opciones?.map(opcion => (
                          <label key={opcion.id} className="opcion-item">
                            <input
                              type="radio"
                              name={`pregunta_${pregunta.id}`}
                              value={opcion.id}
                              checked={respuestasQuiz[pregunta.id] === opcion.id}
                              onChange={(e) => manejarRespuestaQuiz(pregunta.id, parseInt(e.target.value))}
                            />
                            <span>{opcion.texto}</span>
                          </label>
                        ))}
                      </div>
                    )}
                    
                    {pregunta.tipo === 'VERDADERO_FALSO' && (
                      <div className="opciones-lista">
                        <label className="opcion-item">
                          <input
                            type="radio"
                            name={`pregunta_${pregunta.id}`}
                            value="true"
                            checked={respuestasQuiz[pregunta.id] === true}
                            onChange={() => manejarRespuestaQuiz(pregunta.id, true)}
                          />
                          <span>Verdadero</span>
                        </label>
                        <label className="opcion-item">
                          <input
                            type="radio"
                            name={`pregunta_${pregunta.id}`}
                            value="false"
                            checked={respuestasQuiz[pregunta.id] === false}
                            onChange={() => manejarRespuestaQuiz(pregunta.id, false)}
                          />
                          <span>Falso</span>
                        </label>
                      </div>
                    )}
                  </div>
                ))}

                <div className="quiz-actions">
                  <button className="btn-secondary" onClick={cerrarQuiz}>
                    Cancelar
                  </button>
                  <button 
                    className="btn-primary" 
                    onClick={enviarQuiz}
                    disabled={loading || Object.keys(respuestasQuiz).length === 0}
                  >
                    {loading ? 'Enviando...' : 'Enviar Respuestas'}
                  </button>
                </div>
              </>
            ) : (
              <div className={`resultado-quiz ${resultadoQuiz.aprobado ? 'aprobado' : 'reprobado'}`}>
                <h3>{resultadoQuiz.mensaje}</h3>
                <div className={`puntaje ${resultadoQuiz.aprobado ? 'aprobado' : 'reprobado'}`}>
                  {resultadoQuiz.puntaje}%
                </div>
                <p>
                  {resultadoQuiz.aprobado 
                    ? '¡Felicitaciones! Has aprobado el quiz.' 
                    : `Necesitas ${quizActivo.meta?.puntaje_minimo || 70}% para aprobar. Puedes intentar nuevamente.`
                  }
                </p>
                <div className="quiz-actions">
                  <button className="btn-primary" onClick={cerrarQuiz}>
                    {resultadoQuiz.aprobado ? 'Continuar' : 'Intentar Nuevamente'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CursoViewer;