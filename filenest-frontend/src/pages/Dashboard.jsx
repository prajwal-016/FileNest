import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { Link } from "react-router-dom";

function Dashboard({ setToken }) {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalFiles: 0,
    totalFolders: 0,
    sharedWithMe: 0,
    sharedByMe: 0,
    storageUsedMB: 0,
    storageLimitMB: 0,
  });

  const isAdmin = user?.roles?.includes("ADMIN");

  const getDashboardStats = async () => {
    try {
      const results = await Promise.allSettled([
        API.get("/files/my-files"),
        API.get("/folders"),
        API.get("/files/shared-with-me"),
        API.get("/files/shared-by-me"),
        API.get("/storage/quota"),
      ]);

      const filesResponse = results[0];
      const foldersResponse = results[1];
      const sharedWithMeResponse = results[2];
      const sharedByMeResponse = results[3];
      const storageResponse = results[4];

      console.log("Dashboard Stats Results:", results);

      const files =
        filesResponse.status === "fulfilled" ? filesResponse.value.data : [];

      const folders =
        foldersResponse.status === "fulfilled"
          ? foldersResponse.value.data
          : [];

      const sharedWithMe =
        sharedWithMeResponse.status === "fulfilled"
          ? sharedWithMeResponse.value.data
          : [];

      const sharedByMe =
        sharedByMeResponse.status === "fulfilled"
          ? sharedByMeResponse.value.data
          : [];

      const storage =
        storageResponse.status === "fulfilled"
          ? storageResponse.value.data
          : {};
      console.log("Storage API response:", storage);
      setStats({
        totalFiles: Array.isArray(files) ? files.length : 0,
        totalFolders: Array.isArray(folders) ? folders.length : 0,
        sharedWithMe: Array.isArray(sharedWithMe) ? sharedWithMe.length : 0,
        sharedByMe: Array.isArray(sharedByMe) ? sharedByMe.length : 0,

        storageUsedMB: storage.usedStorageMB || 0,
        storageLimitMB: storage.quotaLimitMB || 0,
      });
    } catch (error) {
      console.log("Failed to load dashboard stats:", error);
    }
  };

  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const response = await API.get("/auth/me");
        setUser(response.data);
        console.log("Current User:", response.data);
      } catch (error) {
        console.log("Failed to fetch user:", error);
      }
    };

    getCurrentUser();
    getDashboardStats();
  }, []);

  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="text-start mb-4">
          <span className="font-serif-subtitle d-block mb-1">Unveiling your secure nest</span>
          <h2 className="gradient-text-earth font-heading mb-2">Welcome to FileNest Dashboard</h2>
          <p className="text-muted">Manage your files, nested folders, and secure share links from one clean space.</p>
        </div>

        {user ? (
          <div className="card shadow-sm mt-3 mb-5">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center flex-wrap mb-4 pb-3 border-bottom border-light">
                <div>
                  <h5 className="mb-1 d-flex align-items-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-green-600 me-2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    Logged-in User Profile
                  </h5>
                  <p className="text-muted m-0" style={{ fontSize: "0.85rem" }}>
                    Logged in as <strong>{user.fullName}</strong> ({user.email})
                  </p>
                </div>
                <div className="badge bg-light text-success border border-success-subtle px-3 py-2 rounded-pill mt-2 mt-lg-0">
                  <span className="me-1">●</span> {user.roles?.join(" | ")}
                </div>
              </div>

              <div className="row">
                <div className="col-md-3 mb-3">
                  <div className="card shadow-sm h-100">
                    <div className="card-body text-center d-flex flex-column align-items-center justify-content-center">
                      <div className="card-icon-container">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                      </div>
                      <h6 className="text-muted m-0">Total Files</h6>
                      <h3>{stats.totalFiles}</h3>
                    </div>
                  </div>
                </div>

                <div className="col-md-3 mb-3">
                  <div className="card shadow-sm h-100">
                    <div className="card-body text-center d-flex flex-column align-items-center justify-content-center">
                      <div className="card-icon-container">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><path d="M2 10h20"/></svg>
                      </div>
                      <h6 className="text-muted m-0">Total Folders</h6>
                      <h3>{stats.totalFolders}</h3>
                    </div>
                  </div>
                </div>

                <div className="col-md-3 mb-3">
                  <div className="card shadow-sm h-100">
                    <div className="card-body text-center d-flex flex-column align-items-center justify-content-center">
                      <div className="card-icon-container">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                      </div>
                      <h6 className="text-muted m-0">Shared With Me</h6>
                      <h3>{stats.sharedWithMe}</h3>
                    </div>
                  </div>
                </div>

                <div className="col-md-3 mb-3">
                  <div className="card shadow-sm h-100">
                    <div className="card-body text-center d-flex flex-column align-items-center justify-content-center">
                      <div className="card-icon-container">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                      </div>
                      <h6 className="text-muted m-0">Shared By Me</h6>
                      <h3>{stats.sharedByMe}</h3>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2 text-muted">Loading user profile details...</p>
          </div>
        )}

        <div className="row g-4 mb-5">
          <div className="col-md-4">
            <Link to="/my-files" className="text-decoration-none">
              <div className="card shadow-sm h-100 text-center">
                <div className="card-body py-4">
                  <div className="card-icon-container mx-auto">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"/><path d="M2 10h20"/></svg>
                  </div>
                  <h5 className="justify-content-center">My Files</h5>
                  <p className="text-muted m-0">Upload and manage secure storage files</p>
                </div>
              </div>
            </Link>
          </div>

          <div className="col-md-4">
            <Link to="/folders" className="text-decoration-none">
              <div className="card shadow-sm h-100 text-center">
                <div className="card-body py-4">
                  <div className="card-icon-container mx-auto">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><path d="M2 10h20"/></svg>
                  </div>
                  <h5 className="justify-content-center">Folders</h5>
                  <p className="text-muted m-0">Organize your files inside visual twigs</p>
                </div>
              </div>
            </Link>
          </div>

          <div className="col-md-4">
            <Link to="/shared-with-me" className="text-decoration-none">
              <div className="card shadow-sm h-100 text-center">
                <div className="card-body py-4">
                  <div className="card-icon-container mx-auto">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  </div>
                  <h5 className="justify-content-center">Shared With Me</h5>
                  <p className="text-muted m-0">View files received from other accounts</p>
                </div>
              </div>
            </Link>
          </div>

          <div className="col-md-4">
            <Link to="/shared-by-me" className="text-decoration-none">
              <div className="card shadow-sm h-100 text-center">
                <div className="card-body py-4">
                  <div className="card-icon-container mx-auto">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                  </div>
                  <h5 className="justify-content-center">Shared By Me</h5>
                  <p className="text-muted m-0">Manage shared files and links</p>
                </div>
              </div>
            </Link>
          </div>

          <div className="col-md-4">
            <Link to="/storage" className="text-decoration-none">
              <div className="card shadow-sm h-100 text-center">
                <div className="card-body py-4">
                  <div className="card-icon-container mx-auto">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/></svg>
                  </div>
                  <h5 className="justify-content-center">Storage Quota</h5>
                  <p className="text-muted m-0">Check quota limits and space availability</p>
                </div>
              </div>
            </Link>
          </div>

          {isAdmin && (
            <div className="col-md-4">
              <Link to="/admin-dashboard" className="text-decoration-none">
                <div className="card shadow-sm h-100 text-center">
                  <div className="card-body py-4">
                    <div className="card-icon-container mx-auto">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/></svg>
                    </div>
                    <h5 className="justify-content-center text-success">Admin Console</h5>
                    <p className="text-muted m-0">View comprehensive system audit stats</p>
                  </div>
                </div>
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Dashboard;
