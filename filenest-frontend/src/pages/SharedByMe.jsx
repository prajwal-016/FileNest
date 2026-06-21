import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { ConfirmModal } from "../components/ConfirmModal";

function SharedByMe({ setToken }) {
  const [sharedFiles, setSharedFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    type: "danger",
  });

  const getSharedByMe = async () => {
    try {
      const response = await API.get("/files/shared-by-me");
      setSharedFiles(response.data);
      console.log("Shared By Me:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Failed to load shared files ❌");
      setMessageType("danger");
    }
  };

  const revokePermission = (permissionId) => {
    setConfirmState({
      isOpen: true,
      title: "Revoke Permission",
      message: "Are you sure you want to revoke this permission?",
      type: "danger",
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        try {
          await API.delete(`/files/permissions/${permissionId}`);

          setMessage("Permission revoked successfully ✅");
          setMessageType("success");

          getSharedByMe();
        } catch (error) {
          console.log(error);
          setMessage("Failed to revoke permission ❌");
          setMessageType("danger");
        }
      },
    });
  };

  useEffect(() => {
    getSharedByMe();
  }, []);

  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="text-start mb-4">
          <span className="font-serif-subtitle d-block mb-1">Outgoing nested files</span>
          <h2 className="gradient-text-earth font-heading mb-2">Shared By Me 📤</h2>
          <p className="text-muted m-0">Files you have shared with other user nests.</p>
        </div>

        {message && (
          <div className={`alert alert-${messageType} mt-3`}>{message}</div>
        )}

        {sharedFiles.length === 0 ? (
          <div className="alert alert-info mt-4">
            You have not shared any files yet.
          </div>
        ) : (
          <div className="table-responsive mt-4">
            <table className="table table-bordered table-hover">
              <thead className="table-secondary">
                <tr>
                  <th>Permission ID</th>
                  <th>File ID</th>
                  <th>File Name</th>
                  <th>Shared With</th>
                  <th>Permission</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {sharedFiles.map((item) => (
                  <tr key={item.permissionId || item.id}>
                    <td>{item.permissionId || item.id}</td>
                    <td>{item.fileId || "-"}</td>
                    <td className="fw-semibold text-dark">{item.originalFileName || item.fileName}</td>
                    <td>
                      {item.sharedWithName ? (
                        <>
                          <strong>{item.sharedWithName}</strong>
                          <br />
                          <small className="text-muted">
                            {item.sharedWithEmail}
                          </small>
                        </>
                      ) : (
                        item.sharedWithEmail || "-"
                      )}
                    </td>
                    <td className="fw-bold text-success">{item.permissionType || item.permission || "-"}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger d-flex align-items-center"
                        onClick={() =>
                          revokePermission(item.permissionId || item.id)
                        }
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))}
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

export default SharedByMe;
