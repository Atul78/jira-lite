import React, { useState } from 'react';
import { Menu, Bell, Search, LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Header.css';

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="header-icon-btn" onClick={onMenuClick}>
          <Menu size={20} />
        </button>
        <div className="header-search">
          <Search size={14} className="search-icon" />
          <input type="text" placeholder="Search tasks, projects..." />
        </div>
      </div>

      <div className="header-right">
        <button className="header-icon-btn">
          <Bell size={18} />
        </button>

        <div className="user-menu">
          <button
            className="user-avatar-btn"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <div className="user-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <span className="user-name">{user?.name}</span>
          </button>

          {dropdownOpen && (
            <div className="user-dropdown">
              <div className="dropdown-info">
                <div className="user-avatar large">{user?.name?.charAt(0).toUpperCase()}</div>
                <div>
                  <div className="dropdown-name">{user?.name}</div>
                  <div className="dropdown-email">{user?.email}</div>
                </div>
              </div>
              <hr />
              <button className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                <User size={14} /> Profile
              </button>
              <button className="dropdown-item danger" onClick={handleLogout}>
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
