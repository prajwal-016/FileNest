import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { ConfirmModal } from "../components/ConfirmModal";

function PublicLinks({ setToken }) {
  const [shareLinks, setShareLinks] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    type: "danger",
  });

  const getShareLinks = async () => {
    try {
      const response = await API.get("/share-links");
      setShareLinks(response.data);
      console.log("Public share links:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Failed to load public share links ❌");
      setMessageType("danger");
    }
  };

  const revokeLink = (linkId) => {
    setConfirmState({
      isOpen: true,
      title: "Revoke Public Link",
      message: "Are you sure you want to revoke this public link? Anyone using it will lose access.",
      type: "danger",
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        try {
          await API.delete(`/share-links/${linkId}`);
          setMessage("Public link revoked successfully ✅");
          setMessageType("success");
          getShareLinks();
        } catch (error) {
          console.log(error);
          setMessage("Failed to revoke share link ❌");
          setMessageType("danger");
        }
      },
    });
  };

  const copyToClipboard = (url) => {
    navigator.clipboard.writeText(url);
    setMessage("Link copied to clipboard! 📋");
    setMessageType("success");
    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  useEffect(() => {
    getShareLinks();
  }, []);

  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="text-start mb-4">
          <span className="font-serif-subtitle d-block mb-1">Temporary sharing paths</span>
          <h2 className="gradient-text-earth font-heading mb-2">Expiring Public Share Links 🔗</h2>
          <p className="text-muted m-0">Links that allow anyone to download files without logging in. They expire automatically.</p>
        </div>

        {message && (
          <div className={`alert alert-${messageType} mt-3`}>{message}</div>
        )}

        {shareLinks.length === 0 ? (
          <div className="alert alert-info mt-4">
            You have not generated any public share links yet.
          </div>
        ) : (
          <div className="table-responsive mt-4">
            <table className="table table-bordered table-hover">
              <thead className="table-secondary">
                <tr>
                  <th>ID</th>
                  <th>File Name</th>
                  <th>Expiration Date</th>
                  <th>Share Link URL</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {shareLinks.map((item) => {
                  const isExpired = new Date(item.expiryDate) < new Date();
                  return (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td className="fw-semibold text-dark">{item.fileName}</td>
                      <td>
                        <span className={isExpired ? "badge bg-danger-subtle text-danger border border-danger-subtle px-3 py-1 rounded-pill" : "badge bg-success-subtle text-success border border-success-subtle px-3 py-1 rounded-pill"}>
                          {new Date(item.expiryDate).toLocaleString()} {isExpired && "(Expired)"}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <input
                            type="text"
                            className="form-control form-control-sm me-2"
                            readOnly
                            value={item.shareUrl}
                            style={{ width: "260px" }}
                          />
                          <button
                            className="btn btn-sm btn-outline-light d-flex align-items-center"
                            onClick={() => copyToClipboard(item.shareUrl)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                            Copy
                          </button>
                        </div>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger d-flex align-items-center"
                          onClick={() => revokeLink(item.id)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                          Revoke
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <ConfirmModal
        {...confirmState}
        onCancel={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  );
}

export default PublicLinks;
