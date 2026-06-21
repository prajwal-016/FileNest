import { useNavigate, useLocation, Link } from "react-router-dom";

function Navbar({ setToken }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    navigate("/");
  };

  const isActive = (path) => {
    return location.pathname === path ? "active-nav-item" : "";
  };

  return (
    <>
      {/* Premium Nuxt-style continuous loading shimmer line */}
      <div className="top-loading-bar"></div>

      <nav className="navbar navbar-expand-lg">
        <div className="container">
          <Link className="navbar-brand fw-bold d-flex align-items-center" to="/dashboard">
            <img src="/logo.png" alt="FileNest Logo" style={{ height: "48px", marginRight: "8px" }} />
            <span className="gradient-text-earth font-heading">FileNest</span>
          </Link>
          
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-3">
              <li className={`nav-item ${isActive("/dashboard")}`}>
                <Link className="nav-link" to="/dashboard">
                  Dashboard
                </Link>
              </li>
              <li className={`nav-item ${isActive("/my-files")}`}>
                <Link className="nav-link" to="/my-files">
                  My Files
                </Link>
              </li>
              <li className={`nav-item ${isActive("/folders")}`}>
                <Link className="nav-link" to="/folders">
                  Folders
                </Link>
              </li>
              <li className={`nav-item ${isActive("/shared-with-me")}`}>
                <Link className="nav-link" to="/shared-with-me">
                  Shared With Me
                </Link>
              </li>
              <li className={`nav-item ${isActive("/shared-by-me")}`}>
                <Link className="nav-link" to="/shared-by-me">
                  Shared By Me
                </Link>
              </li>
              <li className={`nav-item ${isActive("/public-links")}`}>
                <Link className="nav-link" to="/public-links">
                  Public Links
                </Link>
              </li>
              <li className={`nav-item ${isActive("/recycle-bin")}`}>
                <Link className="nav-link" to="/recycle-bin">
                  Recycle Bin
                </Link>
              </li>
              <li className={`nav-item ${isActive("/storage")}`}>
                <Link className="nav-link" to="/storage">
                  Storage
                </Link>
              </li>
            </ul>
            <button className="btn btn-primary d-flex align-items-center px-4" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}

export default Navbar;
