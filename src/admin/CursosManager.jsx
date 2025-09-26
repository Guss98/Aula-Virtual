import React, { useState, useEffect } from 'react';
import VistaPreviaModal from '../Components/VistaPreviaModal';

const CursosManager = () => {
  const [cursos, setCursos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCurso, setEditingCurso] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Estados para vista previa
  const [showPreview, setShowPreview] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);

  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    duracion_estimada: 120,
    nivel: 'BASICO',
    activo: true
  });

  const niveles = [
    { value: 'BASICO', label: 'Básico' },
    { value: 'INTERMEDIO', label: 'Intermedio' },
    { value: 'AVANZADO', label: 'Avanzado' }
  ];

  useEffect(() => {
    fetchCursos();
  }, []);

  const fetchCursos = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://api.aureweb.com/api/aula/cursos/', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setCursos(data);
      }
    } catch (error) {
      console.error('Error fetching cursos:', error);
    }
    setLoading(false);
  };

  const handlePreview = (curso) => {
    setPreviewItem(curso);
    setShowPreview(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        duracion_estimada: parseInt(formData.duracion_estimada)
      };

      const url = editingCurso 
        ? `https://api.aureweb.com/api/aula/cursos/${editingCurso.id}/`
        : 'https://api.aureweb.com/api/aula/cursos/';
      
      const method = editingCurso ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        await fetchCursos();
        resetForm();
        setShowForm(false);
      } else {
        const errorText = await response.text();
        console.error('Error del servidor:', errorText);
        alert(`Error ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('Error saving curso:', error);
      alert('Error de conexión al guardar el curso');
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este curso?')) return;

    try {
      const response = await fetch(`https://api.aureweb.com/api/aula/cursos/${id}/`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        await fetchCursos();
      }
    } catch (error) {
      console.error('Error deleting curso:', error);
    }
  };

  const handleEdit = (curso) => {
    setEditingCurso(curso);
    setFormData({
      titulo: curso.titulo || curso.titulo,
      descripcion: curso.descripcion,
      duracion_estimada: curso.duracion_estimada || 120,
      nivel: curso.nivel || 'BASICO',
      activo: curso.activo !== false
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      titulo: '',
      descripcion: '',
      duracion_estimada: 120,
      nivel: 'BASICO',
      activo: true
    });
    setEditingCurso(null);
  };

  const filteredCursos = cursos.filter(curso => 
    (curso.titulo || curso.titulo || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="cursos-manager">
      <style>{`
        .cursos-manager { font-family: 'Inter', Arial, serif; }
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
        .search-bar { background: white; padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: #333; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 0.75rem; border: 2px solid #e0e0e0; border-radius: 6px; font-size: 1rem; box-sizing: border-box; }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { outline: none; border-color: #ffc107; }
        .cursos-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 1.5rem; }
        .curso-card { background: white; border-radius: 8px; padding: 1.5rem; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-left: 4px solid #ffc107; }
        .curso-title { font-weight: 600; color: #183029; margin: 0 0 0.5rem 0; font-size: 1.2rem; }
        .curso-nivel { background: #f9f9f9; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; color: #183029; font-weight: 600; display: inline-block; }
        .curso-actions { display: flex; gap: 0.5rem; margin-top: 1rem; flex-wrap: wrap; }
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modal-content { background: white; border-radius: 12px; padding: 2rem; max-width: 600px; max-height: 90vh; overflow-y: auto; width: 100%; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-title { color: #183029; margin: 0; }
        .close-btn { background: none; border: none; font-size: 1.5rem; cursor: pointer; padding: 0.5rem; }
        .checkbox-group { display: flex; align-items: center; gap: 0.5rem; }
        .status-badge { padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
        .status-active { background: #d4edda; color: #155724; }
        .status-inactive { background: #f8d7da; color: #721c24; }
        @media (max-width: 768px) { .cursos-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div className="header">
        <h2>Gestión de Cursos</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Crear Curso
        </button>
      </div>

      <div className="search-bar">
        <div className="form-group">
          <label>Buscar cursos</label>
          <input
            type="text"
            placeholder="Buscar por título..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div style={{textAlign: 'center', padding: '2rem'}}>Cargando cursos...</div>
      ) : (
        <div className="cursos-grid">
          {filteredCursos.map(curso => (
            <div key={curso.id} className="curso-card">
              <div style={{marginBottom: '1rem'}}>
                <h3 className="curso-title">{curso.titulo || curso.titulo}</h3>
                <div style={{display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem'}}>
                  <span className="curso-nivel">{curso.nivel || 'BASICO'}</span>
                  <span className={`status-badge ${curso.activo !== false ? 'status-active' : 'status-inactive'}`}>
                    {curso.activo !== false ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>
              
              <p style={{margin: '0.5rem 0', color: '#666', fontSize: '0.9rem'}}>
                {curso.descripcion}
              </p>
              
              <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                <strong>Duración estimada:</strong> {curso.duracion_estimada || 120} minutos
              </p>

              <div className="curso-actions">
                <button className="btn btn-preview" onClick={() => handlePreview(curso)}>
                  Vista Previa
                </button>
                <button className="btn btn-edit" onClick={() => handleEdit(curso)}>
                  Editar
                </button>
                <button className="btn btn-delete" onClick={() => handleDelete(curso.id)}>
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
                {editingCurso ? 'Editar Curso' : 'Crear Curso'}
              </h3>
              <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>

            <div>
              <div className="form-group">
                <label>Título del curso *</label>
                <input
                  type="text"
                  value={formData.titulo}
                  onChange={(e) => setFormData({...formData, titulo: e.target.value})}
                  placeholder="Introducción al Cambio Climático"
                  required
                />
              </div>

              <div className="form-group">
                <label>Descripción *</label>
                <textarea
                  rows="4"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  placeholder="Descripción del curso"
                  required
                />
              </div>

              <div className="form-group">
                <label>Duración estimada (minutos)</label>
                <input
                  type="number"
                  value={formData.duracion_estimada}
                  onChange={(e) => setFormData({...formData, duracion_estimada: e.target.value})}
                  min="1"
                />
              </div>

              <div className="form-group">
                <label>Nivel</label>
                <select
                  value={formData.nivel}
                  onChange={(e) => setFormData({...formData, nivel: e.target.value})}
                >
                  {niveles.map(nivel => (
                    <option key={nivel.value} value={nivel.value}>{nivel.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="activo"
                    checked={formData.activo}
                    onChange={(e) => setFormData({...formData, activo: e.target.checked})}
                  />
                  <label htmlFor="activo">Curso activo</label>
                </div>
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
                  {loading ? 'Guardando...' : (editingCurso ? 'Actualizar' : 'Crear')} Curso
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
          tipo="curso"
          item={previewItem}
          isAdmin={true}
        />
      )}
    </div>
  );
};

export default CursosManager;