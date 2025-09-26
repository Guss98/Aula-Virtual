import React, { useState } from 'react';
import './Admin.css';

import AulaVirtualSection from '../Components/AulaVirtualSection';
import { useAuth } from '../Context/AuthContext';



const getMenuItems = (isSuperuser) => {
  const items = [
    { key: 'denuncias', label: 'Puntos Denunciados', icon: '🚩' },
    { key: 'ferias', label: 'Ferias', icon: '🛍️' },
    { key: 'noticias', label: 'Noticias', icon: '📰' },
    { key: 'publicidad', label: 'Publicidad', icon: '📰' }
    
  ];
  if (isSuperuser) {
    items.push({ key: 'crear-admin', label: 'Crear Admin', icon: '👑' });
  }
  return items;
};


const AdminPanel = () => {
  const [tab, setTab] = useState('denuncias');
  const { user } = useAuth();
  const menuItems = [
  { key: 'denuncias', label: 'Puntos Denunciados', icon: '🚩' },
  { key: 'ferias', label: 'Ferias', icon: '🛍️' },
  { key: 'noticias', label: 'Noticias', icon: '📰' },
  { key: 'destacar', label: 'Puntos', icon: '📍' },
  { key: 'publicidad', label: 'Publicidad', icon: '📈' },
  { key: 'aula-virtual', label: 'Aula Virtual', icon: '🎓' }
];

if (user?.is_superuser) {
  menuItems.push({ key: 'crear-admin', label: 'Crear Admin', icon: '👑' });
}


  // Solo permite ver si está logueado y es staff/superuser
  if (!user || (!user.is_staff && !user.is_superuser)) {
    return <div className="dashboard-container"><p>No autorizado. Iniciá sesión como administrador.</p></div>;
  }

  return (
    <div className="dashboard-container">
      <aside className="dashboard-menu">
        <div className="menu-header">
          <h2>Admin</h2>
        </div>
        {menuItems.map(item => (
  <button
    key={item.key}
    className={`menu-btn ${tab === item.key ? 'active' : ''}`}
    onClick={() => setTab(item.key)}
  >
    <span className="menu-icon">{item.icon}</span>
    {item.label}
  </button>
))}

      </aside>
      <main className="dashboard-content">
        <h1 className="dashboard-title">Panel de Administración</h1>
        <div className="panel-content">
          {tab === 'aula-virtual' && <AulaVirtualSection />}

        </div>
      </main>

    </div>
  );
};

export default AdminPanel;
