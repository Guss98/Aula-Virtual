import axios from 'axios';

const instance = axios.create({
  baseURL: 'https://api.aureweb.com',
  withCredentials: true, // CRÍTICO: Para que las cookies de sesión se envíen
  headers: {
    'Content-Type': 'application/json',
  }
});

// Interceptor simplificado - solo para logging, sin tokens
instance.interceptors.request.use(
  (config) => {
    console.log('Enviando petición a:', config.url);
    console.log('Con cookies de sesión (withCredentials: true)');
    
    // NO agregar tokens - el backend usa autenticación por sesión
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores
instance.interceptors.response.use(
  (response) => {
    console.log('Respuesta exitosa:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.log('Error en respuesta:', error.response?.status, error.config?.url);
    
    if (error.response?.status === 401) {
      console.log('Error 401: Sesión expirada o no válida');
      // Limpiar usuario del localStorage
      localStorage.removeItem('user_info');
    }
    return Promise.reject(error);
  }
);

export default instance;