import React, { useState } from 'react';
import { useAdminAuth } from './AdminAuthContext';

const AdminRegisterForm = ({ onRegisterSuccess }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { registerAdmin } = useAdminAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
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
    if (!formData.first_name.trim()) {
      setError('El nombre es requerido');
      return false;
    }
    if (!formData.last_name.trim()) {
      setError('El apellido es requerido');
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
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      const adminData = await registerAdmin({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        first_name: formData.first_name,
        last_name: formData.last_name
      });

      setSuccess('¡Administrador creado exitosamente!');
      
      // Limpiar formulario
      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        first_name: '',
        last_name: ''
      });

      // Auto-regresar al dashboard después de 2 segundos
      setTimeout(() => {
        if (onRegisterSuccess) {
          onRegisterSuccess(adminData);
        }
      }, 2000);

    } catch (error) {
      setError(error.message);
    }

    setLoading(false);
  };

  const handleGoBack = () => {
    // Limpiar formulario y estado
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      first_name: '',
      last_name: ''
    });
    setError('');
    setSuccess('');
    
    // Volver al dashboard
    if (onRegisterSuccess) {
      onRegisterSuccess();
    }
  };

  return (
    <div className="admin-register-form">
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

        .admin-register-form {
          max-width: 500px;
          margin: 2rem auto;
          padding: 2.5rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          font-family: var(--font-secondary);
          border-top: 4px solid #ff4757;
        }

        .register-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .register-header h2 {
          font-family: var(--font-primary);
          color: var(--primary-green);
          margin-bottom: 0.5rem;
          font-size: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .super-admin-badge {
          background: #ff4757;
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        .register-header p {
          color: var(--neutral-dark);
          opacity: 0.8;
          margin: 0;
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
          padding: 0.875rem;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-size: 1rem;
          font-family: var(--font-secondary);
          box-sizing: border-box;
          transition: all 0.3s ease;
        }

        .form-group input:focus {
          outline: none;
          border-color: #ff4757;
          box-shadow: 0 0 0 3px rgba(255, 71, 87, 0.1);
        }

        .error {
          background: #fee;
          color: #c33;
          border: 1px solid #fcc;
          padding: 1rem;
          border-radius: 6px;
          margin-bottom: 1rem;
          font-weight: 500;
        }

        .success {
          background: #efe;
          color: #363;
          border: 1px solid #cfc;
          padding: 1rem;
          border-radius: 6px;
          margin-bottom: 1rem;
          font-weight: 500;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .button-group {
          display: flex;
          gap: 1rem;
          margin-top: 2rem;
        }

        .btn-back {
          flex: 1;
          padding: 1rem;
          background: var(--secondary-green);
          color: var(--primary-green);
          border: none;
          border-radius: 8px;
          font-family: var(--font-secondary);
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-back:hover {
          background: #90c695;
          transform: translateY(-1px);
        }

        .btn-create {
          flex: 2;
          padding: 1rem;
          background: #ff4757;
          color: white;
          border: none;
          border-radius: 8px;
          font-family: var(--font-secondary);
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          letter-spacing: 0.5px;
        }

        .btn-create:hover:not(:disabled) {
          background: #ff3838;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 71, 87, 0.3);
        }

        .btn-create:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .admin-note {
          background: #fff3cd;
          border: 1px solid #ffeaa7;
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 2rem;
          font-size: 0.9rem;
        }

        .admin-note strong {
          color: #b8860b;
        }

        @media (max-width: 600px) {
          .form-row {
            grid-template-columns: 1fr;
          }
          
          .admin-register-form {
            margin: 1rem;
            padding: 2rem;
          }

          .button-group {
            flex-direction: column;
            gap: 0.5rem;
          }

          .btn-back, .btn-create {
            flex: 1;
          }
        }
      `}</style>

      <div className="register-header">
        <h2>
          Crear Administrador
          <span className="super-admin-badge">SUPER ADMIN</span>
        </h2>
        <p>Registrar nuevo usuario administrador</p>
      </div>

      <div className="admin-note">
        <strong>Función exclusiva:</strong> Solo el super administrador puede crear nuevos administradores para el sistema.
      </div>

      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      <div>
        <div className="form-group">
          <label>Usuario *</label>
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
          <label>Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="admin@ejemplo.com"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Nombre *</label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              placeholder="Juan"
              required
            />
          </div>

          <div className="form-group">
            <label>Apellido *</label>
            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              placeholder="Pérez"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Contraseña *</label>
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
          <label>Confirmar contraseña *</label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Repetir contraseña"
            required
          />
        </div>

        <div className="button-group">
          <button
            type="button"
            onClick={handleGoBack}
            className="btn-back"
            disabled={loading}
          >
            ← Volver al Dashboard
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="btn-create"
            disabled={loading}
          >
            {loading ? 'Creando administrador...' : 'Crear Administrador'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminRegisterForm;