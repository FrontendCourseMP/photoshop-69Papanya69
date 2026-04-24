import React from 'react';
import './Header.css';

export const Header: React.FC = () => {
  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-title">
          <i className="fas fa-image"></i>
          <h1>Image Editor</h1>
        </div>
        <nav className="header-menu">
          <div className="menu-group">
            <span className="menu-label">File</span>
          </div>
          <div className="menu-group">
            <span className="menu-label">Edit</span>
          </div>
          <div className="menu-group">
            <span className="menu-label">Image</span>
          </div>
          <div className="menu-group">
            <span className="menu-label">Tools</span>
          </div>
        </nav>
      </div>
      <div className="header-info">
        <span><i className="fas fa-file"></i> GB7 • PNG • JPG</span>
      </div>
    </header>
  );
};
