import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Header.css';
import logoImage from '../img/logo blanco.png';
import { useAuth } from '../Context/AuthContext';
import LoginModal from './LoginModal';

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLinkClick = () => setMenuOpen(false);

  return (
    <header className="app-header">
      <div className="logo-container">
        <img src={logoImage} alt="Logo Cuyo Sostenible" className="logo-img" />
        <NavLink to="/" className="logo-text" onClick={handleLinkClick}>
          Cuyo Sostenible
        </NavLink>
      </div>
      <nav className={`main-nav ${menuOpen ? 'open' : ''}`}>
        <ul>
          <li>
            <NavLink to="/" end onClick={handleLinkClick}>Inicio</NavLink>
          </li>
          <li>
            <NavLink to="/quienes-somos" onClick={handleLinkClick}>Nosotros</NavLink>
          </li>
          <li>
            <NavLink to="/sponsors" onClick={handleLinkClick}>Partners</NavLink>
          </li>
          {user && (user.is_staff || user.is_superuser) && (
            <li>
              <NavLink to="/admin" onClick={handleLinkClick}>Administración</NavLink>
            </li>
          )}
          <li>
            {!user && (
          <button onClick={() => setShowLogin(true)} className="btn-header">
            Iniciar sesión
          </button>
        )}
        {user && (

            <button onClick={() => { logout(); navigate('/'); }} className="btn-header">
              Cerrar sesión
            </button>

        )}
          </li>
        </ul>
      </nav>
      <button
        className={`hamburger ${menuOpen ? 'open' : ''}`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        <span />
        <span />
        <span />
      </button>
      <LoginModal visible={showLogin} onClose={() => setShowLogin(false)} />
    </header>
  );
};

export default Header;
