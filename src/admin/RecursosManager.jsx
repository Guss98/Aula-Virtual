import React, { useState, useEffect } from 'react';
import VistaPreviaModal from '../Components/VistaPreviaModal';

const RecursosManager = () => {
  const [recursos, setRecursos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingRecurso, setEditingRecurso] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('');

  // Estados para vista previa
  const [showPreview, setShowPreview] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    tipo: 'PDF',
    archivo: null,
    url: '',
    contenido: '',
    autor: '',
    tags: '',
    duracion: ''
  });

  const tipos = [
    { value: 'PDF', label: 'PDF' },
    { value: 'VIDEO', label: 'Video' },
    { value: 'TEXTO', label: 'Texto' }
  ];

  useEffect(() => {
    fetchRecursos();
  }, []);

  const fetchRecursos = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://api.aureweb.com/api/recursos/', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setRecursos(data);
      }
    } catch (error) {
      console.error('Error fetching recursos:', error);
    }
    setLoading(false);
  };

  const handlePreview = (recurso) => {
    setPreviewItem(recurso);
    setShowPreview(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let response;
      const url = editingRecurso 
        ? `https://api.aureweb.com/api/recursos/${editingRecurso.id}/`
        : 'https://api.aureweb.com/api/recursos/';
      
      const method = editingRecurso ? 'PUT' : 'POST';

      if (formData.tipo === 'PDF') {
        const formDataFile = new FormData();
        formDataFile.append('titulo', formData.titulo);
        formDataFile.append('descripcion', formData.descripcion);
        formDataFile.append('tipo', formData.tipo);
        formDataFile.append('autor', formData.autor);
        formDataFile.append('activo', 'true');
        
        const tagsArray = formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [];
        formDataFile.append('tags', JSON.stringify(tagsArray));
        
        if (formData.archivo) {
          formDataFile.append('archivo', formData.archivo);
        }

        response = await fetch(url, {
          method,
          credentials: 'include',
          body: formDataFile
        });
      } else {
        let payload = {
          titulo: formData.titulo,
          descripcion: formData.descripcion,
          tipo: formData.tipo,
          autor: formData.autor,
          tags: formData.tags,
          activo: true
        };

        if (formData.tipo === 'VIDEO') {
          payload.url = formData.url;
          if (formData.duracion) payload.duracion = formData.duracion;
        } else if (formData.tipo === 'TEXTO') {
          payload.contenido_texto = formData.contenido;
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
        await fetchRecursos();
        resetForm();
        setShowForm(false);
      } else {
        const errorText = await response.text();
        console.error('Error del servidor:', errorText);
        alert(`Error ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('Error saving recurso:', error);
      alert('Error de conexión al guardar el recurso');
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este recurso?')) return;

    try {
      const response = await fetch(`https://api.aureweb.com/api/recursos/${id}/`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        await fetchRecursos();
      }
    } catch (error) {
      console.error('Error deleting recurso:', error);
    }
  };

  const handleEdit = (recurso) => {
    setEditingRecurso(recurso);
    setFormData({
      titulo: recurso.titulo,
      descripcion: recurso.descripcion,
      tipo: recurso.tipo,
      archivo: null,
      url: recurso.url || '',
      contenido: recurso.contenido_texto || '',
      autor: recurso.autor || '',
      tags: recurso.tags || '',
      duracion: recurso.duracion || ''
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      titulo: '',
      descripcion: '',
      tipo: 'PDF',
      archivo: null,
      url: '',
      contenido: '',
      autor: '',
      tags: '',
      duracion: ''
    });
    setEditingRecurso(null);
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

  const filteredRecursos = recursos.filter(recurso => {
    const matchesSearch = recurso.titulo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterTipo === '' || recurso.tipo === filterTipo;
    return matchesSearch && matchesType;
  });

  return (
    <div className="recursos-manager">
      <style>{`
        .recursos-manager { font-family: 'Inter', Arial, serif; }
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
        .filters { background: white; padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .filters-grid { display: grid; grid-template-columns: 1fr 200px auto; gap: 1rem; align-items: end; }
        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: #333; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 0.75rem; border: 2px solid #e0e0e0; border-radius: 6px; font-size: 1rem; box-sizing: border-box; }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { outline: none; border-color: #ffc107; }
        .recursos-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
        .recurso-card { background: white; border-radius: 8px; padding: 1.5rem; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-left: 4px solid #ffc107; }
        .recurso-title { font-weight: 600; color: #183029; margin: 0 0 0.5rem 0; }
        .recurso-type { background: #f9f9f9; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; color: #183029; font-weight: 600; }
        .recurso-actions { display: flex; gap: 0.5rem; margin-top: 1rem; flex-wrap: wrap; }
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modal-content { background: white; border-radius: 12px; padding: 2rem; max-width: 600px; max-height: 90vh; overflow-y: auto; width: 100%; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-title { color: #183029; margin: 0; }
        .close-btn { background: none; border: none; font-size: 1.5rem; cursor: pointer; padding: 0.5rem; }
        .file-input-wrapper { position: relative; display: inline-block; width: 100%; }
        .file-input { width: 100%; padding: 0.75rem; border: 2px dashed #e0e0e0; border-radius: 6px; background: #f9f9f9; text-align: center; cursor: pointer; transition: all 0.3s ease; }
        .file-input:hover { border-color: #ffc107; background: #fff; }
        .file-input input[type="file"] { position: absolute; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
        .file-selected { border-color: #28a745; background: #f8fff9; color: #28a745; }
        .file-info { margin-top: 0.5rem; font-size: 0.9rem; color: #666; }
        @media (max-width: 768px) { .filters-grid { grid-template-columns: 1fr; } .recursos-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div className="header">
        <h2>Gestión de Recursos</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Crear Recurso
        </button>
      </div>

      <div className="filters">
        <div className="filters-grid">
          <div className="form-group">
            <label>Buscar recursos</label>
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

          <button className="btn btn-primary" onClick={fetchRecursos}>
            Refrescar
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{textAlign: 'center', padding: '2rem'}}>Cargando recursos...</div>
      ) : (
        <div className="recursos-grid">
          {filteredRecursos.map(recurso => (
            <div key={recurso.id} className="recurso-card">
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem'}}>
                <div style={{flex: 1}}>
                  <h3 className="recurso-title">{recurso.titulo}</h3>
                  <span className="recurso-type">{recurso.tipo}</span>
                </div>
              </div>
              
              <p style={{margin: '0.5rem 0', color: '#666', fontSize: '0.9rem'}}>
                {recurso.descripcion}
              </p>
              
              {recurso.tipo === 'PDF' && (
                <div>
                  {recurso.archivo && (
                    <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                      <strong>Archivo:</strong> {recurso.archivo}
                    </p>
                  )}
                  {recurso.archivo_url && (
                    <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                      <a href={recurso.archivo_url} target="_blank" rel="noopener noreferrer" style={{color: '#ffc107'}}>
                        Ver PDF
                      </a>
                    </p>
                  )}
                </div>
              )}
              
              {recurso.tipo === 'VIDEO' && recurso.url && (
                <div>
                  <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                    <strong>URL:</strong> {recurso.url.substring(0, 50)}...
                  </p>
                  {recurso.duracion && (
                    <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                      <strong>Duración:</strong> {recurso.duracion}
                    </p>
                  )}
                </div>
              )}
              
              {recurso.tipo === 'TEXTO' && recurso.contenido_texto && (
                <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                  <strong>Contenido:</strong> {recurso.contenido_texto.substring(0, 100)}...
                </p>
              )}
              
              {recurso.autor && (
                <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                  <strong>Autor:</strong> {recurso.autor}
                </p>
              )}
              
              {recurso.tags && (
                <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                  <strong>Tags:</strong> {recurso.tags}
                </p>
              )}

              <div className="recurso-actions">
                <button className="btn btn-preview" onClick={() => handlePreview(recurso)}>
                  Vista Previa
                </button>
                <button className="btn btn-edit" onClick={() => handleEdit(recurso)}>
                  Editar
                </button>
                <button className="btn btn-delete" onClick={() => handleDelete(recurso.id)}>
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingRecurso ? 'Editar Recurso' : 'Crear Recurso'}
              </h3>
              <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>

            <div>
              <div className="form-group">
                <label>Título *</label>
                <input
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => setFormData({...formData, titulo: e.target.value})}
                  placeholder="Título del recurso"
                  required
                />
              </div>

              <div className="form-group">
                <label>Descripción *</label>
                <textarea
                  rows="4"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  placeholder="Descripción del recurso"
                  required
                />
              </div>

              <div className="form-group">
                <label>Tipo *</label>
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

              <div className="tipo-info">
                {formData.tipo === 'PDF' && "Para documentos PDF: sube un archivo PDF (máximo 10MB)"}
                {formData.tipo === 'VIDEO' && "Para videos: proporciona la URL (YouTube, Vimeo, etc.)"}
                {formData.tipo === 'TEXTO' && "Para artículos: escribe el contenido completo del texto"}
              </div>

              {formData.tipo === 'PDF' && (
                <div className="form-group">
                  <label>Archivo PDF *</label>
                  <div className="file-input-wrapper">
                    <div className={`file-input ${formData.archivo ? 'file-selected' : ''}`}>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        required={!editingRecurso}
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
                  {editingRecurso && (
                    <div className="file-info" style={{color: '#666', marginTop: '0.5rem'}}>
                      Deja vacío para mantener el archivo actual
                    </div>
                  )}
                </div>
              )}

              {formData.tipo === 'VIDEO' && (
                <>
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
                  <div className="form-group">
                    <label>Duración</label>
                    <input
                      type="text"
                      value={formData.duracion}
                      onChange={(e) => setFormData({...formData, duracion: e.target.value})}
                      placeholder="25 minutos"
                    />
                  </div>
                </>
              )}

              {formData.tipo === 'TEXTO' && (
                <div className="form-group">
                  <label>Contenido del texto *</label>
                  <textarea
                    rows="8"
                    value={formData.contenido}
                    onChange={(e) => setFormData({...formData, contenido: e.target.value})}
                    placeholder="Contenido completo del artículo..."
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label>Autor</label>
                <input
                  type="text"
                  value={formData.autor}
                  onChange={(e) => setFormData({...formData, autor: e.target.value})}
                  placeholder="Nombre del autor"
                />
              </div>

              <div className="form-group">
                <label>Tags</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({...formData, tags: e.target.value})}
                  placeholder="Tags separados por comas: clima,educación,mendoza"
                />
              </div>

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
                  {loading ? 'Guardando...' : (editingRecurso ? 'Actualizar' : 'Crear')} Recurso
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Vista Previa */}
      {showPreview && (
        <VistaPreviaModal
          isOpen={showPreview}
          onClose={() => setShowPreview(false)}
          tipo="recurso"
          item={previewItem}
          isAdmin={true}
        />
      )}
    </div>
  );
};

export default RecursosManager;