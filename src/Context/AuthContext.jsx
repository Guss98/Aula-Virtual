import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "../AxiosInstance"; // Tu instancia de axios configurada

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Leer usuario guardado al iniciar
  useEffect(() => {
    const savedUser = localStorage.getItem("user_info");
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
      } catch (error) {
        console.error('Error parsing user info:', error);
        localStorage.removeItem("user_info");
      }
    }
    setLoading(false);
  }, []);

  // Guardar usuario en localStorage cada vez que cambia
  useEffect(() => {
    if (user) {
      localStorage.setItem("user_info", JSON.stringify(user));
    } else {
      localStorage.removeItem("user_info");
    }
  }, [user]);

  const login = async (username, password) => {
    try {
      const response = await axios.post("/api/token/", { 
        username, 
        password 
      });
      
      console.log('Login response (autenticación por sesión):', response.data);
      setUser(response.data);
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Llamar endpoint de logout para limpiar la sesión en el servidor
      await axios.post("/api/auth/logout/");
      setUser(null);
      localStorage.removeItem("user_info");
    } catch (error) {
      console.error('Logout error:', error);
      // Aún así, limpiar el estado local
      setUser(null);
      localStorage.removeItem("user_info");
    }
  };

  // Función para verificar si el usuario está autenticado
  const isAuthenticated = () => {
    return user !== null;
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      loading,
      isAuthenticated
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}