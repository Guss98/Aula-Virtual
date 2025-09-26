import React, { useState } from 'react';

const LoginForm = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Función de login igual a la que funciona en tu otro proyecto
  const login = async (username, password) => {
    const response = await fetch('https://api.aureweb.com/api/token/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Equivale a withCredentials: true
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    return await response.json();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userData = await login(formData.username, formData.password);
      
      console.log('Login exitoso - userData:', userData);
      
      // Guardar en localStorage como en tu proyecto que funciona
      localStorage.setItem('user_info', JSON.stringify(userData));
      
      if (onLoginSuccess) {
        onLoginSuccess(userData);
      }
      
    } catch (error) {
      console.error('Error:', error);
      setError('Usuario o contraseña incorrectos');
    }

    setLoading(false);
  };

  return (
    <div className="login-form">
      {/* Tus estilos actuales */}
      <style>{`
        .login-form {
          max-width: 400px;
          margin: 2rem auto;
          padding: 2rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          font-family: var(--font-secondary);
        }
        /* ... resto de estilos ... */
      `}</style>

      <div className="login-header">
        <h2>Iniciar Sesión</h2>
        <p>Accede a tu cuenta del aula virtual</p>
      </div>

      {error && <div className="error">{error}</div>}

      <div>
        <div className="form-group">
          <label>Usuario</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={(e) => setFormData({...formData, username: e.target.value})}
            placeholder="Tu nombre de usuario"
            required
          />
        </div>

        <div className="form-group">
          <label>Contraseña</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            placeholder="Tu contraseña"
            required
          />
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          className="btn-login"
          disabled={loading}
        >
          {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
        </button>
      </div>
    </div>
  );
};

export default LoginForm;