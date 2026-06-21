import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { Link } from "react-router-dom";
function AdminDashboard({ setToken }) {
  const [stats, setStats] = useState(null);
  const [message, setMessage] = useState("");

  const getAdminDashboard = async () => {
    try {
      const response = await API.get("/admin/dashboard");
      setStats(response.data);
      console.log("Admin Dashboard:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Failed to load admin dashboard ❌");
    }
  };

  useEffect(() => {
    getAdminDashboard();
  }, []);

  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="text-start mb-4">
          <span className="font-serif-subtitle d-block mb-1">System administrator console</span>
          <h2 className="gradient-text-earth font-heading mb-2">Admin Dashboard 👑</h2>
          <p className="text-muted m-0">System overview and statistics.</p>
        </div>

        {message && <div className="alert alert-danger">{message}</div>}

        {!stats ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2 text-muted">Calculating administrative overview...</p>
          </div>
        ) : (
          <>
            <div className="row g-4 mt-2">
              <div className="col-md-4">
                <div className="card shadow-sm h-100">
                  <div className="card-body text-center d-flex flex-column align-items-center justify-content-center">
                    <div className="card-icon-container">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    </div>
                    <h5 className="m-0 text-muted">Total Users</h5>
                    <h3 className="mt-2 text-dark">{stats.totalUsers}</h3>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card shadow-sm h-100">
                  <div className="card-body text-center d-flex flex-column align-items-center justify-content-center">
                    <div className="card-icon-container" style={{ color: "var(--accent-teal)" }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </div>
                    <h5 className="m-0 text-muted">Active Users</h5>
                    <h3 className="mt-2 text-success">{stats.activeUsers}</h3>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card shadow-sm h-100">
                  <div className="card-body text-center d-flex flex-column align-items-center justify-content-center">
                    <div className="card-icon-container" style={{ color: "var(--accent-red)" }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="18" y1="8" x2="22" y2="12"/><line x1="22" y1="8" x2="18" y2="12"/></svg>
                    </div>
                    <h5 className="m-0 text-muted">Inactive Users</h5>
                    <h3 className="mt-2 text-danger">{stats.inactiveUsers}</h3>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="card shadow-sm h-100">
                  <div className="card-body text-center d-flex flex-column align-items-center justify-content-center">
                    <div className="card-icon-container" style={{ color: "var(--accent-blue)" }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                    </div>
                    <h5 className="m-0 text-muted">Total Files</h5>
                    <h3 className="mt-2 text-dark">{stats.totalFiles}</h3>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="card shadow-sm h-100">
                  <div className="card-body text-center d-flex flex-column align-items-center justify-content-center">
                    <div className="card-icon-container" style={{ color: "var(--accent-teal)" }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>
                    </div>
                    <h5 className="m-0 text-muted">Total Storage Used</h5>
                    <h3 className="mt-2 text-success">{stats.totalStorageUsed} bytes</h3>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pb-5 d-flex gap-2">
              <Link to="/admin-users" className="btn btn-primary d-flex align-items-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                Manage Users
              </Link>
              <Link to="/audit-logs" className="btn btn-secondary d-flex align-items-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                Audit Logs
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default AdminDashboard;
