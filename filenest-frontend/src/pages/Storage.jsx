import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { formatBytes } from "../utils/formatUtils";

function Storage({ setToken }) {
  const [quota, setQuota] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const getQuota = async () => {
    try {
      const response = await API.get("/storage/my-quota");

      setQuota(response.data);
      console.log("Storage Quota:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Failed to load storage quota ❌");
      setMessageType("danger");
    }
  };

  useEffect(() => {
    getQuota();
  }, []);

  const usedStorage = quota?.usedStorage || 0;
  const quotaLimit = quota?.quotaLimit || 0;
  const remainingStorage = quota?.remainingStorage || 0;

  const usagePercentage =
    quotaLimit > 0 ? Math.round((usedStorage / quotaLimit) * 100) : 0;

  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="text-start mb-4">
          <span className="font-serif-subtitle d-block mb-1">Check your nest storage constraints</span>
          <h2 className="gradient-text-earth font-heading mb-2">Storage Quota</h2>
          <p className="text-muted m-0">Track and manage your storage space limits.</p>
        </div>

        {message && (
          <div className={`alert alert-${messageType} mt-3`}>{message}</div>
        )}

        {!quota ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading quota...</span>
            </div>
            <p className="mt-2 text-muted">Calculating storage quota...</p>
          </div>
        ) : (
          <>
            <div className="d-flex justify-content-center mt-5">
              <div className="card shadow-sm p-4 text-center" style={{ maxWidth: "450px", width: "100%", borderTop: "4px solid var(--accent-green)" }}>
                <div className="card-body d-flex flex-column align-items-center p-3">
                  
                  {/* SVG Gauge Container */}
                  <div className="position-relative d-inline-flex align-items-center justify-content-center mb-4">
                    <svg width="220" height="220" viewBox="0 0 220 220">
                      <defs>
                        <linearGradient id="quotaGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="var(--accent-green)" />
                          <stop offset="50%" stopColor="var(--accent-teal)" />
                          <stop offset="100%" stopColor="var(--accent-blue)" />
                        </linearGradient>
                      </defs>

                      {/* Background Track Circle */}
                      <circle
                        cx="110"
                        cy="110"
                        r="85"
                        fill="transparent"
                        stroke="var(--bg-tertiary)"
                        strokeWidth="14"
                      />

                      {/* Active Progress Arc */}
                      <circle
                        cx="110"
                        cy="110"
                        r="85"
                        fill="transparent"
                        stroke="url(#quotaGradient)"
                        strokeWidth="14"
                        strokeDasharray="534.07"
                        strokeDashoffset={534.07 - (Math.min(usagePercentage, 100) / 100) * 534.07}
                        strokeLinecap="round"
                        transform="rotate(-90 110 110)"
                        style={{ transition: "stroke-dashoffset 0.8s ease-in-out" }}
                      />

                      {/* Dynamic End Handle Cap */}
                      {usagePercentage > 0 && (
                        <circle
                          cx={110 + 85 * Math.cos(((Math.min(usagePercentage, 100) / 100) * 360 - 90) * Math.PI / 180)}
                          cy={110 + 85 * Math.sin(((Math.min(usagePercentage, 100) / 100) * 360 - 90) * Math.PI / 180)}
                          r="9"
                          fill="#0284c7"
                          stroke="#ffffff"
                          strokeWidth="3"
                          style={{
                            filter: "drop-shadow(0px 3px 6px rgba(2, 132, 199, 0.4))",
                            transition: "cx 0.8s ease-in-out, cy 0.8s ease-in-out"
                          }}
                        />
                      )}
                    </svg>

                    {/* Inner Text inside Circle */}
                    <div className="position-absolute d-flex flex-column align-items-center justify-content-center" style={{ top: 0, left: 0, right: 0, bottom: 0 }}>
                      <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2.5 py-1 mb-1 fw-bold text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.05em" }}>
                        Used
                      </span>
                      <h3 className="m-0 fw-extrabold text-dark" style={{ fontSize: "2.3rem", fontFamily: "var(--font-body)", letterSpacing: "-0.03em" }}>
                        {usagePercentage}%
                      </h3>
                      <span className="text-muted small fw-medium mt-1">
                        Storage capacity
                      </span>
                    </div>
                  </div>

                  {/* Quota Details Below Gauge */}
                  <h4 className="font-heading mb-1 text-dark fs-5">Nested Disk Space</h4>
                  <p className="text-muted small mb-4">
                    Consumed <strong>{formatBytes(usedStorage)}</strong> of your total <strong>{formatBytes(quotaLimit)}</strong> capacity.
                  </p>

                  {/* Detailed remaining stats list */}
                  <div className="w-100 border-top pt-4 text-start">
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted small">Quota limit:</span>
                      <span className="fw-semibold text-dark small">{formatBytes(quotaLimit)}</span>
                    </div>
                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted small">Used storage:</span>
                      <span className="fw-semibold text-dark small">{formatBytes(usedStorage)}</span>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted small">Remaining space:</span>
                      <span className="fw-semibold text-success small">{formatBytes(remainingStorage)}</span>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default Storage;
