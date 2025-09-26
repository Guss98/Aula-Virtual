import React, { useState, useEffect } from 'react';

const AulaVirtualSection = () => {
  const [activeTab, setActiveTab] = useState('cursos');
  const [cursos, setCursos] = useState([]);
  const [modulos, setModulos] = useState([]);
  const [contenidos, setContenidos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // API helper functions
  const apiCall = async (method, url, data = null) => {
    const API_BASE = 'https://api.aureweb.com';
    const token = localStorage.getItem('auth_token'); // o como guardes el token
    
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
      },
      credentials: 'include'
    };
    
    if (data && ['POST', 'PUT', 'PATCH'].includes(method)) {
      options.body = JSON.stringify(data);
    }
    
    const response = await fetch(`${API_BASE}${url}`, options);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  };

  // Formularios
  const [cursoForm, setCursoForm] = useState({
    titulo: '',
    descripcion: '',
    imagen_portada: ''
  });

  const [moduloForm, setModuloForm] = useState({
    titulo: '',
    descripcion: '',
    orden: 1,
    curso: ''
  });

  const [contenidoForm, setContenidoForm] = useState({
    titulo: '',
    tipo: 'VIDEO',
    url: '',
    texto: '',
    orden: 1,
    meta: {},
    modulo: ''
  });

  const [quizForm, setQuizForm] = useState({
    preguntas: [],
    puntaje_minimo: 70
  });

  const [nuevaPregunta, setNuevaPregunta] = useState({
    texto: '',
    tipo: 'MULTIPLE_CHOICE',
    opciones: [{ texto: '', correcta: false }],
    correcta: true
  });

  // Cargar datos
  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      switch (activeTab) {
        case 'cursos':
          const cursosRes = await apiCall('GET', '/api/aula/cursos');
          setCursos(cursosRes);
          break;
        case 'modulos':
          const modulosRes = await apiCall('GET', '/api/aula/modulos');
          setModulos(modulosRes);
          const cursosForModulos = await apiCall('GET', '/api/aula/cursos');
          setCursos(cursosForModulos);
          break;
        case 'contenidos':
          const contenidosRes = await apiCall('GET', '/api/aula/contenidos');
          setContenidos(contenidosRes);
          const modulosForContenidos = await apiCall('GET', '/api/aula/modulos');
          setModulos(modulosForContenidos);
          break;
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
    }
    setLoading(false);
  };

  // CRUD Cursos
  const handleCursoSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingItem) {
        await apiCall('PUT', `/api/aula/cursos/${editingItem.id}/`, cursoForm);
      } else {
        await apiCall('POST', '/api/aula/cursos/', cursoForm);
      }
      setShowForm(false);
      setEditingItem(null);
      setCursoForm({ titulo: '', descripcion: '', imagen_portada: '' });
      loadData();
    } catch (error) {
      console.error('Error guardando curso:', error);
      alert('Error al guardar el curso');
    }
    setLoading(false);
  };

  const deleteCurso = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este curso?')) {
      try {
        await apiCall('DELETE', `/api/aula/cursos/${id}/`);
        loadData();
      } catch (error) {
        console.error('Error eliminando curso:', error);
        alert('Error al eliminar el curso');
      }
    }
  };

  // CRUD Módulos
  const handleModuloSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingItem) {
        await apiCall('PUT', `/api/aula/modulos/${editingItem.id}/`, moduloForm);
      } else {
        await apiCall('POST', '/api/aula/modulos/', moduloForm);
      }
      setShowForm(false);
      setEditingItem(null);
      setModuloForm({ titulo: '', descripcion: '', orden: 1, curso: '' });
      loadData();
    } catch (error) {
      console.error('Error guardando módulo:', error);
      alert('Error al guardar el módulo');
    }
    setLoading(false);
  };

  const deleteModulo = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este módulo?')) {
      try {
        await apiCall('DELETE', `/api/aula/modulos/${id}/`);
        loadData();
      } catch (error) {
        console.error('Error eliminando módulo:', error);
        alert('Error al eliminar el módulo');
      }
    }
  };

  // CRUD Contenidos
  const handleContenidoSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      let metaData = {};
      
      if (contenidoForm.tipo === 'QUIZ') {
        metaData = {
          preguntas: quizForm.preguntas,
          puntaje_minimo: quizForm.puntaje_minimo
        };
      }

      const contenidoData = {
        ...contenidoForm,
        meta: metaData
      };

      if (editingItem) {
        await apiCall('PUT', `/api/aula/contenidos/${editingItem.id}/`, contenidoData);
      } else {
        await apiCall('POST', '/api/aula/contenidos/', contenidoData);
      }
      
      setShowForm(false);
      setEditingItem(null);
      resetForms();
      loadData();
    } catch (error) {
      console.error('Error guardando contenido:', error);
      alert('Error al guardar el contenido');
    }
    setLoading(false);
  };

  const deleteContenido = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este contenido?')) {
      try {
        await apiCall('DELETE', `/api/aula/contenidos/${id}/`);
        loadData();
      } catch (error) {
        console.error('Error eliminando contenido:', error);
        alert('Error al eliminar el contenido');
      }
    }
  };

  const resetForms = () => {
    setCursoForm({ titulo: '', descripcion: '', imagen_portada: '' });
    setModuloForm({ titulo: '', descripcion: '', orden: 1, curso: '' });
    setContenidoForm({ titulo: '', tipo: 'VIDEO', url: '', texto: '', orden: 1, meta: {}, modulo: '' });
    setQuizForm({ preguntas: [], puntaje_minimo: 70 });
  };

  const startEdit = (item, type) => {
    setEditingItem(item);
    if (type === 'curso') {
      setCursoForm({
        titulo: item.titulo,
        descripcion: item.descripcion,
        imagen_portada: item.imagen_portada || ''
      });
    } else if (type === 'modulo') {
      setModuloForm({
        titulo: item.titulo,
        descripcion: item.descripcion,
        orden: item.orden,
        curso: item.curso
      });
    } else if (type === 'contenido') {
      setContenidoForm({
        titulo: item.titulo,
        tipo: item.tipo,
        url: item.url || '',
        texto: item.texto || '',
        orden: item.orden,
        modulo: item.modulo
      });
      if (item.tipo === 'QUIZ' && item.meta) {
        setQuizForm({
          preguntas: item.meta.preguntas || [],
          puntaje_minimo: item.meta.puntaje_minimo || 70
        });
      }
    }
    setShowForm(true);
  };

  // Funciones para Quiz
  const addPregunta = () => {
    if (!nuevaPregunta.texto.trim()) return;
    
    const pregunta = {
      id: Date.now(),
      texto: nuevaPregunta.texto,
      tipo: nuevaPregunta.tipo,
      ...(nuevaPregunta.tipo === 'MULTIPLE_CHOICE' 
        ? { opciones: nuevaPregunta.opciones.map((op, idx) => ({ id: idx + 1, ...op })) }
        : { correcta: nuevaPregunta.correcta }
      )
    };

    setQuizForm(prev => ({
      ...prev,
      preguntas: [...prev.preguntas, pregunta]
    }));

    setNuevaPregunta({
      texto: '',
      tipo: 'MULTIPLE_CHOICE',
      opciones: [{ texto: '', correcta: false }],
      correcta: true
    });
  };

  const addOpcion = () => {
    setNuevaPregunta(prev => ({
      ...prev,
      opciones: [...prev.opciones, { texto: '', correcta: false }]
    }));
  };

  const updateOpcion = (index, field, value) => {
    const newOpciones = [...nuevaPregunta.opciones];
    newOpciones[index][field] = value;
    
    if (field === 'correcta' && value) {
      // Solo una opción puede ser correcta
      newOpciones.forEach((op, idx) => {
        if (idx !== index) op.correcta = false;
      });
    }
    
    setNuevaPregunta(prev => ({
      ...prev,
      opciones: newOpciones
    }));
  };

  const removeOpcion = (index) => {
    if (nuevaPregunta.opciones.length > 1) {
      setNuevaPregunta(prev => ({
        ...prev,
        opciones: prev.opciones.filter((_, i) => i !== index)
      }));
    }
  };

  const removePregunta = (id) => {
    setQuizForm(prev => ({
      ...prev,
      preguntas: prev.preguntas.filter(p => p.id !== id)
    }));
  };

  return (
    <div className="aula-virtual-section">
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

        .aula-virtual-section {
          padding: 1rem;
          font-family: var(--font-secondary);
        }

        .aula-tabs {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          border-bottom: 2px solid #e0e0e0;
        }

        .tab-button {
          padding: 0.75rem 1.5rem;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 1rem;
          color: #666;
          border-bottom: 3px solid transparent;
          transition: all 0.3s ease;
          font-family: var(--font-secondary);
        }

        .tab-button.active {
          color: var(--primary-green);
          border-bottom-color: var(--primary-green);
          font-weight: 600;
        }

        .tab-button:hover {
          color: var(--primary-green);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .section-header h3 {
          color: var(--primary-green);
          margin: 0;
          font-family: var(--font-primary);
        }

        .btn-primary {
          background: var(--accent-gold);
          color: var(--primary-green);
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          font-family: var(--font-secondary);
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
          background: none;
          border: 2px solid var(--secondary-green);
          color: var(--secondary-green);
          padding: 0.5rem 1rem;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: var(--font-secondary);
        }

        .btn-secondary:hover {
          background: var(--secondary-green);
          color: var(--primary-green);
        }

        .btn-danger {
          background: #dc3545;
          color: white;
          border: none;
          padding: 0.25rem 0.75rem;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.9rem;
        }

        .btn-danger:hover {
          background: #c82333;
        }

        .items-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1rem;
        }

        .item-card {
          background: white;
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 1rem;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }

        .item-card h4 {
          color: var(--primary-green);
          margin: 0 0 0.5rem 0;
          font-family: var(--font-primary);
        }

        .item-card p {
          color: #666;
          margin: 0.5rem 0;
          line-height: 1.4;
        }

        .item-actions {
          display: flex;
          gap: 0.5rem;
          margin-top: 1rem;
        }

        .form-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .form-modal {
          background: white;
          padding: 2rem;
          border-radius: 8px;
          width: 90%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .form-modal h3 {
          color: var(--primary-green);
          margin-bottom: 1.5rem;
          font-family: var(--font-primary);
        }

        .form-group {
          margin-bottom: 1rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.25rem;
          font-weight: 500;
          color: var(--neutral-dark);
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 1rem;
          font-family: var(--font-secondary);
          box-sizing: border-box;
        }

        .form-group textarea {
          min-height: 80px;
          resize: vertical;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
          margin-top: 1.5rem;
        }

        .quiz-section {
          border: 1px solid #ddd;
          border-radius: 4px;
          padding: 1rem;
          margin-top: 1rem;
        }

        .quiz-section h4 {
          color: var(--primary-green);
          margin-bottom: 1rem;
          font-family: var(--font-primary);
        }

        .pregunta-form {
          background: #f9f9f9;
          padding: 1rem;
          border-radius: 4px;
          margin-bottom: 1rem;
        }

        .opciones-list {
          margin-top: 0.5rem;
        }

        .opcion-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }

        .opcion-item input[type="text"] {
          flex: 1;
        }

        .preguntas-list {
          margin-top: 1rem;
        }

        .pregunta-item {
          background: white;
          border: 1px solid #ddd;
          border-radius: 4px;
          padding: 1rem;
          margin-bottom: 0.5rem;
        }

        .pregunta-item h5 {
          color: var(--primary-green);
          margin: 0 0 0.5rem 0;
          font-family: var(--font-primary);
        }

        .loading {
          text-align: center;
          padding: 2rem;
          color: #666;
        }

        .tipo-badge {
          display: inline-block;
          padding: 0.25rem 0.5rem;
          background: var(--secondary-green);
          color: var(--primary-green);
          border-radius: 12px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .orden-badge {
          display: inline-block;
          padding: 0.25rem 0.5rem;
          background: var(--neutral-light);
          color: var(--neutral-dark);
          border-radius: 4px;
          font-size: 0.8rem;
          margin-left: 0.5rem;
        }

        .btn-small {
          padding: 0.25rem 0.5rem;
          font-size: 0.8rem;
          border-radius: 3px;
        }

        @media (max-width: 768px) {
          .aula-tabs {
            flex-wrap: wrap;
          }
          
          .section-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
          
          .items-grid {
            grid-template-columns: 1fr;
          }
          
          .form-modal {
            width: 95%;
            padding: 1rem;
          }
        }
      `}</style>

      <div className="aula-tabs">
        <button
          className={`tab-button ${activeTab === 'cursos' ? 'active' : ''}`}
          onClick={() => setActiveTab('cursos')}
        >
          📚 Cursos
        </button>
        <button
          className={`tab-button ${activeTab === 'modulos' ? 'active' : ''}`}
          onClick={() => setActiveTab('modulos')}
        >
          📖 Módulos
        </button>
        <button
          className={`tab-button ${activeTab === 'contenidos' ? 'active' : ''}`}
          onClick={() => setActiveTab('contenidos')}
        >
          📄 Contenidos
        </button>
      </div>

      {loading && <div className="loading">Cargando...</div>}

      {/* TAB CURSOS */}
      {activeTab === 'cursos' && !loading && (
        <div>
          <div className="section-header">
            <h3>Gestión de Cursos</h3>
            <button 
              className="btn-primary"
              onClick={() => {
                setEditingItem(null);
                setCursoForm({ titulo: '', descripcion: '', imagen_portada: '' });
                setShowForm(true);
              }}
            >
              + Nuevo Curso
            </button>
          </div>
          
          <div className="items-grid">
            {cursos.map((curso) => (
              <div key={curso.id} className="item-card">
                <h4>{curso.titulo}</h4>
                <p>{curso.descripcion}</p>
                {curso.imagen_portada && (
                  <img src={curso.imagen_portada} alt={curso.titulo} style={{width: '100%', height: '150px', objectFit: 'cover', borderRadius: '4px', margin: '0.5rem 0'}} />
                )}
                <p><small>Creado: {new Date(curso.created_at).toLocaleDateString()}</small></p>
                <div className="item-actions">
                  <button 
                    className="btn-secondary"
                    onClick={() => startEdit(curso, 'curso')}
                  >
                    Editar
                  </button>
                  <button 
                    className="btn-danger"
                    onClick={() => deleteCurso(curso.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB MÓDULOS */}
      {activeTab === 'modulos' && !loading && (
        <div>
          <div className="section-header">
            <h3>Gestión de Módulos</h3>
            <button 
              className="btn-primary"
              onClick={() => {
                setEditingItem(null);
                setModuloForm({ titulo: '', descripcion: '', orden: 1, curso: '' });
                setShowForm(true);
              }}
            >
              + Nuevo Módulo
            </button>
          </div>
          
          <div className="items-grid">
            {modulos.map((modulo) => (
              <div key={modulo.id} className="item-card">
                <h4>
                  {modulo.titulo}
                  <span className="orden-badge">Orden: {modulo.orden}</span>
                </h4>
                <p>{modulo.descripcion}</p>
                <p><strong>Curso ID:</strong> {modulo.curso}</p>
                <p><strong>Contenidos:</strong> {modulo.contenidos?.length || 0}</p>
                <div className="item-actions">
                  <button 
                    className="btn-secondary"
                    onClick={() => startEdit(modulo, 'modulo')}
                  >
                    Editar
                  </button>
                  <button 
                    className="btn-danger"
                    onClick={() => deleteModulo(modulo.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENIDOS */}
      {activeTab === 'contenidos' && !loading && (
        <div>
          <div className="section-header">
            <h3>Gestión de Contenidos</h3>
            <button 
              className="btn-primary"
              onClick={() => {
                setEditingItem(null);
                resetForms();
                setShowForm(true);
              }}
            >
              + Nuevo Contenido
            </button>
          </div>
          
          <div className="items-grid">
            {contenidos.map((contenido) => (
              <div key={contenido.id} className="item-card">
                <h4>
                  {contenido.titulo}
                  <span className="orden-badge">Orden: {contenido.orden}</span>
                </h4>
                <span className="tipo-badge">{contenido.tipo}</span>
                <p>{contenido.texto}</p>
                {contenido.url && (
                  <p><strong>URL:</strong> <a href={contenido.url} target="_blank" rel="noopener noreferrer">{contenido.url}</a></p>
                )}
                <p><strong>Módulo ID:</strong> {contenido.modulo}</p>
                {contenido.tipo === 'QUIZ' && contenido.meta && (
                  <p><strong>Preguntas:</strong> {contenido.meta.preguntas?.length || 0}</p>
                )}
                <div className="item-actions">
                  <button 
                    className="btn-secondary"
                    onClick={() => startEdit(contenido, 'contenido')}
                  >
                    Editar
                  </button>
                  <button 
                    className="btn-danger"
                    onClick={() => deleteContenido(contenido.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL DE FORMULARIOS */}
      {showForm && (
        <div className="form-overlay">
          <div className="form-modal">
            {/* FORMULARIO CURSO */}
            {activeTab === 'cursos' && (
              <>
                <h3>{editingItem ? 'Editar Curso' : 'Nuevo Curso'}</h3>
                <form onSubmit={handleCursoSubmit}>
                  <div className="form-group">
                    <label>Título *</label>
                    <input
                      type="text"
                      value={cursoForm.titulo}
                      onChange={(e) => setCursoForm({...cursoForm, titulo: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Descripción *</label>
                    <textarea
                      value={cursoForm.descripcion}
                      onChange={(e) => setCursoForm({...cursoForm, descripcion: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Imagen de Portada (URL)</label>
                    <input
                      type="url"
                      value={cursoForm.imagen_portada}
                      onChange={(e) => setCursoForm({...cursoForm, imagen_portada: e.target.value})}
                    />
                  </div>
                  <div className="form-actions">
                    <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                      Cancelar
                    </button>
                    <button type="submit" className="btn-primary" disabled={loading}>
                      {loading ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </form>
              </>
            )}

            {/* FORMULARIO MÓDULO */}
            {activeTab === 'modulos' && (
              <>
                <h3>{editingItem ? 'Editar Módulo' : 'Nuevo Módulo'}</h3>
                <form onSubmit={handleModuloSubmit}>
                  <div className="form-group">
                    <label>Título *</label>
                    <input
                      type="text"
                      value={moduloForm.titulo}
                      onChange={(e) => setModuloForm({...moduloForm, titulo: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Descripción *</label>
                    <textarea
                      value={moduloForm.descripcion}
                      onChange={(e) => setModuloForm({...moduloForm, descripcion: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Orden *</label>
                    <input
                      type="number"
                      min="1"
                      value={moduloForm.orden}
                      onChange={(e) => setModuloForm({...moduloForm, orden: parseInt(e.target.value)})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Curso *</label>
                    <select
                      value={moduloForm.curso}
                      onChange={(e) => setModuloForm({...moduloForm, curso: parseInt(e.target.value)})}
                      required
                    >
                      <option value="">Seleccionar curso</option>
                      {cursos.map((curso) => (
                        <option key={curso.id} value={curso.id}>
                          {curso.titulo}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-actions">
                    <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                      Cancelar
                    </button>
                    <button type="submit" className="btn-primary" disabled={loading}>
                      {loading ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </form>
              </>
            )}

            {/* FORMULARIO CONTENIDO */}
            {activeTab === 'contenidos' && (
              <>
                <h3>{editingItem ? 'Editar Contenido' : 'Nuevo Contenido'}</h3>
                <form onSubmit={handleContenidoSubmit}>
                  <div className="form-group">
                    <label>Título *</label>
                    <input
                      type="text"
                      value={contenidoForm.titulo}
                      onChange={(e) => setContenidoForm({...contenidoForm, titulo: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Tipo *</label>
                    <select
                      value={contenidoForm.tipo}
                      onChange={(e) => setContenidoForm({...contenidoForm, tipo: e.target.value})}
                      required
                    >
                      <option value="VIDEO">Video</option>
                      <option value="PDF">PDF</option>
                      <option value="PODCAST">Podcast</option>
                      <option value="QUIZ">Quiz</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Texto</label>
                    <textarea
                      value={contenidoForm.texto}
                      onChange={(e) => setContenidoForm({...contenidoForm, texto: e.target.value})}
                    />
                  </div>
                  {contenidoForm.tipo !== 'QUIZ' && (
                    <div className="form-group">
                      <label>URL</label>
                      <input
                        type="url"
                        value={contenidoForm.url}
                        onChange={(e) => setContenidoForm({...contenidoForm, url: e.target.value})}
                      />
                    </div>
                  )}
                  <div className="form-group">
                    <label>Orden *</label>
                    <input
                      type="number"
                      min="1"
                      value={contenidoForm.orden}
                      onChange={(e) => setContenidoForm({...contenidoForm, orden: parseInt(e.target.value)})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Módulo *</label>
                    <select
                      value={contenidoForm.modulo}
                      onChange={(e) => setContenidoForm({...contenidoForm, modulo: parseInt(e.target.value)})}
                      required
                    >
                      <option value="">Seleccionar módulo</option>
                      {modulos.map((modulo) => (
                        <option key={modulo.id} value={modulo.id}>
                          {modulo.titulo}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* SECCIÓN QUIZ */}
                  {contenidoForm.tipo === 'QUIZ' && (
                    <div className="quiz-section">
                      <h4>Configuración del Quiz</h4>
                      
                      <div className="form-group">
                        <label>Puntaje Mínimo para Aprobar</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={quizForm.puntaje_minimo}
                          onChange={(e) => setQuizForm({...quizForm, puntaje_minimo: parseInt(e.target.value)})}
                        />
                      </div>

                      {/* AGREGAR PREGUNTA */}
                      <div className="pregunta-form">
                        <h5>Agregar Nueva Pregunta</h5>
                        <div className="form-group">
                          <label>Tipo de Pregunta</label>
                          <select
                            value={nuevaPregunta.tipo}
                            onChange={(e) => setNuevaPregunta({...nuevaPregunta, tipo: e.target.value})}
                          >
                            <option value="MULTIPLE_CHOICE">Múltiple Opción</option>
                            <option value="VERDADERO_FALSO">Verdadero/Falso</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Pregunta</label>
                          <input
                            type="text"
                            value={nuevaPregunta.texto}
                            onChange={(e) => setNuevaPregunta({...nuevaPregunta, texto: e.target.value})}
                            placeholder="Escriba la pregunta aquí..."
                          />
                        </div>

                        {/* OPCIONES MÚLTIPLE CHOICE */}
                        {nuevaPregunta.tipo === 'MULTIPLE_CHOICE' && (
                          <div className="opciones-list">
                            <label>Opciones</label>
                            {nuevaPregunta.opciones.map((opcion, index) => (
                              <div key={index} className="opcion-item">
                                <input
                                  type="text"
                                  value={opcion.texto}
                                  onChange={(e) => updateOpcion(index, 'texto', e.target.value)}
                                  placeholder={`Opción ${index + 1}`}
                                />
                                <label>
                                  <input
                                    type="radio"
                                    name="correcta_nueva"
                                    checked={opcion.correcta}
                                    onChange={(e) => updateOpcion(index, 'correcta', e.target.checked)}
                                  />
                                  Correcta
                                </label>
                                {nuevaPregunta.opciones.length > 1 && (
                                  <button
                                    type="button"
                                    className="btn-danger btn-small"
                                    onClick={() => removeOpcion(index)}
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            ))}
                            <button
                              type="button"
                              className="btn-secondary btn-small"
                              onClick={addOpcion}
                            >
                              + Agregar Opción
                            </button>
                          </div>
                        )}

                        {/* VERDADERO/FALSO */}
                        {nuevaPregunta.tipo === 'VERDADERO_FALSO' && (
                          <div className="form-group">
                            <label>Respuesta Correcta</label>
                            <select
                              value={nuevaPregunta.correcta}
                              onChange={(e) => setNuevaPregunta({...nuevaPregunta, correcta: e.target.value === 'true'})}
                            >
                              <option value={true}>Verdadero</option>
                              <option value={false}>Falso</option>
                            </select>
                          </div>
                        )}

                        <button
                          type="button"
                          className="btn-primary"
                          onClick={addPregunta}
                          disabled={!nuevaPregunta.texto.trim() || 
                            (nuevaPregunta.tipo === 'MULTIPLE_CHOICE' && 
                             (!nuevaPregunta.opciones.some(op => op.correcta) || 
                              !nuevaPregunta.opciones.every(op => op.texto.trim())))}
                        >
                          Agregar Pregunta
                        </button>
                      </div>

                      {/* LISTA DE PREGUNTAS */}
                      {quizForm.preguntas.length > 0 && (
                        <div className="preguntas-list">
                          <h5>Preguntas del Quiz ({quizForm.preguntas.length})</h5>
                          {quizForm.preguntas.map((pregunta) => (
                            <div key={pregunta.id} className="pregunta-item">
                              <h5>{pregunta.texto}</h5>
                              <p><strong>Tipo:</strong> {pregunta.tipo}</p>
                              {pregunta.tipo === 'MULTIPLE_CHOICE' && (
                                <div>
                                  <strong>Opciones:</strong>
                                  <ul>
                                    {pregunta.opciones?.map((opcion) => (
                                      <li key={opcion.id} style={{color: opcion.correcta ? '#28a745' : '#666'}}>
                                        {opcion.texto} {opcion.correcta && '✓'}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {pregunta.tipo === 'VERDADERO_FALSO' && (
                                <p><strong>Respuesta:</strong> {pregunta.correcta ? 'Verdadero' : 'Falso'}</p>
                              )}
                              <button
                                type="button"
                                className="btn-danger btn-small"
                                onClick={() => removePregunta(pregunta.id)}
                              >
                                Eliminar Pregunta
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="form-actions">
                    <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                      Cancelar
                    </button>
                    <button type="submit" className="btn-primary" disabled={loading}>
                      {loading ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AulaVirtualSection;