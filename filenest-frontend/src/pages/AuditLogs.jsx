import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { CustomSelect } from "../components/CustomSelect";

function AuditLogs({ setToken }) {
  const [logs, setLogs] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [logSearch, setLogSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");

  const getAuditLogs = async () => {
    try {
      const response = await API.get("/audit-logs");
      setLogs(response.data);
      console.log("Audit Logs:", response.data);
    } catch (error) {
      console.log("Audit Logs Error:", error.response?.data || error);
      console.log("Status:", error.response?.status);

      setMessage(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to load audit logs ❌",
      );
      setMessageType("danger");
    }
  };

  useEffect(() => {
    getAuditLogs();
  }, []);
  const filteredLogs = logs.filter((log) => {
    const email = (
      log.performedByEmail ||
      log.userEmail ||
      log.email ||
      ""
    ).toLowerCase();
    const action = (log.action || log.actionType || "").toLowerCase();
    const details = (log.details || log.description || "").toLowerCase();

    const matchesSearch =
      email.includes(logSearch.toLowerCase()) ||
      action.includes(logSearch.toLowerCase()) ||
      details.includes(logSearch.toLowerCase());

    const matchesAction =
      actionFilter === "ALL" || action.includes(actionFilter.toLowerCase());

    return matchesSearch && matchesAction;
  });
  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="text-start mb-4">
          <span className="font-serif-subtitle d-block mb-1">Trace user operations</span>
          <h2 className="gradient-text-earth font-heading mb-2">Audit Logs 📜</h2>
          <p className="text-muted m-0">
            Track important actions performed in the FileNest system.
          </p>
        </div>

        <div className="card p-4 shadow-sm mt-3" style={{ zIndex: 2 }}>
          <div className="row g-3 align-items-center">
            <div className="col-md-8">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0 text-success">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Search by email, action, or details..."
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-4">
              <div className="d-flex align-items-center">
                <span className="text-muted me-2" style={{ whiteSpace: "nowrap", fontSize: "0.9rem" }}>Action:</span>
                <CustomSelect
                  value={actionFilter}
                  onChange={(val) => setActionFilter(val)}
                  options={[
                    { label: "All Actions", value: "ALL" },
                    { label: "LOGIN", value: "LOGIN" },
                    { label: "UPLOAD", value: "UPLOAD" },
                    { label: "DOWNLOAD", value: "DOWNLOAD" },
                    { label: "DELETE", value: "DELETE" },
                    { label: "SHARE", value: "SHARE" },
                    { label: "CREATE USER", value: "CREATE_USER" },
                    { label: "UPDATE USER", value: "UPDATE_USER" },
                    { label: "DEACTIVATE USER", value: "DEACTIVATE_USER" },
                    { label: "ACTIVATE USER", value: "ACTIVATE_USER" },
                  ]}
                  className="w-100"
                />
              </div>
            </div>
          </div>
        </div>

        {message && (
          <div className={`alert alert-${messageType} mt-3`}>{message}</div>
        )}

        {filteredLogs.length === 0 ? (
          <div className="alert alert-info mt-4">No audit logs found.</div>
        ) : (
          <div className="table-responsive mt-4" style={{ zIndex: 1 }}>
            <table className="table table-bordered table-hover">
              <thead className="table-secondary">
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Details</th>
                  <th>Timestamp</th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{log.id}</td>
                    <td className="fw-semibold text-dark">
                      {log.performedByEmail ||
                        log.userEmail ||
                        log.email ||
                        "-"}
                    </td>
                    <td>
                      <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-3 py-1">
                        {log.action || log.actionType || "-"}
                      </span>
                    </td>
                    <td className="text-secondary">{log.details || log.description || "-"}</td>
                    <td>{log.createdAt || log.timestamp || log.actionTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default AuditLogs;
