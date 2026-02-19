import { Link, useLocation } from 'react-router-dom';

function Navbar() {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">&#9874;</span>
        <span className="brand-name">MotoTaller</span>
      </div>
      <div className="navbar-links">
        <Link to="/"    className={`nav-link ${location.pathname === '/'    ? 'active' : ''}`}>Ordenes</Link>
        <Link to="/new" className={`nav-link ${location.pathname === '/new' ? 'active' : ''}`}>Nueva Orden</Link>
      </div>
    </nav>
  );
}

export default Navbar;