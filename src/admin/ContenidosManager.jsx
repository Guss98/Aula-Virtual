import React, { useState, useEffect } from 'react';
import VistaPreviaModal from '../Components/VistaPreviaModal';

const ContenidosManagerEnhanced = () => {
  const [contenidos, setContenidos] = useState([]);
  const [modulos, setModulos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showModuleAssignment, setShowModuleAssignment] = useState(false);
  const [editingContenido, setEditingContenido] = useState(null);
  const [assigningContenido, setAssigningContenido] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('');
  const [filterModulo, setFilterModulo] = useState('');

  // Estados para vista previa
  const [showPreview, setShowPreview] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    titulo: '',
    tipo: 'VIDEO',
    url: '',
    texto: '',
    archivo: null,
    orden: 1,
    modulo: ''
  });

  // Module assignment state
  const [assignmentData, setAssignmentData] = useState({
    modulo: '',
    orden: 1
  });

  // Enhanced Quiz state
  const [quizData, setQuizData] = useState({
    preguntas: [],
    puntaje_minimo: 70
  });

  const tipos = [
    { value: 'VIDEO', label: 'Video' },
    { value: 'TEXTO', label: 'Texto' },
    { value: 'PDF', label: 'PDF' },
    { value: 'QUIZ', label: 'Quiz' }
  ];

  const tiposPreguntas = [
    { value: 'MULTIPLE_CHOICE', label: 'Opción Múltiple' },
    { value: 'VERDADERO_FALSO', label: 'Verdadero/Falso' }
  ];

  useEffect(() => {
    fetchContenidos();
    fetchModulos();
  }, []);

  const fetchContenidos = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://api.aureweb.com/api/aula/contenidos/', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setContenidos(data);
      }
    } catch (error) {
      console.error('Error fetching contenidos:', error);
    }
    setLoading(false);
  };

  const fetchModulos = async () => {
    try {
      const response = await fetch('https://api.aureweb.com/api/aula/modulos/', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setModulos(data);
      }
    } catch (error) {
      console.error('Error fetching modulos:', error);
    }
  };

  const handlePreview = (contenido) => {
    setPreviewItem(contenido);
    setShowPreview(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let response;
      const url = editingContenido 
        ? `https://api.aureweb.com/api/aula/contenidos/${editingContenido.id}/`
        : 'https://api.aureweb.com/api/aula/contenidos/';
      
      const method = editingContenido ? 'PUT' : 'POST';

      if (formData.tipo === 'PDF' && formData.archivo) {
        // Para PDFs con archivo
        const formDataFile = new FormData();
        formDataFile.append('titulo', formData.titulo);
        formDataFile.append('tipo', formData.tipo);
        formDataFile.append('archivo_pdf', formData.archivo);
        formDataFile.append('orden', formData.orden.toString());
        if (formData.modulo) {
          formDataFile.append('modulo', formData.modulo.toString());
        }

        response = await fetch(url, {
          method,
          credentials: 'include',
          body: formDataFile
        });
      } else {
        // Para otros tipos de contenido
        const payload = {
          titulo: formData.titulo,
          tipo: formData.tipo,
          orden: parseInt(formData.orden)
        };

        // Agregar módulo si está seleccionado
        if (formData.modulo) {
          payload.modulo = parseInt(formData.modulo);
        }

        // Agregar campos específicos por tipo
        if (formData.tipo === 'VIDEO') {
          payload.url = formData.url;
        } else if (formData.tipo === 'TEXTO') {
          payload.texto = formData.texto;
        } else if (formData.tipo === 'QUIZ') {
          payload.meta = quizData;
        }

        response = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify(payload)
        });
      }

      if (response.ok) {
        await fetchContenidos();
        resetForm();
        setShowForm(false);
      } else {
        const errorText = await response.text();
        console.error('Error del servidor:', errorText);
        alert('Error ' + response.status + ': ' + errorText);
      }
    } catch (error) {
      console.error('Error saving contenido:', error);
      alert('Error de conexión al guardar el contenido');
    }
    setLoading(false);
  };

  const handleAssignToModule = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...assigningContenido,
        modulo: parseInt(assignmentData.modulo),
        orden: parseInt(assignmentData.orden)
      };

      const response = await fetch(`https://api.aureweb.com/api/aula/contenidos/${assigningContenido.id}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        await fetchContenidos();
        setShowModuleAssignment(false);
        setAssigningContenido(null);
        setAssignmentData({ modulo: '', orden: 1 });
      } else {
        const errorText = await response.text();
        console.error('Error asignando módulo:', errorText);
        alert('Error ' + response.status + ': ' + errorText);
      }
    } catch (error) {
      console.error('Error assigning module:', error);
      alert('Error de conexión al asignar módulo');
    }
    setLoading(false);
  };

  const openModuleAssignment = (contenido) => {
    setAssigningContenido(contenido);
    setAssignmentData({
      modulo: contenido.modulo || '',
      orden: contenido.orden || 1
    });
    setShowModuleAssignment(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Por favor selecciona solo archivos PDF');
        e.target.value = '';
        return;
      }
      
      if (file.size > 10 * 1024 * 1024) {
        alert('El archivo es demasiado grande. Máximo 10MB.');
        e.target.value = '';
        return;
      }
      
      setFormData({...formData, archivo: file});
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este contenido?')) return;

    try {
      const response = await fetch(`https://api.aureweb.com/api/aula/contenidos/${id}/`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        await fetchContenidos();
      }
    } catch (error) {
      console.error('Error deleting contenido:', error);
    }
  };

  const handleEdit = (contenido) => {
    setEditingContenido(contenido);
    setFormData({
      titulo: contenido.titulo,
      tipo: contenido.tipo,
      url: contenido.url || '',
      texto: contenido.texto || '',
      archivo: null,
      orden: contenido.orden || 1,
      modulo: contenido.modulo || ''
    });

    // Si es quiz, cargar las preguntas
    if (contenido.tipo === 'QUIZ' && contenido.meta) {
      try {
        const meta = typeof contenido.meta === 'string' ? JSON.parse(contenido.meta) : contenido.meta;
        setQuizData(meta);
      } catch (error) {
        console.error('Error parsing quiz data:', error);
        setQuizData({ preguntas: [], puntaje_minimo: 70 });
      }
    }

    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      titulo: '',
      tipo: 'VIDEO',
      url: '',
      texto: '',
      archivo: null,
      orden: 1,
      modulo: ''
    });
    setQuizData({
      preguntas: [],
      puntaje_minimo: 70
    });
    setEditingContenido(null);
  };

  // Enhanced Quiz functions
  const addPregunta = () => {
    const newPregunta = {
      id: Date.now(),
      texto: '',
      tipo: 'MULTIPLE_CHOICE',
      opciones: [
        { id: 1, texto: '', correcta: true },
        { id: 2, texto: '', correcta: false }
      ]
    };
    setQuizData({
      ...quizData,
      preguntas: [...quizData.preguntas, newPregunta]
    });
  };

  const updatePregunta = (preguntaId, field, value) => {
    setQuizData({
      ...quizData,
      preguntas: quizData.preguntas.map(p => 
        p.id === preguntaId ? { ...p, [field]: value } : p
      )
    });
  };

  const addOpcion = (preguntaId) => {
    setQuizData({
      ...quizData,
      preguntas: quizData.preguntas.map(p => 
        p.id === preguntaId 
          ? {
              ...p,
              opciones: [...p.opciones, {
                id: Date.now(),
                texto: '',
                correcta: false
              }]
            }
          : p
      )
    });
  };

  const updateOpcion = (preguntaId, opcionId, field, value) => {
    setQuizData({
      ...quizData,
      preguntas: quizData.preguntas.map(p => 
        p.id === preguntaId 
          ? {
              ...p,
              opciones: p.opciones.map(o => {
                if (o.id === opcionId) {
                  if (field === 'correcta' && value) {
                    // Solo una opción puede ser correcta
                    return { ...o, [field]: value };
                  } else if (field === 'correcta') {
                    return { ...o, [field]: value };
                  } else {
                    return { ...o, [field]: value };
                  }
                } else if (field === 'correcta' && value) {
                  // Desmarcar otras opciones cuando se marca una como correcta
                  return { ...o, correcta: false };
                } else {
                  return o;
                }
              })
            }
          : p
      )
    });
  };

  const removePregunta = (preguntaId) => {
    setQuizData({
      ...quizData,
      preguntas: quizData.preguntas.filter(p => p.id !== preguntaId)
    });
  };

  const removeOpcion = (preguntaId, opcionId) => {
    setQuizData({
      ...quizData,
      preguntas: quizData.preguntas.map(p => 
        p.id === preguntaId 
          ? {
              ...p,
              opciones: p.opciones.filter(o => o.id !== opcionId)
            }
          : p
      )
    });
  };

  const getModuloName = (moduloId) => {
    if (!moduloId) return 'Sin módulo asignado';
    const modulo = modulos.find(m => m.id === moduloId);
    return modulo ? (modulo.titulo || modulo.nombre) : `Módulo ${moduloId}`;
  };

  const filteredContenidos = contenidos.filter(contenido => {
    const matchesSearch = contenido.titulo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterTipo === '' || contenido.tipo === filterTipo;
    const matchesModulo = filterModulo === '' || (contenido.modulo && contenido.modulo.toString() === filterModulo);
    return matchesSearch && matchesType && matchesModulo;
  });

  const contenidosPorModulo = modulos.map(modulo => ({
    ...modulo,
    contenidos: contenidos.filter(c => c.modulo === modulo.id)
  }));

  return (
    <div className="contenidos-manager">
      <style>{`
        .contenidos-manager { font-family: 'Inter', Arial, serif; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .header h2 { color: #183029; margin: 0; }
        .btn { padding: 0.75rem 1.5rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; transition: all 0.3s ease; }
        .btn-primary { background: #ffc107; color: #183029; }
        .btn-primary:hover { background: #ffb300; }
        .btn-edit { background: #a5d6a7; color: #183029; padding: 0.5rem 1rem; font-size: 0.9rem; }
        .btn-preview { background: #e3f2fd; color: #1565c0; padding: 0.5rem 1rem; font-size: 0.9rem; }
        .btn-preview:hover { background: #bbdefb; }
        .btn-delete { background: #ff4757; color: white; padding: 0.5rem 1rem; font-size: 0.9rem; }
        .btn-delete:hover { background: #ff3838; }
        .btn-small { background: #e0e0e0; color: #333; padding: 0.25rem 0.5rem; font-size: 0.8rem; }
        .filters { background: white; padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .filters-grid { display: grid; grid-template-columns: 1fr 150px 200px auto; gap: 1rem; align-items: end; }
        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: #333; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 0.75rem; border: 2px solid #e0e0e0; border-radius: 6px; font-size: 1rem; box-sizing: border-box; }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { outline: none; border-color: #ffc107; }
        .contenidos-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 1.5rem; }
        .contenido-card { background: white; border-radius: 8px; padding: 1.5rem; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-left: 4px solid #ffc107; }
        .contenido-title { font-weight: 600; color: #183029; margin: 0 0 0.5rem 0; }
        .contenido-tipo { background: #f9f9f9; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; color: #183029; font-weight: 600; }
        .contenido-modulo { background: #e3f2fd; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; color: #1565c0; font-weight: 600; }
        .sin-modulo { background: #ffe6e6; color: #666; }
        .contenido-actions { display: flex; gap: 0.5rem; margin-top: 1rem; flex-wrap: wrap; }
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modal-content { background: white; border-radius: 12px; padding: 2rem; max-width: 700px; max-height: 90vh; overflow-y: auto; width: 100%; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-title { color: #183029; margin: 0; }
        .close-btn { background: none; border: none; font-size: 1.5rem; cursor: pointer; padding: 0.5rem; }
        .quiz-section { background: #f9f9f9; padding: 1.5rem; border-radius: 8px; margin-top: 1rem; }
        .pregunta-item { background: white; padding: 1rem; border-radius: 6px; margin-bottom: 1rem; border: 2px solid #e0e0e0; }
        .opcion-item { background: #f5f5f5; padding: 0.5rem; margin: 0.25rem 0; border-radius: 4px; display: flex; align-items: center; gap: 0.5rem; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
        .stat-card { background: white; padding: 1rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); border-left: 4px solid #ffc107; }
        .stat-number { font-size: 1.5rem; font-weight: 700; color: #183029; margin: 0; }
        .stat-label { color: #666; font-size: 0.9rem; margin: 0.25rem 0 0 0; }
        .file-input-wrapper { position: relative; display: inline-block; width: 100%; }
        .file-input { width: 100%; padding: 0.75rem; border: 2px dashed #e0e0e0; border-radius: 6px; background: #f9f9f9; text-align: center; cursor: pointer; transition: all 0.3s ease; }
        .file-input:hover { border-color: #ffc107; background: #fff; }
        .file-input input[type="file"] { position: absolute; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
        .file-selected { border-color: #28a745; background: #f8fff9; color: #28a745; }
        .file-info { margin-top: 0.5rem; font-size: 0.9rem; color: #666; }
        @media (max-width: 768px) { .filters-grid { grid-template-columns: 1fr; } .contenidos-grid { grid-template-columns: 1fr; } .stats-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div className="header">
        <h2>Gestión de Contenidos</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Crear Contenido
        </button>
      </div>

      {/* Estadísticas por módulo */}
      <div className="stats-grid">
        {contenidosPorModulo.map(modulo => (
          <div key={modulo.id} className="stat-card">
            <h3 className="stat-number">{modulo.contenidos.length}</h3>
            <p className="stat-label">Contenidos en "{modulo.titulo || modulo.nombre}"</p>
          </div>
        ))}
      </div>

      <div className="filters">
        <div className="filters-grid">
          <div className="form-group">
            <label>Buscar contenidos</label>
            <input
              type="text"
              placeholder="Buscar por título..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label>Filtrar por tipo</label>
            <select value={filterTipo} onChange={(e) => setFilterTipo(e.target.value)}>
              <option value="">Todos los tipos</option>
              {tipos.map(tipo => (
                <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Filtrar por módulo</label>
            <select value={filterModulo} onChange={(e) => setFilterModulo(e.target.value)}>
              <option value="">Todos los módulos</option>
              {modulos.map(modulo => (
                <option key={modulo.id} value={modulo.id}>{modulo.titulo || modulo.nombre}</option>
              ))}
            </select>
          </div>

          <button className="btn btn-primary" onClick={fetchContenidos}>
            Refrescar
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{textAlign: 'center', padding: '2rem'}}>Cargando contenidos...</div>
      ) : (
        <div className="contenidos-grid">
          {filteredContenidos.map(contenido => (
            <div key={contenido.id} className="contenido-card">
              <div style={{marginBottom: '1rem'}}>
                <h3 className="contenido-title">{contenido.titulo}</h3>
                <div style={{display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem'}}>
                  <span className="contenido-tipo">{contenido.tipo}</span>
                  <span className={`contenido-modulo ${!contenido.modulo ? 'sin-modulo' : ''}`}>
                    {getModuloName(contenido.modulo)}
                  </span>
                </div>
              </div>
              
              <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                <strong>Orden:</strong> {contenido.orden}
              </p>
              
              {contenido.tipo === 'VIDEO' && contenido.url && (
                <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                  <strong>URL:</strong> {contenido.url.substring(0, 50)}...
                </p>
              )}
              
              {contenido.tipo === 'TEXTO' && contenido.texto && (
                <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                  <strong>Texto:</strong> {contenido.texto.substring(0, 100)}...
                </p>
              )}
              
              {contenido.tipo === 'PDF' && contenido.archivo_pdf_url && (
                <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                  <a href={contenido.archivo_pdf_url} target="_blank" rel="noopener noreferrer" style={{color: '#ffc107'}}>
                    Ver PDF
                  </a>
                </p>
              )}

              {contenido.tipo === 'QUIZ' && contenido.meta && (
                <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                  <strong>Quiz:</strong> {
                    typeof contenido.meta === 'object' 
                      ? `${contenido.meta.preguntas?.length || 0} preguntas`
                      : 'Configurado'
                  }
                </p>
              )}

              <div className="contenido-actions">
                <button className="btn btn-preview" onClick={() => handlePreview(contenido)}>
                  Vista Previa
                </button>
                <button className="btn btn-edit" onClick={() => handleEdit(contenido)}>
                  Editar
                </button>
                {contenido.modulo ? (
                  <button className="btn btn-small" onClick={() => openModuleAssignment(contenido)}>
                    Cambiar Módulo
                  </button>
                ) : (
                  <button className="btn btn-primary" style={{fontSize: '0.8rem', padding: '0.25rem 0.5rem'}} onClick={() => openModuleAssignment(contenido)}>
                    Asignar Módulo
                  </button>
                )}
                <button className="btn btn-delete" onClick={() => handleDelete(contenido.id)}>
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Vista Previa */}
      {showPreview && (
        <VistaPreviaModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          tipo="contenido"
          item={previewItem}
          isAdmin={true}
        />
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingContenido ? 'Editar Contenido' : 'Crear Contenido'}
              </h3>
              <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>

            <div>
              <div className="form-group">
                <label>Título del contenido *</label>
                <input
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => setFormData({...formData, titulo: e.target.value})}
                  placeholder="Introducción al tema"
                  required
                />
              </div>

              <div className="form-group">
                <label>Tipo de contenido *</label>
                <select
                  value={formData.tipo}
                  onChange={(e) => setFormData({...formData, tipo: e.target.value})}
                  required
                >
                  {tipos.map(tipo => (
                    <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Módulo</label>
                <select
                  value={formData.modulo}
                  onChange={(e) => setFormData({...formData, modulo: e.target.value})}
                >
                  <option value="">Sin asignar (se puede asignar después)</option>
                  {modulos.map(modulo => (
                    <option key={modulo.id} value={modulo.id}>{modulo.titulo || modulo.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Orden *</label>
                <input
                  type="number"
                  min="1"
                  value={formData.orden}
                  onChange={(e) => setFormData({...formData, orden: parseInt(e.target.value)})}
                  required
                />
              </div>

              {/* Campos específicos por tipo */}
              {formData.tipo === 'VIDEO' && (
                <div className="form-group">
                  <label>URL del video *</label>
                  <input
                    type="url"
                    value={formData.url}
                    onChange={(e) => setFormData({...formData, url: e.target.value})}
                    placeholder="https://youtube.com/watch?v=..."
                    required
                  />
                </div>
              )}

              {formData.tipo === 'TEXTO' && (
                <div className="form-group">
                  <label>Contenido del texto *</label>
                  <textarea
                    rows="8"
                    value={formData.texto}
                    onChange={(e) => setFormData({...formData, texto: e.target.value})}
                    placeholder="Escribe el contenido completo del texto aquí..."
                    required
                  />
                </div>
              )}

              {formData.tipo === 'PDF' && (
                <div className="form-group">
                  <label>Archivo PDF *</label>
                  <div className="file-input-wrapper">
                    <div className={`file-input ${formData.archivo ? 'file-selected' : ''}`}>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        required={!editingContenido}
                      />
                      {formData.archivo ? (
                        <div>
                          <strong>Archivo seleccionado:</strong><br />
                          {formData.archivo.name}
                        </div>
                      ) : (
                        <div>
                          Haz clic para seleccionar un archivo PDF<br />
                          <small>Máximo 10MB</small>
                        </div>
                      )}
                    </div>
                  </div>
                  {formData.archivo && (
                    <div className="file-info">
                      Tamaño: {(formData.archivo.size / 1024 / 1024).toFixed(2)} MB
                    </div>
                  )}
                </div>
              )}

              {formData.tipo === 'QUIZ' && (
                <div className="quiz-section">
                  <h4 style={{margin: '0 0 1rem 0', color: '#183029'}}>
                    Configuración del Quiz
                  </h4>
                  
                  <div className="form-group">
                    <label>Puntaje mínimo para aprobar (%)</label>
                    <input
                      type="number"
                      value={quizData.puntaje_minimo}
                      onChange={(e) => setQuizData({...quizData, puntaje_minimo: parseInt(e.target.value)})}
                      min="0"
                      max="100"
                    />
                  </div>

                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                    <h5 style={{margin: 0}}>Preguntas ({quizData.preguntas.length})</h5>
                    <button 
                      type="button" 
                      className="btn btn-primary" 
                      onClick={addPregunta}
                      style={{padding: '0.5rem 1rem', fontSize: '0.9rem'}}
                    >
                      Agregar Pregunta
                    </button>
                  </div>

                  {quizData.preguntas.map(pregunta => (
                    <div key={pregunta.id} className="pregunta-item">
                      <div className="form-group">
                        <label>Pregunta</label>
                        <input
                          type="text"
                          value={pregunta.texto}
                          onChange={(e) => updatePregunta(pregunta.id, 'texto', e.target.value)}
                          placeholder="¿Cuál es la pregunta?"
                        />
                      </div>

                      <div className="form-group">
                        <label>Tipo de pregunta</label>
                        <select
                          value={pregunta.tipo}
                          onChange={(e) => updatePregunta(pregunta.id, 'tipo', e.target.value)}
                        >
                          {tiposPreguntas.map(tipo => (
                            <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
                          ))}
                        </select>
                      </div>

                      {pregunta.tipo === 'MULTIPLE_CHOICE' && (
                        <div>
                          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem'}}>
                            <label>Opciones</label>
                            <button 
                              type="button" 
                              className="btn btn-small"
                              onClick={() => addOpcion(pregunta.id)}
                            >
                              + Opción
                            </button>
                          </div>
                          
                          {pregunta.opciones && pregunta.opciones.map(opcion => (
                            <div key={opcion.id} className="opcion-item">
                              <input
                                type="checkbox"
                                checked={opcion.correcta}
                                onChange={(e) => updateOpcion(pregunta.id, opcion.id, 'correcta', e.target.checked)}
                              />
                              <input
                                type="text"
                                value={opcion.texto}
                                onChange={(e) => updateOpcion(pregunta.id, opcion.id, 'texto', e.target.value)}
                                placeholder="Texto de la opción"
                                style={{flex: 1, border: 'none', background: 'transparent'}}
                              />
                              {pregunta.opciones.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeOpcion(pregunta.id, opcion.id)}
                                  style={{background: '#ff4757', color: 'white', border: 'none', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer'}}
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {pregunta.tipo === 'VERDADERO_FALSO' && (
                        <div className="form-group">
                          <label>Respuesta correcta</label>
                          <select
                            value={pregunta.correcta}
                            onChange={(e) => updatePregunta(pregunta.id, 'correcta', e.target.value === 'true')}
                          >
                            <option value={true}>Verdadero</option>
                            <option value={false}>Falso</option>
                          </select>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => removePregunta(pregunta.id)}
                        style={{marginTop: '0.5rem', background: '#ff4757', color: 'white', border: 'none', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer'}}
                      >
                        Eliminar Pregunta
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div style={{display: 'flex', gap: '1rem', marginTop: '2rem'}}>
                <button 
                  type="button" 
                  className="btn" 
                  style={{background: '#ccc', color: '#333'}}
                  onClick={() => {
                    resetForm();
                    setShowForm(false);
                  }}
                >
                  Cancelar
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary"
                  onClick={handleSubmit}
                  disabled={loading}
                  style={{flex: 1}}
                >
                  {loading ? 'Guardando...' : (editingContenido ? 'Actualizar' : 'Crear')} Contenido
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para asignar módulo */}
      {showModuleAssignment && (
        <div className="modal-overlay" onClick={() => setShowModuleAssignment(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {assigningContenido?.modulo ? 'Cambiar Módulo' : 'Asignar a Módulo'}
              </h3>
              <button className="close-btn" onClick={() => setShowModuleAssignment(false)}>×</button>
            </div>

            <div>
              <div style={{background: '#f0f8ff', border: '1px solid #b3d9ff', borderRadius: '6px', padding: '1rem', marginBottom: '1rem', fontSize: '0.9rem'}}>
                <strong>Contenido:</strong> "{assigningContenido?.titulo}"<br />
                <strong>Tipo:</strong> {assigningContenido?.tipo}
              </div>

              <div className="form-group">
                <label>Módulo *</label>
                <select
                  value={assignmentData.modulo}
                  onChange={(e) => setAssignmentData({...assignmentData, modulo: e.target.value})}
                  required
                >
                  <option value="">Seleccionar módulo</option>
                  {modulos.map(modulo => (
                    <option key={modulo.id} value={modulo.id}>{modulo.titulo || modulo.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Orden en el módulo</label>
                <input
                  type="number"
                  value={assignmentData.orden}
                  onChange={(e) => setAssignmentData({...assignmentData, orden: e.target.value})}
                  min="1"
                />
              </div>

              <div style={{display: 'flex', gap: '1rem', marginTop: '2rem'}}>
                <button 
                  type="button" 
                  className="btn" 
                  style={{background: '#ccc', color: '#333'}}
                  onClick={() => {
                    setShowModuleAssignment(false);
                    setAssigningContenido(null);
                    setAssignmentData({ modulo: '', orden: 1 });
                  }}
                >
                  Cancelar
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary"
                  onClick={handleAssignToModule}
                  disabled={loading}
                  style={{flex: 1}}
                >
                  {loading ? 'Asignando...' : 'Asignar al Módulo'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};



export default ContenidosManagerEnhanced;

