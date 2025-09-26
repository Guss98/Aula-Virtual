import React, { useState } from 'react';
import { useAdminAuth } from './AdminAuthContext';

const AdminLoginForm = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { loginAdmin } = useAdminAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const adminData = await loginAdmin(formData.username, formData.password);
      console.log('Admin login exitoso:', adminData);
      
      if (onLoginSuccess) {
        onLoginSuccess(adminData);
      }
      
    } catch (error) {
      console.error('Error:', error);
      setError(error.message || 'Usuario o contraseña incorrectos');
    }

    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="admin-login-form">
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

        .admin-login-form {
          max-width: 450px;
          margin: 2rem auto;
          padding: 2.5rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          font-family: var(--font-secondary);
          border-top: 4px solid var(--accent-gold);
        }

        .admin-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .admin-header h2 {
          font-family: var(--font-primary);
          color: var(--primary-green);
          margin-bottom: 0.5rem;
          font-size: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .admin-badge {
          background: var(--accent-gold);
          color: var(--primary-green);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        .admin-header p {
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
          border-color: var(--accent-gold);
          box-shadow: 0 0 0 3px rgba(255, 193, 7, 0.1);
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

        .btn-admin-login {
          width: 100%;
          padding: 1rem;
          background: var(--accent-gold);
          color: var(--primary-green);
          border: none;
          border-radius: 8px;
          font-family: var(--font-secondary);
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          letter-spacing: 0.5px;
        }

        .btn-admin-login:hover:not(:disabled) {
          background: #ffb300;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 193, 7, 0.3);
        }

        .btn-admin-login:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .admin-features {
          margin-top: 2rem;
          padding: 1.5rem;
          background: var(--neutral-light);
          border-radius: 8px;
          border-left: 4px solid var(--accent-gold);
        }

        .admin-features h4 {
          margin: 0 0 1rem 0;
          color: var(--primary-green);
          font-family: var(--font-primary);
        }

        .admin-features ul {
          margin: 0;
          padding-left: 1.2rem;
          color: var(--neutral-dark);
        }

        .admin-features li {
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
        }

        @media (max-width: 600px) {
          .admin-login-form {
            margin: 1rem;
            padding: 2rem;
          }
        }
      `}</style>

      <div className="admin-header">
        <h2>
          Panel de Administración
          <span className="admin-badge">ADMIN</span>
        </h2>
        <p>Acceso exclusivo para administradores</p>
      </div>

      {error && <div className="error">{error}</div>}

      <div>
        <div className="form-group">
          <label>Usuario Administrador</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Tu usuario de administrador"
            required
          />
        </div>

        <div className="form-group">
          <label>Contraseña</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Tu contraseña"
            required
          />
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          className="btn-admin-login"
          disabled={loading}
        >
          {loading ? 'Verificando credenciales...' : 'Acceder al Panel'}
        </button>
      </div>

      <div className="admin-features">
        <h4>Panel de Administración</h4>
        <ul>
          <li>Gestionar recursos educativos (PDF, VIDEO, TEXTO)</li>
          <li>Crear y administrar cursos del aula virtual</li>
          <li>Organizar módulos y contenidos</li>
          <li>Supervisar inscripciones de estudiantes</li>
        </ul>
        
        <div style={{
          marginTop: '1rem',
          padding: '1rem',
          background: '#fff3cd',
          border: '1px solid #ffeaa7',
          borderRadius: '6px',
          fontSize: '0.85rem'
        }}>
          <strong>Nota:</strong> Para crear nuevos administradores, debe iniciar sesión el super administrador.
        </div>
      </div>
    </div>
  );
};

export default AdminLoginForm;