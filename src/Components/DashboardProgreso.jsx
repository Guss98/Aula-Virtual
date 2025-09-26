import React, { useState, useEffect } from 'react';
import { useAuth } from '../Context/AuthContext';

const DashboardProgreso = () => {
  const [estadisticas, setEstadisticas] = useState({
    cursosInscritos: 0,
    cursosCompletados: 0,
    contenidosVistos: 0,
    quizzesAprobados: 0,
    tiempoTotal: 0,
    certificados: []
  });
  const [logros, setLogros] = useState([]);
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadEstadisticas();
      loadLogros();
    }
  }, [user]);

  const loadEstadisticas = async () => {
    setLoading(true);
    try {
      // Cargar cursos inscritos
      const cursosResponse = await fetch('https://api.aureweb.com/api/aula/cursos/mis_cursos/', {
        credentials: 'include'
      });
      
      if (cursosResponse.ok) {
        const misCursos = await cursosResponse.json();
        const cursosArray = Array.isArray(misCursos) ? misCursos : [misCursos];
        
        let contenidosVistos = 0;
        let quizzesAprobados = 0;
        let tiempoTotal = 0;
        let cursosCompletados = 0;
        let certificados = [];

        cursosArray.forEach(curso => {
          // Calcular tiempo total
          if (curso.duracion_estimada) {
            tiempoTotal += curso.duracion_estimada;
          }

          // Simular progreso (en producción vendría de la API)
          const progreso = Math.floor(Math.random() * 100);
          if (progreso === 100) {
            cursosCompletados++;
            certificados.push({
              id: curso.id,
              titulo: curso.titulo,
              fechaCompletado: new Date().toISOString(),
              progreso: 100
            });
          }
          
          // Simular contenidos y quizzes
          contenidosVistos += Math.floor(Math.random() * 20);
          quizzesAprobados += Math.floor(Math.random() * 5);
        });

        setEstadisticas({
          cursosInscritos: cursosArray.length,
          cursosCompletados,
          contenidosVistos,
          quizzesAprobados,
          tiempoTotal,
          certificados
        });
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
    setLoading(false);
  };

  const loadLogros = () => {
    // Sistema de logros basado en estadísticas
    const nuevosLogros = [];

    if (estadisticas.cursosInscritos >= 1) {
      nuevosLogros.push({
        id: 'primer_curso',
        titulo: 'Primer Paso',
        descripcion: 'Te inscribiste a tu primer curso',
        icono: '🎯',
        desbloqueado: true,
        fecha: new Date().toLocaleDateString()
      });
    }

    if (estadisticas.cursosCompletados >= 1) {
      nuevosLogros.push({
        id: 'primer_completado',
        titulo: 'Finalizador',
        descripcion: 'Completaste tu primer curso',
        icono: '🏆',
        desbloqueado: true,
        fecha: new Date().toLocaleDateString()
      });
    }

    if (estadisticas.quizzesAprobados >= 5) {
      nuevosLogros.push({
        id: 'quiz_master',
        titulo: 'Quiz Master',
        descripcion: 'Aprobaste 5 quizzes',
        icono: '🧠',
        desbloqueado: true,
        fecha: new Date().toLocaleDateString()
      });
    }

    if (estadisticas.contenidosVistos >= 10) {
      nuevosLogros.push({
        id: 'explorador',
        titulo: 'Explorador',
        descripcion: 'Viste 10 contenidos educativos',
        icono: '🔍',
        desbloqueado: true,
        fecha: new Date().toLocaleDateString()
      });
    }

    if (estadisticas.cursosCompletados >= 3) {
      nuevosLogros.push({
        id: 'dedicado',
        titulo: 'Estudiante Dedicado',
        descripcion: 'Completaste 3 cursos',
        icono: '📚',
        desbloqueado: true,
        fecha: new Date().toLocaleDateString()
      });
    }

    // Logros no desbloqueados
    if (estadisticas.cursosCompletados < 5) {
      nuevosLogros.push({
        id: 'experto',
        titulo: 'Experto',
        descripcion: 'Completa 5 cursos',
        icono: '🎓',
        desbloqueado: false,
        progreso: `${estadisticas.cursosCompletados}/5`
      });
    }

    setLogros(nuevosLogros);
  };

  useEffect(() => {
    loadLogros();
  }, [estadisticas]);

  const generarCertificado = (curso) => {
    // En una implementación real, esto generaría un PDF
    alert(`Certificado de ${curso.titulo} generado. En producción se descargaría un PDF.`);
  };

  const compartirLogro = (logro) => {
    if (navigator.share) {
      navigator.share({
        title: `Logro desbloqueado: ${logro.titulo}`,
        text: `¡Acabo de desbloquear "${logro.titulo}" en Cuyo Sostenible Aula! ${logro.descripcion}`,
        url: window.location.href
      });
    } else {
      // Fallback para navegadores que no soportan Web Share API
      const texto = `¡Acabo de desbloquear "${logro.titulo}" en Cuyo Sostenible Aula! ${logro.descripcion}`;
      navigator.clipboard.writeText(texto);
      alert('Texto copiado al portapapeles para compartir');
    }
  };

  if (!user) {
    return (
      <div className="auth-required">
        <h2>Acceso Requerido</h2>
        <p>Necesitas iniciar sesión para ver tu progreso.</p>
      </div>
    );
  }

  return (
    <div className="dashboard-progreso">
      <style>{`
        .dashboard-progreso {
          font-family: var(--font-secondary);
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
        }

        .dashboard-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .dashboard-header h1 {
          font-family: var(--font-primary);
          color: var(--primary-green);
          margin-bottom: 0.5rem;
          font-size: 2.5rem;
        }

        .dashboard-header p {
          color: var(--neutral-dark);
          font-size: 1.1rem;
          opacity: 0.8;
        }

        .estadisticas-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .stat-card {
          background: white;
          padding: 2rem;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          text-align: center;
          border-left: 4px solid var(--accent-gold);
          transition: transform 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-4px);
        }

        .stat-number {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--primary-green);
          margin: 0;
        }

        .stat-label {
          color: var(--neutral-dark);
          font-weight: 600;
          margin: 0.5rem 0 0 0;
        }

        .stat-icon {
          font-size: 2rem;
          margin-bottom: 1rem;
        }

        .section {
          background: white;
          border-radius: 12px;
          padding: 2rem;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1);
          margin-bottom: 2rem;
        }

        .section h2 {
          font-family: var(--font-primary);
          color: var(--primary-green);
          margin: 0 0 1.5rem 0;
          font-size: 1.8rem;
        }

        .logros-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1rem;
        }

        .logro-card {
          background: #f9f9f9;
          padding: 1.5rem;
          border-radius: 8px;
          border: 2px solid transparent;
          transition: all 0.3s ease;
          position: relative;
        }

        .logro-card.desbloqueado {
          background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%);
          border-color: var(--accent-gold);
          transform: scale(1.02);
        }

        .logro-card.bloqueado {
          opacity: 0.6;
          background: #f5f5f5;
        }

        .logro-icon {
          font-size: 2.5rem;
          margin-bottom: 1rem;
          display: block;
        }

        .logro-card h3 {
          color: var(--primary-green);
          margin: 0 0 0.5rem 0;
          font-family: var(--font-primary);
        }

        .logro-card p {
          color: var(--neutral-dark);
          margin: 0 0 1rem 0;
          line-height: 1.4;
        }

        .logro-fecha {
          font-size: 0.8rem;
          color: #666;
          font-style: italic;
        }

        .logro-progreso {
          background: var(--secondary-green);
          color: var(--primary-green);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
          display: inline-block;
        }

        .nuevo-badge {
          position: absolute;
          top: -10px;
          right: -10px;
          background: #ff4757;
          color: white;
          padding: 0.25rem 0.5rem;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 600;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }

        .btn-compartir {
          background: var(--secondary-green);
          color: var(--primary-green);
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.8rem;
          transition: all 0.3s ease;
        }

        .btn-compartir:hover {
          background: #90c695;
        }

        .certificados-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .certificado-card {
          background: linear-gradient(135deg, var(--primary-green) 0%, #2d5a3d 100%);
          color: white;
          padding: 2rem;
          border-radius: 12px;
          position: relative;
          overflow: hidden;
        }

        .certificado-card::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -50%;
          width: 200%;
          height: 200%;
          background: linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent);
          transform: rotate(45deg);
          animation: shine 3s infinite;
        }

        @keyframes shine {
          0% { transform: translateX(-100%) translateY(-100%) rotate(45deg); }
          100% { transform: translateX(100%) translateY(100%) rotate(45deg); }
        }

        .certificado-card h3 {
          font-family: var(--font-primary);
          margin: 0 0 1rem 0;
          font-size: 1.3rem;
        }

        .certificado-fecha {
          font-size: 0.9rem;
          opacity: 0.9;
          margin-bottom: 1.5rem;
        }

        .btn-certificado {
          background: var(--accent-gold);
          color: var(--primary-green);
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          position: relative;
          z-index: 1;
        }

        .btn-certificado:hover {
          background: #ffb300;
          transform: translateY(-2px);
        }

        .empty-state {
          text-align: center;
          padding: 3rem;
          color: var(--neutral-dark);
          opacity: 0.7;
        }

        .empty-state-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .loading {
          text-align: center;
          padding: 3rem;
          color: var(--neutral-dark);
        }

        @media (max-width: 768px) {
          .dashboard-progreso {
            padding: 1rem;
          }

          .estadisticas-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .logros-grid {
            grid-template-columns: 1fr;
          }

          .certificados-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="dashboard-header">
        <h1>Mi Progreso</h1>
        <p>Hola {user.username}, aquí puedes ver tus logros y certificados</p>
      </div>

      {loading ? (
        <div className="loading">Cargando estadísticas...</div>
      ) : (
        <>
          {/* Estadísticas */}
          <div className="estadisticas-grid">
            <div className="stat-card">
              <div className="stat-icon">📚</div>
              <h3 className="stat-number">{estadisticas.cursosInscritos}</h3>
              <p className="stat-label">Cursos Inscritos</p>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">🎓</div>
              <h3 className="stat-number">{estadisticas.cursosCompletados}</h3>
              <p className="stat-label">Cursos Completados</p>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">👁️</div>
              <h3 className="stat-number">{estadisticas.contenidosVistos}</h3>
              <p className="stat-label">Contenidos Vistos</p>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <h3 className="stat-number">{estadisticas.quizzesAprobados}</h3>
              <p className="stat-label">Quizzes Aprobados</p>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">⏱️</div>
              <h3 className="stat-number">{Math.round(estadisticas.tiempoTotal / 60)}h</h3>
              <p className="stat-label">Tiempo de Estudio</p>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon">🏆</div>
              <h3 className="stat-number">{estadisticas.certificados.length}</h3>
              <p className="stat-label">Certificados</p>
            </div>
          </div>

          {/* Logros */}
          <div className="section">
            <h2>Mis Logros</h2>
            {logros.length > 0 ? (
              <div className="logros-grid">
                {logros.map(logro => (
                  <div 
                    key={logro.id} 
                    className={`logro-card ${logro.desbloqueado ? 'desbloqueado' : 'bloqueado'}`}
                  >
                    {logro.desbloqueado && !logro.fecha && (
                      <div className="nuevo-badge">¡NUEVO!</div>
                    )}
                    
                    <span className="logro-icon">{logro.icono}</span>
                    <h3>{logro.titulo}</h3>
                    <p>{logro.descripcion}</p>
                    
                    {logro.desbloqueado ? (
                      <div>
                        <div className="logro-fecha">
                          Desbloqueado: {logro.fecha}
                        </div>
                        <button 
                          className="btn-compartir"
                          onClick={() => compartirLogro(logro)}
                        >
                          Compartir
                        </button>
                      </div>
                    ) : (
                      <div className="logro-progreso">
                        {logro.progreso}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">🎯</div>
                <p>Aún no has desbloqueado ningún logro. ¡Empieza estudiando para ganar tus primeras insignias!</p>
              </div>
            )}
          </div>

          {/* Certificados */}
          <div className="section">
            <h2>Mis Certificados</h2>
            {estadisticas.certificados.length > 0 ? (
              <div className="certificados-grid">
                {estadisticas.certificados.map(certificado => (
                  <div key={certificado.id} className="certificado-card">
                    <h3>Certificado de Finalización</h3>
                    <h4>{certificado.titulo}</h4>
                    <div className="certificado-fecha">
                      Completado: {new Date(certificado.fechaCompletado).toLocaleDateString()}
                    </div>
                    <button 
                      className="btn-certificado"
                      onClick={() => generarCertificado(certificado)}
                    >
                      Descargar Certificado
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">🏆</div>
                <p>Aún no tienes certificados. Completa un curso para obtener tu primer certificado.</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardProgreso;