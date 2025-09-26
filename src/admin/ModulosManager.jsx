import React, { useState, useEffect } from 'react';

const ModulosManager = () => {
  const [modulos, setModulos] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingModulo, setEditingModulo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCurso, setFilterCurso] = useState('');

  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    orden: 1,
    curso: '',
    activo: true
  });

  useEffect(() => {
    fetchModulos();
    fetchCursos();
  }, []);

  const fetchModulos = async () => {
    setLoading(true);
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
    setLoading(false);
  };

  const fetchCursos = async () => {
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Crear módulo vacío (según la documentación es correcto)
      const payload = {
        titulo: formData.titulo,
        descripcion: formData.descripcion,
        orden: parseInt(formData.orden),
        curso: parseInt(formData.curso),
        activo: formData.activo
      };

      console.log('Creando módulo vacío:', payload);

      const url = editingModulo 
        ? `https://api.aureweb.com/api/aula/modulos/${editingModulo.id}/`
        : 'https://api.aureweb.com/api/aula/modulos/';
      
      const method = editingModulo ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const responseData = await response.json();
        console.log('Módulo creado/actualizado:', responseData);
        
        // Los contenidos se crearán por separado después del módulo
        // Por ahora, solo mostramos mensaje informativo si es necesario
        
        await fetchModulos();
        resetForm();
        setShowForm(false);
      } else {
        const errorText = await response.text();
        console.error('Error del servidor:', errorText);
        alert('Error ' + response.status + ': ' + errorText);
      }
    } catch (error) {
      console.error('Error saving modulo:', error);
      alert('Error de conexión al guardar el módulo');
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este módulo?')) return;

    try {
      const response = await fetch(`https://api.aureweb.com/api/aula/modulos/${id}/`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        await fetchModulos();
      }
    } catch (error) {
      console.error('Error deleting modulo:', error);
    }
  };

  const handleEdit = (modulo) => {
    setEditingModulo(modulo);
    setFormData({
      titulo: modulo.titulo || modulo.nombre,
      descripcion: modulo.descripcion,
      orden: modulo.orden,
      curso: modulo.curso || '',
      activo: modulo.activo !== false
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      titulo: '',
      descripcion: '',
      orden: 1,
      curso: '',
      activo: true
    });
    setEditingModulo(null);
  };

  const getCursoName = (cursoId) => {
    if (!cursoId) return 'Sin curso asignado';
    const curso = cursos.find(c => c.id === cursoId);
    return curso ? (curso.titulo || curso.nombre) : `Curso ${cursoId}`;
  };

  const filteredModulos = modulos.filter(modulo => {
    const matchesSearch = (modulo.titulo || modulo.nombre || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCurso = filterCurso === '' || (modulo.curso && modulo.curso.toString() === filterCurso);
    return matchesSearch && matchesCurso;
  });

  return (
    <div className="modulos-manager">
      <style>{`
        .modulos-manager { font-family: 'Inter', Arial, serif; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .header h2 { color: #183029; margin: 0; }
        .btn { padding: 0.75rem 1.5rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; transition: all 0.3s ease; }
        .btn-primary { background: #ffc107; color: #183029; }
        .btn-primary:hover { background: #ffb300; }
        .btn-edit { background: #a5d6a7; color: #183029; padding: 0.5rem 1rem; font-size: 0.9rem; }
        .btn-delete { background: #ff4757; color: white; padding: 0.5rem 1rem; font-size: 0.9rem; }
        .btn-delete:hover { background: #ff3838; }
        .filters { background: white; padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .filters-grid { display: grid; grid-template-columns: 1fr 200px auto; gap: 1rem; align-items: end; }
        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; color: #333; }
        .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 0.75rem; border: 2px solid #e0e0e0; border-radius: 6px; font-size: 1rem; box-sizing: border-box; }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { outline: none; border-color: #ffc107; }
        .modulos-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
        .modulo-card { background: white; border-radius: 8px; padding: 1.5rem; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-left: 4px solid #ffc107; }
        .modulo-title { font-weight: 600; color: #183029; margin: 0 0 0.5rem 0; }
        .modulo-curso { background: #f9f9f9; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; color: #183029; font-weight: 600; }
        .sin-curso { background: #ffe6e6; color: #666; }
        .modulo-actions { display: flex; gap: 0.5rem; margin-top: 1rem; }
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modal-content { background: white; border-radius: 12px; padding: 2rem; max-width: 700px; max-height: 90vh; overflow-y: auto; width: 100%; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .modal-title { color: #183029; margin: 0; }
        .close-btn { background: none; border: none; font-size: 1.5rem; cursor: pointer; padding: 0.5rem; }
        .checkbox-group { display: flex; align-items: center; gap: 0.5rem; }
        .status-badge { padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
        .status-active { background: #d4edda; color: #155724; }
        .status-inactive { background: #f8d7da; color: #721c24; }
        .recursos-section { margin-top: 2rem; padding: 1.5rem; background: #f9f9f9; border-radius: 8px; }
        .recursos-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1rem; max-height: 300px; overflow-y: auto; }
        .recurso-item { padding: 1rem; background: white; border-radius: 6px; border: 2px solid #e0e0e0; cursor: pointer; transition: all 0.3s ease; }
        .recurso-item:hover { border-color: #ffc107; }
        .recurso-item.selected { border-color: #ffc107; background: rgba(255, 193, 7, 0.1); }
        .recurso-tipo { font-size: 0.7rem; color: #666; font-weight: 600; text-transform: uppercase; }
        .recurso-titulo { font-weight: 600; margin: 0.25rem 0; }
        .info-note { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 6px; padding: 1rem; margin-bottom: 1rem; font-size: 0.9rem; }
        @media (max-width: 768px) { .filters-grid { grid-template-columns: 1fr; } .modulos-grid { grid-template-columns: 1fr; } .recursos-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div className="header">
        <h2>Gestión de Módulos</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Crear Módulo
        </button>
      </div>

      <div className="filters">
        <div className="filters-grid">
          <div className="form-group">
            <label>Buscar módulos</label>
            <input
              type="text"
              placeholder="Buscar por título..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label>Filtrar por curso</label>
            <select value={filterCurso} onChange={(e) => setFilterCurso(e.target.value)}>
              <option value="">Todos los módulos</option>
              {cursos.map(curso => (
                <option key={curso.id} value={curso.id}>{curso.titulo || curso.nombre}</option>
              ))}
            </select>
          </div>

          <button className="btn btn-primary" onClick={fetchModulos}>
            Refrescar
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{textAlign: 'center', padding: '2rem'}}>Cargando módulos...</div>
      ) : (
        <div className="modulos-grid">
          {filteredModulos.map(modulo => (
            <div key={modulo.id} className="modulo-card">
              <div style={{marginBottom: '1rem'}}>
                <h3 className="modulo-title">{modulo.titulo || modulo.nombre}</h3>
                <div style={{display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem'}}>
                  <span className={`modulo-curso ${!modulo.curso ? 'sin-curso' : ''}`}>
                    {getCursoName(modulo.curso)}
                  </span>
                  <span className={`status-badge ${modulo.activo !== false ? 'status-active' : 'status-inactive'}`}>
                    {modulo.activo !== false ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>
              
              <p style={{margin: '0.5rem 0', color: '#666', fontSize: '0.9rem'}}>
                {modulo.descripcion}
              </p>
              
              <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                <strong>Orden:</strong> {modulo.orden}
              </p>
              
              {modulo.contenidos && (
                <p style={{margin: '0.5rem 0', fontSize: '0.9rem'}}>
                  <strong>Contenidos:</strong> {modulo.contenidos.length}
                </p>
              )}

              <div className="modulo-actions">
                <button className="btn btn-edit" onClick={() => handleEdit(modulo)}>
                  Editar
                </button>
                <button className="btn btn-delete" onClick={() => handleDelete(modulo.id)}>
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
                {editingModulo ? 'Editar Módulo' : 'Crear Módulo'}
              </h3>
              <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>

            <div>
              <div className="info-note">
                <strong>Información:</strong> Los módulos requieren estar asociados a un curso existente.
              </div>

              <div className="form-group">
                <label>Título del módulo *</label>
                <input
                  type="text"
                  value={formData.titulo} // CAMBIADO: de 'nombre' a 'titulo'
                  onChange={(e) => setFormData({...formData, titulo: e.target.value})} // CAMBIADO
                  placeholder="Conceptos Básicos"
                  required
                />
              </div>

              <div className="form-group">
                <label>Descripción *</label>
                <textarea
                  rows="4"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  placeholder="Introducción a los conceptos fundamentales"
                  required
                />
              </div>

              <div className="form-group">
                <label>Curso *</label>
                <select
                  value={formData.curso}
                  onChange={(e) => setFormData({...formData, curso: e.target.value})}
                  required
                >
                  <option value="">Seleccionar curso</option>
                  {cursos.map(curso => (
                    <option key={curso.id} value={curso.id}>{curso.titulo || curso.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Orden</label>
                <input
                  type="number"
                  value={formData.orden}
                  onChange={(e) => setFormData({...formData, orden: e.target.value})}
                  min="1"
                />
              </div>

              <div className="form-group">
                <div className="checkbox-group">
                  <input
                    type="checkbox"
                    id="activo"
                    checked={formData.activo}
                    onChange={(e) => setFormData({...formData, activo: e.target.checked})}
                  />
                  <label htmlFor="activo">Módulo activo</label>
                </div>
              </div>

              <div className="info-note" style={{marginTop: '1rem'}}>
                <strong>Nota:</strong> El módulo se creará vacío. Los contenidos (videos, textos, PDFs) se pueden agregar después desde la sección de Contenidos.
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
                  {loading ? 'Guardando...' : (editingModulo ? 'Actualizar' : 'Crear')} Módulo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModulosManager;