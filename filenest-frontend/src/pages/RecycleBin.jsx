import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { formatBytes } from "../utils/formatUtils";
import { ConfirmModal } from "../components/ConfirmModal";

function RecycleBin({ setToken }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    type: "danger",
  });

  const getRecycleBinFiles = async () => {
    setLoading(true);
    try {
      const response = await API.get("/files/recycle-bin");
      setFiles(response.data);
      console.log("Recycle Bin files:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Failed to load recycle bin files ❌");
      setMessageType("danger");
    } finally {
      setLoading(false);
    }
  };

  const restoreFile = async (fileId) => {
    try {
      await API.put(`/files/${fileId}/restore`);
      setMessage("File restored successfully ✅");
      setMessageType("success");
      getRecycleBinFiles();
    } catch (error) {
      console.log(error);
      setMessage("Failed to restore file ❌");
      setMessageType("danger");
    }
  };

  const deletePermanently = (fileId) => {
    setConfirmState({
      isOpen: true,
      title: "Delete Permanently",
      message: "Are you sure you want to permanently delete this file? This action cannot be undone.",
      type: "danger",
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        try {
          await API.delete(`/files/${fileId}/permanent`);
          setMessage("File permanently deleted ✅");
          setMessageType("success");
          getRecycleBinFiles();
        } catch (error) {
          console.log(error);
          setMessage("Failed to delete file permanently ❌");
          setMessageType("danger");
        }
      },
    });
  };

  const emptyRecycleBin = () => {
    setConfirmState({
      isOpen: true,
      title: "Empty Recycle Bin",
      message: "Are you sure you want to empty the Recycle Bin? All files will be permanently deleted!",
      type: "danger",
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        try {
          await API.delete("/files/recycle-bin/empty");
          setMessage("Recycle bin emptied successfully ✅");
          setMessageType("success");
          getRecycleBinFiles();
        } catch (error) {
          console.log(error);
          setMessage("Failed to empty recycle bin ❌");
          setMessageType("danger");
        }
      },
    });
  };

  useEffect(() => {
    getRecycleBinFiles();
  }, []);

  const filteredFiles = files.filter((file) => {
    const fileName = (file.originalFileName || file.fileName || "").toLowerCase();
    return fileName.includes(searchTerm.toLowerCase());
  });

  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap mb-4">
          <div className="text-start">
            <span className="font-serif-subtitle d-block mb-1">Clearing out the clutter</span>
            <h2 className="gradient-text-earth font-heading mb-2">Recycle Bin 🗑️</h2>
            <p className="text-muted m-0">
              Trashed files are kept here. Items still consume your storage quota until permanently deleted.
            </p>
          </div>
          {files.length > 0 && (
            <button className="btn btn-danger d-flex align-items-center mt-3 mt-lg-0" onClick={emptyRecycleBin}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              Empty Recycle Bin
            </button>
          )}
        </div>

        {message && (
          <div className={`alert alert-${messageType} mt-3`}>{message}</div>
        )}

        <div className="card p-4 shadow-sm mt-3">
          <div className="input-group">
            <span className="input-group-text bg-white border-end-0 text-success">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Search trashed files by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2 text-muted">Retrieving trash items...</p>
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="alert alert-info mt-4">
            {files.length === 0 ? "Your Recycle Bin is empty." : "No files match your search."}
          </div>
        ) : (
          <div className="table-responsive mt-4">
            <table className="table table-bordered table-hover">
              <thead className="table-secondary">
                <tr>
                  <th>ID</th>
                  <th>File Name</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredFiles.map((file) => (
                  <tr key={file.id}>
                    <td>{file.id}</td>
                    <td className="fw-semibold text-dark">{file.originalFileName}</td>
                    <td>
                      <span className="badge bg-light text-secondary border border-light-subtle rounded-pill px-3 py-1">
                        {file.fileType || "unknown"}
                      </span>
                    </td>
                    <td>{formatBytes(file.fileSize)}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-success d-flex align-items-center"
                          onClick={() => restoreFile(file.id)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><polyline points="23 4 12 15 7 10"/><path d="M12 15v6M12 15H6"/></svg>
                          Restore
                        </button>

                        <button
                          className="btn btn-sm btn-danger d-flex align-items-center"
                          onClick={() => deletePermanently(file.id)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                          Delete Permanently
                        </button>
                      </div>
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

export default RecycleBin;
