import React, { useState } from 'react';

const FormularioRegistroUsuarios = () => {
  const [tipoUsuario, setTipoUsuario] = useState('alumno'); // 'alumno' | 'admin'
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    nombre: '' // Solo para alumnos
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleTipoChange = (tipo) => {
    setTipoUsuario(tipo);
    setError('');
    setSuccess('');
    // Limpiar nombre si cambiamos a admin
    if (tipo === 'admin') {
      setFormData(prev => ({ ...prev, nombre: '' }));
    }
  };

  const validateForm = () => {
    if (!formData.username.trim()) {
      setError('El usuario es requerido');
      return false;
    }
    if (!formData.email.trim()) {
      setError('El email es requerido');
      return false;
    }
    if (!formData.password) {
      setError('La contraseña es requerida');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return false;
    }
    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return false;
    }
    if (tipoUsuario === 'alumno' && !formData.nombre.trim()) {
      setError('El nombre es requerido para alumnos');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      const endpoint = tipoUsuario === 'alumno' 
        ? '/api/auth/register/' 
        : '/api/admin-users/';
      
      const payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        ...(tipoUsuario === 'alumno' && { nombre: formData.nombre })
      };

      const response = await fetch(`https://api.aureweb.com${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const userData = await response.json();
        setSuccess(`¡${tipoUsuario === 'alumno' ? 'Alumno' : 'Administrador'} creado exitosamente!`);
        
        // Limpiar formulario
        setFormData({
          username: '',
          email: '',
          password: '',
          confirmPassword: '',
          nombre: ''
        });
        
        console.log('Usuario creado:', userData);
      } else {
        const errorData = await response.text();
        try {
          const errorJson = JSON.parse(errorData);
          setError(errorJson.message || `Error al crear ${tipoUsuario}`);
        } catch {
          setError(`Error al crear ${tipoUsuario}: ${response.status}`);
        }
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Error de conexión. Intenta nuevamente.');
    }

    setLoading(false);
  };

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      nombre: ''
    });
    setError('');
    setSuccess('');
  };

  return (
    <div className="formulario-registro">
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

        .formulario-registro {
          max-width: 500px;
          margin: 2rem auto;
          padding: 2rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          font-family: var(--font-secondary);
        }

        .form-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .form-header h2 {
          font-family: var(--font-primary);
          color: var(--primary-green);
          margin-bottom: 0.5rem;
          font-size: 2rem;
        }

        .form-header p {
          color: var(--neutral-dark);
          opacity: 0.8;
        }

        .tipo-selector {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 0.5rem;
          background: var(--neutral-light);
        }

        .tipo-btn {
          flex: 1;
          padding: 1rem;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-family: var(--font-secondary);
          font-weight: 600;
          transition: all 0.3s ease;
          background: transparent;
          color: var(--neutral-dark);
        }

        .tipo-btn.active {
          background: var(--primary-green);
          color: white;
          box-shadow: 0 2px 8px rgba(24, 48, 41, 0.3);
        }

        .tipo-btn:hover:not(.active) {
          background: rgba(24, 48, 41, 0.1);
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: var(--neutral-dark);
        }

        .form-group input {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid #e0e0e0;
          border-radius: 6px;
          font-size: 1rem;
          font-family: var(--font-secondary);
          box-sizing: border-box;
          transition: border-color 0.3s ease;
        }

        .form-group input:focus {
          outline: none;
          border-color: var(--secondary-green);
        }

        .form-group input:invalid {
          border-color: #e74c3c;
        }

        .required {
          color: #e74c3c;
        }

        .message {
          padding: 1rem;
          border-radius: 6px;
          margin-bottom: 1rem;
          font-weight: 500;
        }

        .error {
          background: #fee;
          color: #c33;
          border: 1px solid #fcc;
        }

        .success {
          background: #efe;
          color: #363;
          border: 1px solid #cfc;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          margin-top: 2rem;
        }

        .btn {
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          font-family: var(--font-secondary);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
          font-size: 1rem;
        }

        .btn-primary {
          background: var(--accent-gold);
          color: var(--primary-green);
          flex: 1;
        }

        .btn-primary:hover:not(:disabled) {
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
        }

        .btn-secondary:hover {
          background: var(--secondary-green);
          color: var(--primary-green);
        }

        .tipo-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.8rem;
          font-weight: 600;
          margin-left: 0.5rem;
        }

        .tipo-badge.alumno {
          background: rgba(165, 214, 167, 0.2);
          color: var(--primary-green);
        }

        .tipo-badge.admin {
          background: rgba(255, 193, 7, 0.2);
          color: #b8860b;
        }

        .info-box {
          background: var(--neutral-light);
          border-left: 4px solid var(--secondary-green);
          padding: 1rem;
          margin-bottom: 1.5rem;
          border-radius: 0 6px 6px 0;
        }

        .info-box h4 {
          margin: 0 0 0.5rem 0;
          color: var(--primary-green);
          font-family: var(--font-primary);
        }

        .info-box p {
          margin: 0;
          font-size: 0.9rem;
          color: var(--neutral-dark);
          opacity: 0.8;
        }

        @media (max-width: 600px) {
          .formulario-registro {
            margin: 1rem;
            padding: 1.5rem;
          }

          .form-header h2 {
            font-size: 1.5rem;
          }

          .tipo-selector {
            flex-direction: column;
            gap: 0.5rem;
          }

          .form-actions {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="form-header">
        <h2>Registro de Usuarios</h2>
        <p>Crear nuevos alumnos o administradores</p>
      </div>

      {/* Selector de tipo de usuario */}
      <div className="tipo-selector">
        <button
          type="button"
          className={`tipo-btn ${tipoUsuario === 'alumno' ? 'active' : ''}`}
          onClick={() => handleTipoChange('alumno')}
        >
          Alumno
        </button>
        <button
          type="button"
          className={`tipo-btn ${tipoUsuario === 'admin' ? 'active' : ''}`}
          onClick={() => handleTipoChange('admin')}
        >
          Administrador
        </button>
      </div>

      {/* Info box */}
      <div className="info-box">
        <h4>
          Creando: {tipoUsuario === 'alumno' ? 'Alumno' : 'Administrador'}
          <span className={`tipo-badge ${tipoUsuario}`}>
            {tipoUsuario === 'alumno' ? 'Estudiante' : 'Admin'}
          </span>
        </h4>
        <p>
          {tipoUsuario === 'alumno' 
            ? 'Los alumnos pueden acceder a cursos y módulos del aula virtual.'
            : 'Los administradores pueden gestionar contenido y usuarios.'
          }
        </p>
      </div>

      {/* Mensajes */}
      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      {/* Formulario */}
      <div>
        <div className="form-group">
          <label>
            Usuario <span className="required">*</span>
          </label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Nombre de usuario"
            required
          />
        </div>

        <div className="form-group">
          <label>
            Email <span className="required">*</span>
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="correo@ejemplo.com"
            required
          />
        </div>

        {/* Campo nombre solo para alumnos */}
        {tipoUsuario === 'alumno' && (
          <div className="form-group">
            <label>
              Nombre completo <span className="required">*</span>
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Juan Pérez"
              required
            />
          </div>
        )}

        <div className="form-group">
          <label>
            Contraseña <span className="required">*</span>
          </label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Mínimo 6 caracteres"
            required
            minLength="6"
          />
        </div>

        <div className="form-group">
          <label>
            Confirmar contraseña <span className="required">*</span>
          </label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Repetir contraseña"
            required
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={resetForm}
            disabled={loading}
          >
            Limpiar
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading 
              ? `Creando ${tipoUsuario}...` 
              : `Crear ${tipoUsuario === 'alumno' ? 'Alumno' : 'Administrador'}`
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default FormularioRegistroUsuarios;