import React, { createContext, useContext, useState, useEffect } from 'react';

const AdminAuthContext = createContext();

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // Leer admin guardado al iniciar
  useEffect(() => {
    const savedAdmin = localStorage.getItem("admin_info");
    if (savedAdmin) {
      try {
        const adminData = JSON.parse(savedAdmin);
        setAdmin(adminData);
      } catch (error) {
        console.error('Error parsing admin info:', error);
        localStorage.removeItem("admin_info");
      }
    }
    setLoading(false);
  }, []);

  // Guardar admin en localStorage cada vez que cambia
  useEffect(() => {
    if (admin) {
      localStorage.setItem("admin_info", JSON.stringify(admin));
    } else {
      localStorage.removeItem("admin_info");
    }
  }, [admin]);

  // Login específico para administradores
  const loginAdmin = async (username, password) => {
    try {
      const response = await fetch('https://api.aureweb.com/api/token/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ username, password })
      });

      if (!response.ok) {
        throw new Error('Credenciales incorrectas');
      }

      const userData = await response.json();
      
      // Verificar que el usuario es admin
      if (userData.is_staff || userData.is_superuser || userData.user_type === 'admin') {
        // Agregar información sobre si es super admin
        const adminData = {
          ...userData,
          isSuperAdmin: username === 'aure' // Identificar super admin
        };
        
        setAdmin(adminData);
        return adminData;
      } else {
        throw new Error('Usuario sin permisos de administrador');
      }
      
    } catch (error) {
      console.error('Admin login error:', error);
      throw error;
    }
  };

  // Registrar nuevo administrador (solo super admin)
  const registerAdmin = async (adminData) => {
    if (!admin?.isSuperAdmin) {
      throw new Error('Solo el super administrador puede crear nuevos administradores');
    }

    try {
      const response = await fetch('https://api.aureweb.com/api/admin-users/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(adminData)
      });

      if (!response.ok) {
        const errorData = await response.text();
        try {
          const errorJson = JSON.parse(errorData);
          throw new Error(errorJson.message || 'Error al crear administrador');
        } catch {
          throw new Error(`Error al crear administrador: ${response.status}`);
        }
      }

      return await response.json();
    } catch (error) {
      console.error('Admin registration error:', error);
      throw error;
    }
  };

  const logoutAdmin = async () => {
    try {
      await fetch('https://api.aureweb.com/api/auth/logout/', {
        method: 'POST',
        credentials: 'include'
      });
      setAdmin(null);
      localStorage.removeItem("admin_info");
    } catch (error) {
      console.error('Admin logout error:', error);
      setAdmin(null);
      localStorage.removeItem("admin_info");
    }
  };

  const isAdminAuthenticated = () => {
    return admin !== null;
  };

  const isSuperAdmin = () => {
    return admin?.isSuperAdmin === true;
  };

  return (
    <AdminAuthContext.Provider value={{ 
      admin, 
      loginAdmin, 
      registerAdmin,
      logoutAdmin, 
      loading,
      isAdminAuthenticated,
      isSuperAdmin
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}