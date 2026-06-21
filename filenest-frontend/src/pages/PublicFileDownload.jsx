import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api/axiosConfig";
import { formatBytes } from "../utils/formatUtils";

function PublicFileDownload() {
  const { token } = useParams();
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMetadata = async () => {
    try {
      setLoading(true);
      const response = await API.get(`/public/metadata/${token}`);
      setMetadata(response.data);
      setError("");
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError("This share link has expired or is invalid ❌");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchMetadata();
    }
  }, [token]);

  const handleDownload = () => {
    if (!metadata) return;
    // Trigger direct browser download
    const downloadUrl = `${API.defaults.baseURL}/public/download/${token}`;
    window.location.href = downloadUrl;
  };

  // Helper to determine icon based on file type
  const getFileIcon = (fileType) => {
    const type = fileType ? fileType.toLowerCase() : "";
    if (type.includes("pdf")) {
      return (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-danger">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="M9 15h3a1.5 1.5 0 0 0 0-3H9v4.5M9 13.5h3" />
        </svg>
      );
    }
    if (type.includes("image")) {
      return (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-success">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      );
    }
    if (type.includes("zip") || type.includes("rar") || type.includes("tar") || type.includes("compressed")) {
      return (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-warning">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="M12 12v3" />
          <path d="M10 12h4" />
          <path d="M10 15h4" />
          <path d="M12 18v-1" />
        </svg>
      );
    }
    if (type.includes("word") || type.includes("officedocument") || type.includes("text") || type.includes("txt")) {
      return (
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
          <polyline points="10 9 9 9 8 9" />
        </svg>
      );
    }
    // Default file icon
    return (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-secondary">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    );
  };

  const isImage = metadata?.fileType?.toLowerCase().includes("image");

  return (
    <div className="d-flex flex-column justify-content-center align-items-center min-vh-100 px-3">
      {/* Floating Logo/Brand Header */}
      <div className="position-absolute top-0 py-4 w-100 d-flex justify-content-center border-bottom bg-white shadow-sm" style={{ backdropFilter: "blur(10px)", backgroundColor: "rgba(255,255,255,0.85)" }}>
        <Link to="/" className="navbar-brand text-decoration-none">
          <svg className="nest-svg-glow" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
          <span className="gradient-text-earth font-heading fw-bold fs-4">FileNest</span>
        </Link>
      </div>

      <div className="w-100" style={{ maxWidth: "500px", marginTop: "100px" }}>
        {loading ? (
          <div className="card text-center p-5">
            <div className="card-body py-5">
              <div className="spinner-border text-success" role="status" style={{ width: "3.5rem", height: "3.5rem" }}>
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-4 text-muted">Retrieving shared file details...</p>
            </div>
          </div>
        ) : error ? (
          <div className="card border-danger text-center p-4">
            <div className="card-body">
              <div className="card-icon-container mb-3" style={{ backgroundColor: "rgba(239, 68, 68, 0.08)", color: "#ef4444" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
              <h4 className="font-heading mb-3 text-danger">Access Denied</h4>
              <p className="text-secondary mb-4">
                This share link has expired or has been revoked by the owner.
              </p>
              <div className="alert alert-danger mb-4 py-2">
                {error}
              </div>
              <Link to="/login" className="btn btn-primary px-4 py-2 text-decoration-none">
                Go to FileNest
              </Link>
            </div>
          </div>
        ) : (
          <div className="card text-center p-4">
            <div className="card-body">
              {/* File Icon / Preview Panel */}
              <div className="d-flex justify-content-center mb-4">
                {isImage ? (
                  <div className="position-relative overflow-hidden rounded-3 border bg-light shadow-sm d-flex align-items-center justify-content-center" style={{ width: "100%", maxHeight: "250px" }}>
                    <img
                      src={`${API.defaults.baseURL}/public/download/${token}`}
                      alt={metadata.fileName}
                      style={{ maxWidth: "100%", maxHeight: "250px", objectFit: "contain" }}
                      className="img-fluid"
                    />
                  </div>
                ) : (
                  <div className="card-icon-container" style={{ width: "80px", height: "80px", borderRadius: "16px" }}>
                    {getFileIcon(metadata.fileType)}
                  </div>
                )}
              </div>

              {/* File Details */}
              <span className="font-serif-subtitle d-block mb-1">A file has been shared with you</span>
              <h3 className="fs-4 text-dark font-heading mb-2 text-break" style={{ fontFamily: "var(--font-header)" }}>
                {metadata.fileName}
              </h3>
              
              <div className="d-flex justify-content-center gap-3 my-3">
                <span className="badge bg-secondary-subtle text-secondary px-3 py-2 border rounded-pill">
                  {metadata.fileType ? metadata.fileType.split("/")[1]?.toUpperCase() || metadata.fileType : "UNKNOWN"}
                </span>
                <span className="badge bg-success-subtle text-success px-3 py-2 border border-success-subtle rounded-pill">
                  {formatBytes(metadata.fileSize)}
                </span>
              </div>

              {/* Expiry Alert banner */}
              <div className="alert alert-info py-2 px-3 my-4 d-flex align-items-center justify-content-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="flex-shrink-0">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>
                  Expires: {new Date(metadata.expiryDate).toLocaleString()}
                </span>
              </div>

              {/* Download Action */}
              <div className="d-grid gap-2">
                <button
                  onClick={handleDownload}
                  className="btn btn-primary py-3 fs-5 d-flex align-items-center justify-content-center gap-2 shadow"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Download File
                </button>
              </div>

              <div className="mt-4">
                <Link to="/login" className="text-muted text-decoration-none small hover-underline">
                  Want to store files? <span className="text-success fw-bold">Sign up / Log in to FileNest</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Styled Footer */}
      <div className="position-absolute bottom-0 py-3 text-center w-100">
        <p className="text-muted small mb-0">
          Powered by <strong className="text-success">FileNest</strong> — Secure & fast cloud workspace.
        </p>
      </div>
    </div>
  );
}

export default PublicFileDownload;
