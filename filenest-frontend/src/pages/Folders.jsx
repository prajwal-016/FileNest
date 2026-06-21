import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { formatBytes } from "../utils/formatUtils";
import { ConfirmModal } from "../components/ConfirmModal";

function Folders({ setToken }) {
  const [folders, setFolders] = useState([]);
  const [folderName, setFolderName] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    type: "danger",
  });
  const [folderFiles, setFolderFiles] = useState([]);
  const [selectedFolderName, setSelectedFolderName] = useState("");
  const [editingFolderId, setEditingFolderId] = useState(null);
  const [editingFolderName, setEditingFolderName] = useState("");

  const [previewFileId, setPreviewFileId] = useState(null);
  const [previewFileName, setPreviewFileName] = useState("");
  const [previewFileType, setPreviewFileType] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewTextContent, setPreviewTextContent] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const getFolders = async () => {
    try {
      const response = await API.get("/folders");
      setFolders(response.data);
      console.log("Folders:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Failed to load folders ❌");
      setMessageType("danger");
    }
  };

  const createFolder = async (e) => {
    e.preventDefault();

    if (!folderName.trim()) {
      setMessage("Folder name is required ⚠️");
      setMessageType("warning");
      return;
    }

    try {
      await API.post("/folders", {
        name: folderName,
      });

      setMessage("Folder created successfully ✅");
      setMessageType("success");
      setFolderName("");

      getFolders();
    } catch (error) {
      console.log(error);
      setMessage("Folder creation failed ❌");
      setMessageType("danger");
    }
  };

  const deleteFolder = (folderId) => {
    setConfirmState({
      isOpen: true,
      title: "Delete Folder",
      message: "Are you sure you want to delete this folder?",
      type: "danger",
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        try {
          await API.delete(`/folders/${folderId}`);

          setMessage("Folder deleted successfully ✅");
          setMessageType("success");

          getFolders();
        } catch (error) {
          console.log(error);
          setMessage("Folder delete failed ❌");
          setMessageType("danger");
        }
      },
    });
  };
  const viewFilesInFolder = async (folderId, folderName) => {
    try {
      const response = await API.get(`/files/folder/${folderId}`);

      setFolderFiles(response.data);
      setSelectedFolderName(folderName);

      setMessage(`Showing files inside ${folderName} ✅`);
      setMessageType("success");

      console.log("Folder Files:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Failed to load files inside folder ❌");
      setMessageType("danger");
    }
  };
  const updateFolder = async (folderId) => {
    if (!editingFolderName.trim()) {
      setMessage("Folder name is required ⚠️");
      setMessageType("warning");
      return;
    }

    try {
      await API.put(`/folders/${folderId}`, {
        name: editingFolderName,
      });

      setMessage("Folder renamed successfully ✅");
      setMessageType("success");

      setEditingFolderId(null);
      setEditingFolderName("");

      getFolders();
    } catch (error) {
      console.log(error);
      setMessage("Folder rename failed ❌");
      setMessageType("danger");
    }
  };

  const downloadFile = async (fileId, fileName) => {
    try {
      const response = await API.get(`/files/download/${fileId}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log(error);
      setMessage("Download failed ❌");
      setMessageType("danger");
    }
  };

  const openPreview = async (fileId, fileName, fileType) => {
    setPreviewLoading(true);
    try {
      const response = await API.get(`/files/download/${fileId}`, {
        responseType: "blob",
      });
      const blob = response.data;
      const objectUrl = URL.createObjectURL(blob);
      setPreviewUrl(objectUrl);
      
      const isText = 
        (fileType && (fileType.includes("text") || fileType.includes("json"))) ||
        fileName.endsWith(".txt") || fileName.endsWith(".log") || 
        fileName.endsWith(".js") || fileName.endsWith(".css") || 
        fileName.endsWith(".html") || fileName.endsWith(".json");

      if (isText) {
        const text = await blob.text();
        setPreviewTextContent(text);
      } else {
        setPreviewTextContent(null);
      }

      setPreviewFileId(fileId);
      setPreviewFileName(fileName);
      setPreviewFileType(fileType || "application/octet-stream");
    } catch (error) {
      console.log(error);
      setMessage("Failed to load file preview ❌");
      setMessageType("danger");
    } finally {
      setPreviewLoading(false);
    }
  };

  const closePreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewFileId(null);
    setPreviewFileName("");
    setPreviewFileType("");
    setPreviewUrl(null);
    setPreviewTextContent(null);
  };

  useEffect(() => {
    getFolders();
  }, []);

  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="text-start mb-4">
          <span className="font-serif-subtitle d-block mb-1">Organize your nesting files</span>
          <h2 className="gradient-text-earth font-heading mb-2">Folders 📁</h2>
          <p className="text-muted m-0">Create and manage your folders in the nest.</p>
        </div>

        <form onSubmit={createFolder} className="card p-4 shadow-sm mt-3">
          <div className="row g-3 align-items-center">
            <div className="col-md-8">
              <div className="input-group">
                <span className="input-group-text bg-light text-success border-end-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Enter new folder name..."
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-4">
              <button className="btn btn-primary w-100 d-flex align-items-center justify-content-center" type="submit">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Create Folder Nest
              </button>
            </div>
          </div>
        </form>

        {message && (
          <div className={`alert alert-${messageType} mt-3`}>{message}</div>
        )}

        {folders.length === 0 ? (
          <div className="alert alert-info mt-4">No folders created yet in your nest.</div>
        ) : (
          <div className="table-responsive mt-4">
            <table className="table table-bordered table-hover">
              <thead className="table-secondary">
                <tr>
                  <th>ID</th>
                  <th>Folder Name</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {folders.map((folder) => (
                  <tr key={folder.id}>
                    <td>{folder.id}</td>
                    <td className="fw-semibold text-dark">
                      {editingFolderId === folder.id ? (
                        <input
                          type="text"
                          className="form-control"
                          value={editingFolderName}
                          onChange={(e) => setEditingFolderName(e.target.value)}
                          style={{ maxWidth: "300px" }}
                        />
                      ) : (
                        <span>📁 {folder.name}</span>
                      )}
                    </td>
                    <td>{folder.createdAt}</td>
                    <td>
                      {editingFolderId === folder.id ? (
                        <div className="d-flex gap-1">
                          <button
                            className="btn btn-sm btn-success d-flex align-items-center"
                            onClick={() => updateFolder(folder.id)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><polyline points="20 6 9 17 4 12"/></svg>
                            Save
                          </button>

                          <button
                            className="btn btn-sm btn-secondary d-flex align-items-center"
                            onClick={() => {
                              setEditingFolderId(null);
                              setEditingFolderName("");
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="d-flex gap-1">
                          <button
                            className="btn btn-sm btn-primary d-flex align-items-center"
                            onClick={() =>
                              viewFilesInFolder(folder.id, folder.name)
                            }
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            View Files
                          </button>

                          <button
                            className="btn btn-sm btn-warning d-flex align-items-center"
                            onClick={() => {
                              setEditingFolderId(folder.id);
                              setEditingFolderName(folder.name);
                            }}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"/></svg>
                            Rename
                          </button>

                          <button
                            className="btn btn-sm btn-danger d-flex align-items-center"
                            onClick={() => deleteFolder(folder.id)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedFolderName && (
        <div className="container mt-5 pt-3 border-top border-light-subtle">
          <div className="text-start mb-3">
            <span className="font-serif-subtitle d-block mb-1">Nested contents</span>
            <h4 className="font-heading">Files inside: 📁 {selectedFolderName}</h4>
          </div>

          {folderFiles.length === 0 ? (
            <div className="alert alert-info mt-3">
              No files nested inside this folder.
            </div>
          ) : (
            <div className="table-responsive mt-3">
              <table className="table table-bordered table-hover">
                <thead className="table-secondary">
                  <tr>
                    <th>ID</th>
                    <th>File Name</th>
                    <th>Type</th>
                    <th>Size</th>
                    <th>Uploaded At</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {folderFiles.map((file) => (
                    <tr key={file.id}>
                      <td>{file.id}</td>
                      <td className="fw-semibold text-dark">{file.originalFileName}</td>
                      <td>
                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill px-3 py-1">
                          {file.fileType || "unknown"}
                        </span>
                      </td>
                      <td>{formatBytes(file.fileSize)}</td>
                      <td>{file.uploadedAt}</td>
                      <td>
                        <div className="d-flex gap-1">
                          <button
                            className="btn btn-sm btn-info text-white d-flex align-items-center"
                            onClick={() =>
                              openPreview(
                                file.id,
                                file.originalFileName,
                                file.fileType,
                              )
                            }
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                            View
                          </button>

                          <button
                            className="btn btn-sm btn-success d-flex align-items-center"
                            onClick={() =>
                              downloadFile(
                                file.id,
                                file.originalFileName,
                              )
                            }
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            Get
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
      )}

      {previewFileId && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(4px)", zIndex: 1050 }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content card border-0 shadow-lg" style={{ padding: "0", borderRadius: "20px" }}>
              <div className="modal-header d-flex justify-content-between align-items-center p-3 border-bottom border-light">
                <h5 className="modal-title m-0 text-truncate" style={{ maxWidth: "70%" }}>{previewFileName}</h5>
                <div className="d-flex align-items-center">
                  {previewUrl && (
                    <button
                      className="btn btn-sm btn-outline-light me-3 py-1 px-3 d-flex align-items-center text-success"
                      onClick={() => window.open(previewUrl, "_blank")}
                    >
                      Open In Tab ↗
                    </button>
                  )}
                  <button className="btn-close" type="button" onClick={closePreview}></button>
                </div>
              </div>
              <div className="modal-body p-4" style={{ minHeight: "350px", backgroundColor: "#f3f8f7" }}>
                {previewLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-success" role="status">
                      <span className="visually-hidden">Loading preview...</span>
                    </div>
                    <p className="mt-2 text-muted">Opening preview page...</p>
                  </div>
                ) : previewFileType.startsWith("image/") ? (
                  <div className="text-center">
                    <img src={previewUrl} alt={previewFileName} style={{ maxWidth: "100%", maxHeight: "500px", borderRadius: "12px", boxShadow: "0 8px 30px rgba(13,148,136,0.1)" }} />
                  </div>
                ) : previewFileType === "application/pdf" ? (
                  <iframe src={previewUrl} title={previewFileName} width="100%" height="500px" style={{ border: "none", borderRadius: "12px", boxShadow: "0 8px 30px rgba(13,148,136,0.05)" }}></iframe>
                ) : previewTextContent !== null ? (
                  <pre className="p-3 bg-white border border-light rounded-3 text-start" style={{ fontFamily: "monospace", fontSize: "0.85rem", overflowX: "auto", maxHeight: "500px", whiteSpace: "pre-wrap" }}>
                    {previewTextContent}
                  </pre>
                ) : (
                  <div className="text-center py-5">
                    <p className="text-muted mb-3">Preview not supported for ({previewFileType || "unknown"}).</p>
                    <button className="btn btn-primary" onClick={() => {
                      const link = document.createElement("a");
                      link.href = previewUrl;
                      link.setAttribute("download", previewFileName);
                      document.body.appendChild(link);
                      link.click();
                      link.remove();
                    }}>
                      Get to View
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      <ConfirmModal
        {...confirmState}
        onCancel={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  );
}

export default Folders;
