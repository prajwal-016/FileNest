import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import MyFiles from "./pages/MyFiles";
import Folders from "./pages/Folders";
import Storage from "./pages/Storage";
import SharedWithMe from "./pages/SharedWithMe";
import SharedByMe from "./pages/SharedByMe";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AuditLogs from "./pages/AuditLogs";
import PublicLinks from "./pages/PublicLinks";
import RecycleBin from "./pages/RecycleBin";
import PublicFileDownload from "./pages/PublicFileDownload";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [serverError, setServerError] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    const handleServerError = () => {
      setServerError(true);
      // Auto-clear after 8 seconds
      const timer = setTimeout(() => {
        setServerError(false);
      }, 8000);
      return () => clearTimeout(timer);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("api-network-error", handleServerError);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("api-network-error", handleServerError);
    };
  }, []);

  return (
    <>
      <div className="global-alert-container">
        {!isOnline && (
          <div className="global-alert-banner global-alert-offline">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0 1 19 12.5M5 12.5a10.94 10.94 0 0 1 5.83-2.84M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01" />
            </svg>
            <span>You are currently offline. Some features may be unavailable.</span>
          </div>
        )}
        {serverError && isOnline && (
          <div className="global-alert-banner global-alert-server-error">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>Unable to connect to the FileNest server. Please check if the service is running.</span>
          </div>
        )}
      </div>

      <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            token ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
          }
        />

        <Route
          path="/login"
          element={
            token ? <Navigate to="/dashboard" /> : <Login setToken={setToken} />
          }
        />
        <Route
          path="/admin-dashboard"
          element={
            token ? <AdminDashboard setToken={setToken} /> : <Navigate to="/" />
          }
        />
        <Route
          path="/admin-users"
          element={
            token ? <AdminUsers setToken={setToken} /> : <Navigate to="/" />
          }
        />
        <Route
          path="/dashboard"
          element={
            token ? <Dashboard setToken={setToken} /> : <Navigate to="/login" />
          }
        />

        <Route
          path="/my-files"
          element={
            token ? <MyFiles setToken={setToken} /> : <Navigate to="/login" />
          }
        />
        <Route
          path="/folders"
          element={
            token ? <Folders setToken={setToken} /> : <Navigate to="/" />
          }
        />
        <Route
          path="/shared-with-me"
          element={
            token ? <SharedWithMe setToken={setToken} /> : <Navigate to="/" />
          }
        />
        <Route
          path="/shared-by-me"
          element={
            token ? <SharedByMe setToken={setToken} /> : <Navigate to="/" />
          }
        />
        <Route
          path="/storage"
          element={
            token ? <Storage setToken={setToken} /> : <Navigate to="/" />
          }
        />
        <Route
          path="/audit-logs"
          element={
            token ? <AuditLogs setToken={setToken} /> : <Navigate to="/" />
          }
        />
        <Route
          path="/public-links"
          element={
            token ? <PublicLinks setToken={setToken} /> : <Navigate to="/" />
          }
        />
        <Route
          path="/recycle-bin"
          element={
            token ? <RecycleBin setToken={setToken} /> : <Navigate to="/login" />
          }
        />

        <Route path="/public/download/:token" element={<PublicFileDownload />} />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
