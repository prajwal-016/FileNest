import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { formatBytes } from "../utils/formatUtils";

function SharedWithMe({ setToken }) {
  const [sharedFiles, setSharedFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [previewFileId, setPreviewFileId] = useState(null);
  const [previewFileName, setPreviewFileName] = useState("");
  const [previewFileType, setPreviewFileType] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewTextContent, setPreviewTextContent] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const getSharedWithMe = async () => {
    try {
      const response = await API.get("/files/shared-with-me");
      setSharedFiles(response.data);
      console.log("Shared With Me:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Failed to load shared files ❌");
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
    getSharedWithMe();
  }, []);

  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="text-start mb-4">
          <span className="font-serif-subtitle d-block mb-1">Received nested files</span>
          <h2 className="gradient-text-earth font-heading mb-2">Shared With Me 🤝</h2>
          <p className="text-muted m-0">Files shared with you by other user nests.</p>
        </div>

        {message && (
          <div className={`alert alert-${messageType} mt-3`}>{message}</div>
        )}

        {sharedFiles.length === 0 ? (
          <div className="alert alert-info mt-4">
            No files shared with you yet.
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
                  <th>Shared By</th>
                  <th>Permission</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {sharedFiles.map((item) => (
                  <tr key={item.permissionId || item.id}>
                    <td>{item.fileId || item.id}</td>
                    <td className="fw-semibold text-dark">{item.originalFileName || item.fileName}</td>
                    <td>
                      <span className="badge bg-light text-secondary border border-light-subtle rounded-pill px-3 py-1">
                        {item.fileType || "unknown"}
                      </span>
                    </td>
                    <td>{formatBytes(item.fileSize)}</td>
                    <td>
                      {item.sharedByName ? (
                        <>
                          <strong>{item.sharedByName}</strong>
                          <br />
                          <small className="text-muted">
                            {item.sharedByEmail}
                          </small>
                        </>
                      ) : (
                        item.sharedByEmail || "-"
                      )}
                    </td>
                    <td className="fw-bold text-success">{item.permissionType || item.permission || "-"}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          className="btn btn-sm btn-info text-white d-flex align-items-center"
                          onClick={() =>
                            openPreview(
                              item.fileId || item.id,
                              item.originalFileName || item.fileName,
                              item.fileType,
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
                              item.fileId || item.id,
                              item.originalFileName || item.fileName,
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
      </div>
    </>
  );
}

export default SharedWithMe;
