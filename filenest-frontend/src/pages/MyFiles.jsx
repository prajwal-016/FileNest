import { useEffect, useState, useRef } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axiosConfig";
import { formatBytes } from "../utils/formatUtils";
import { CustomSelect } from "../components/CustomSelect";
import { ConfirmModal } from "../components/ConfirmModal";

function MyFiles({ setToken }) {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [messageType, setMessageType] = useState("");
  const [folders, setFolders] = useState([]);
  const [selectedFolders, setSelectedFolders] = useState({});
  const [shareFileId, setShareFileId] = useState(null);
  const [shareEmail, setShareEmail] = useState("");
  const [permissionType, setPermissionType] = useState("DOWNLOAD");
  const [searchTerm, setSearchTerm] = useState("");
  const [fileTypeFilter, setFileTypeFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("NEWEST");
  const [loading, setLoading] = useState(false);

  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    type: "danger",
  });

  const [publicShareFileId, setPublicShareFileId] = useState(null);
  const [publicShareDuration, setPublicShareDuration] = useState(24);
  const [generatedShareLink, setGeneratedShareLink] = useState(null);

  const [previewFileId, setPreviewFileId] = useState(null);
  const [previewFileName, setPreviewFileName] = useState("");
  const [previewFileType, setPreviewFileType] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewTextContent, setPreviewTextContent] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const getMyFiles = async () => {
    setLoading(true);

    try {
      const response = await API.get("/files/my-files");
      setFiles(response.data);
      console.log("My Files:", response.data);
    } catch (error) {
      console.log(error);
      setMessage("Failed to load files ❌");
      setMessageType("danger");
    } finally {
      setLoading(false);
    }
  };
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
  const deleteFile = (fileId) => {
    setConfirmState({
      isOpen: true,
      title: "Delete File",
      message: "Are you sure you want to delete this file?",
      type: "danger",
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        try {
          await API.delete(`/files/${fileId}`);

          setMessage("File deleted successfully ✅");
          setMessageType("success");

          getMyFiles(); // refresh list
        } catch (error) {
          console.log(error);
          setMessage("File delete failed ❌");
          setMessageType("danger");
        }
      },
    });
  };
  const shareFile = async (e) => {
    e.preventDefault();

    if (!shareFileId) {
      setMessage("Please select a file to share ⚠️");
      setMessageType("warning");
      return;
    }

    if (!shareEmail.trim()) {
      setMessage("User email is required ⚠️");
      setMessageType("warning");
      return;
    }

    try {
      await API.post(`/files/${shareFileId}/share`, {
        email: shareEmail,
        permissionType: permissionType,
      });

      setMessage("File shared successfully ✅");
      setMessageType("success");

      setShareFileId(null);
      setShareEmail("");
      setPermissionType("DOWNLOAD");
    } catch (error) {
      console.log("Share Error:", error.response?.data || error);

      setMessage(
        error.response?.data?.message ||
          error.response?.data ||
          "File share failed ❌",
      );

      setMessageType("danger");
    }
  };
  const moveFileToFolder = async (fileId) => {
    const folderId = selectedFolders[fileId];

    if (!folderId) {
      setMessage("Please select a folder first ⚠️");
      setMessageType("warning");
      return;
    }

    try {
      await API.put(`/files/${fileId}/folder/${folderId}`);

      setMessage("File moved to folder successfully ✅");
      setMessageType("success");

      getMyFiles();
    } catch (error) {
      console.log(error);
      setMessage("Failed to move file ❌");
      setMessageType("danger");
    }
  };
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const uploadFile = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      setMessage("Please select a file first ⚠️");
      setMessageType("warning");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await API.post("/files/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage("File uploaded successfully ✅");
      setMessageType("success");
      setSelectedFile(null);

      getMyFiles(); // refresh file list
    } catch (error) {
      console.log(error);
      setMessage("Failed to load files ❌");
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

  const generateExpiringLink = async (e) => {
    e.preventDefault();
    try {
      const response = await API.post("/share-links", {
        fileId: publicShareFileId,
        durationHours: parseInt(publicShareDuration),
      });
      setGeneratedShareLink(response.data.shareUrl);
      setMessage("Expiring share link generated successfully! ✅");
      setMessageType("success");
      setTimeout(() => {
        setMessage("");
      }, 5000);
    } catch (error) {
      console.log(error);
      setMessage("Failed to generate share link ❌");
      setMessageType("danger");
    }
  };

  useEffect(() => {
    getMyFiles();
    getFolders();
  }, []);
  const filteredFiles = files
    .filter((file) => {
      const fileName = (
        file.originalFileName ||
        file.fileName ||
        ""
      ).toLowerCase();
      const fileType = (file.fileType || "").toLowerCase();

      const matchesSearch = fileName.includes(searchTerm.toLowerCase());

      const matchesType =
        fileTypeFilter === "ALL" ||
        fileType.includes(fileTypeFilter.toLowerCase());

      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      if (sortBy === "NEWEST") {
        return new Date(b.uploadedAt) - new Date(a.uploadedAt);
      }

      if (sortBy === "OLDEST") {
        return new Date(a.uploadedAt) - new Date(b.uploadedAt);
      }

      if (sortBy === "SIZE_HIGH") {
        return b.fileSize - a.fileSize;
      }

      if (sortBy === "SIZE_LOW") {
        return a.fileSize - b.fileSize;
      }

      return 0;
    });
  return (
    <>
      <Navbar setToken={setToken} />

      <div className="container mt-5">
        <div className="text-start mb-4">
          <span className="font-serif-subtitle d-block mb-1">Unveiling your secure nest storage</span>
          <h2 className="gradient-text-earth font-heading mb-2">My Files 📁</h2>
          <p className="text-muted m-0">All files uploaded by you will appear here inside your nest.</p>
        </div>

        <form onSubmit={uploadFile} className="mt-3">
          <div
            className={`drag-drop-zone card p-4 text-center d-flex flex-column align-items-center justify-content-center ${
              isDragging ? "drag-active" : ""
            }`}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileInput}
            style={{
              cursor: "pointer",
              minHeight: "180px",
              position: "relative",
            }}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setSelectedFile(e.target.files[0]);
                }
              }}
              className="d-none"
            />

            {!selectedFile ? (
              <div className="d-flex flex-column align-items-center">
                <div
                  className="upload-icon-container mb-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "50%",
                    backgroundColor: "var(--bg-primary)",
                    color: "var(--accent-green)",
                    transition: "all 0.3s ease",
                  }}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="16 16 12 12 8 16" />
                    <line x1="12" y1="12" x2="12" y2="21" />
                    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                  </svg>
                </div>
                <h5 className="font-heading mb-1 text-dark" style={{ fontSize: "1.1rem" }}>
                  Drag & Drop file here or <span style={{ color: "var(--accent-green)", textDecoration: "underline" }}>browse</span>
                </h5>
                <p className="text-muted small m-0">Supports documents, images, text, and other secure files</p>
              </div>
            ) : (
              <div className="d-flex flex-column align-items-center w-100" onClick={(e) => e.stopPropagation()}>
                <div
                  className="selected-file-badge mb-3 px-3 py-2 rounded-pill d-flex align-items-center border border-success-subtle"
                  style={{ backgroundColor: "rgba(22, 163, 74, 0.05)" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-success me-2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <span className="fw-semibold text-dark text-truncate me-2" style={{ maxWidth: "250px", fontSize: "0.9rem" }}>
                    {selectedFile.name}
                  </span>
                  <span className="text-muted me-2" style={{ fontSize: "0.8rem" }}>
                    ({formatBytes(selectedFile.size)})
                  </span>
                  <button
                    type="button"
                    className="btn-close ms-2"
                    style={{ width: "0.5em", height: "0.5em", padding: "0.25rem" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                    }}
                    aria-label="Remove file"
                  ></button>
                </div>
                
                <div style={{ maxWidth: "280px", width: "100%" }}>
                  <button
                    className="btn btn-primary w-100 d-flex align-items-center justify-content-center"
                    type="submit"
                    style={{ padding: "0.5rem 1.5rem" }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-2">
                      <polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                    </svg>
                    Upload File to Nest
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>

        <div className="card p-4 shadow-sm mt-4" style={{ zIndex: 2 }}>
          <div className="row g-3 align-items-center">
            <div className="col-md-8">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0 text-success">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Search secure nested files..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-4">
              <div className="d-flex align-items-center">
                <span className="text-muted me-2" style={{ whiteSpace: "nowrap", fontSize: "0.9rem" }}>Sort by:</span>
                <CustomSelect
                  value={sortBy}
                  onChange={(val) => setSortBy(val)}
                  options={[
                    { label: "Newest First", value: "NEWEST" },
                    { label: "Oldest First", value: "OLDEST" },
                    { label: "Largest Size", value: "SIZE_HIGH" },
                    { label: "Smallest Size", value: "SIZE_LOW" },
                  ]}
                  className="w-auto"
                />
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top border-light-subtle align-items-center">
            <span className="text-muted me-2" style={{ fontSize: "0.85rem", fontWeight: "600" }}>Filter Types:</span>
            {[
              { label: "📁 All Files", value: "ALL" },
              { label: "📕 PDF", value: "pdf" },
              { label: "🖼️ Images", value: "image" },
              { label: "📝 Text", value: "text" },
              { label: "📊 Spreadsheet", value: "spreadsheet" },
              { label: "📝 Word Docs", value: "word" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`btn btn-sm rounded-pill px-3 ${
                  fileTypeFilter === opt.value
                    ? "btn-filter-active shadow-sm"
                    : "btn-secondary text-secondary"
                }`}
                onClick={() => setFileTypeFilter(opt.value)}
                style={{ fontSize: "0.825rem", padding: "0.3rem 1rem" }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div className={`alert alert-${messageType} mt-3`}>{message}</div>
        )}

        {shareFileId && (
          <form onSubmit={shareFile} className="card p-4 shadow-sm mt-4 border-success">
            <h5 className="mb-3 d-flex align-items-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-success me-2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
              Share File
            </h5>

            <div className="row g-3 align-items-center">
              <div className="col-md-5">
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter user email"
                  value={shareEmail}
                  onChange={(e) => setShareEmail(e.target.value)}
                />
              </div>

              <div className="col-md-3">
                <CustomSelect
                  value={permissionType}
                  onChange={(val) => setPermissionType(val)}
                  options={[{ label: "DOWNLOAD", value: "DOWNLOAD" }]}
                  className="w-100"
                />
              </div>

              <div className="col-md-2">
                <button className="btn btn-primary w-100" type="submit">
                  Share
                </button>
              </div>

              <div className="col-md-2">
                <button
                  className="btn btn-secondary w-100"
                  type="button"
                  onClick={() => {
                    setShareFileId(null);
                    setShareEmail("");
                    setPermissionType("READ");
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Loading files...</span>
            </div>
            <p className="mt-2 text-muted">Retrieving files from nest...</p>
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="alert alert-info mt-4">No files uploaded yet in this category.</div>
        ) : (
          <div className="table-responsive mt-4" style={{ zIndex: 1 }}>
            <table className="table table-bordered table-hover">
              <thead className="table-secondary">
                <tr>
                  <th>ID</th>
                  <th>File Name</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Uploaded At</th>
                  <th>Folder</th>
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
                    <td>{file.uploadedAt}</td>
                    <td>
                      <CustomSelect
                        value={selectedFolders[file.id] || ""}
                        onChange={(val) =>
                          setSelectedFolders({
                            ...selectedFolders,
                            [file.id]: val,
                          })
                        }
                        options={[
                          { label: "Move to...", value: "" },
                          ...folders.map((f) => ({ label: f.name, value: f.id })),
                        ]}
                        className="w-auto me-2"
                        style={{ display: "inline-block" }}
                      />

                      <button
                        className="btn btn-sm btn-primary py-1 px-3"
                        onClick={() => moveFileToFolder(file.id)}
                        style={{ fontSize: "0.8rem" }}
                      >
                        Go
                      </button>

                      {file.folderName && (
                        <small className="text-muted d-block mt-1 ps-2">
                          Nest: 📁 {file.folderName}
                        </small>
                      )}
                    </td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        <button
                          className="btn btn-sm btn-info text-white d-flex align-items-center"
                          onClick={() =>
                            openPreview(
                              file.id,
                              file.originalFileName || file.fileName,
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
                              file.originalFileName || file.fileName,
                            )
                          }
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                          Get
                        </button>

                        <button
                          className="btn btn-sm btn-warning d-flex align-items-center"
                          onClick={() => setShareFileId(file.id)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                          Share
                        </button>

                        <button
                          className="btn btn-sm btn-secondary d-flex align-items-center"
                          onClick={() => {
                            setPublicShareFileId(file.id);
                            setGeneratedShareLink(null);
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                          Link
                        </button>

                        <button
                          className="btn btn-sm btn-danger d-flex align-items-center"
                          onClick={() => deleteFile(file.id)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {publicShareFileId && (
          <form onSubmit={generateExpiringLink} className="card p-4 shadow-sm mt-4 border-warning">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="m-0 d-flex align-items-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-warning me-2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
                Generate Expiring Public Share Link
              </h5>
              <button
                className="btn-close"
                type="button"
                onClick={() => {
                  setPublicShareFileId(null);
                  setGeneratedShareLink(null);
                }}
              ></button>
            </div>

            <div className="row g-3 align-items-center">
              <div className="col-md-4">
                <label className="form-label text-muted fw-semibold">Link Expiration duration</label>
                <CustomSelect
                  value={publicShareDuration}
                  onChange={(val) => setPublicShareDuration(val)}
                  options={[
                    { label: "1 Hour", value: "1" },
                    { label: "6 Hours", value: "6" },
                    { label: "24 Hours (1 Day)", value: "24" },
                    { label: "168 Hours (7 Days)", value: "168" },
                  ]}
                  className="w-100"
                />
              </div>

              <div className="col-md-3 mt-4">
                <button className="btn btn-primary w-100" type="submit">
                  Generate Link
                </button>
              </div>
            </div>

            {generatedShareLink && (
              <div className="mt-4 p-3 bg-light border rounded-3">
                <p className="text-secondary mb-2" style={{ fontSize: "0.9rem" }}>Anyone with this link can download the file. Valid for {publicShareDuration} hours.</p>
                <div className="d-flex">
                  <input
                    type="text"
                    className="form-control me-2"
                    readOnly
                    value={generatedShareLink}
                  />
                  <button
                    className="btn btn-outline-light d-flex align-items-center"
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedShareLink);
                      setMessage("Link copied to clipboard! 📋");
                      setMessageType("success");
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="me-1"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                    Copy
                  </button>
                </div>
              </div>
            )}
          </form>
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
      <ConfirmModal
        {...confirmState}
        onCancel={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  );
}

export default MyFiles;
