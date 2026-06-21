import React from "react";

export function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger",
}) {
  if (!isOpen) return null;

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{
        backgroundColor: "rgba(15, 23, 42, 0.45)",
        backdropFilter: "blur(5px)",
        zIndex: 1060,
        transition: "opacity 0.15s linear",
      }}
      onClick={onCancel}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        style={{
          maxWidth: "480px",
          width: "90%",
          margin: "1.75rem auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="modal-content card border-0 shadow-lg"
          style={{
            padding: "0",
            borderRadius: "20px",
            overflow: "hidden",
            backgroundColor: "#ffffff",
          }}
        >
          {/* Header */}
          <div className="modal-header d-flex justify-content-between align-items-center p-3 border-bottom border-light">
            <h5
              className="modal-title m-0 font-heading text-dark"
              style={{
                fontSize: "1.2rem",
                fontWeight: "600",
                color: "var(--text-primary)",
              }}
            >
              {title}
            </h5>
            <button
              className="btn-close"
              type="button"
              onClick={onCancel}
              aria-label="Close"
              style={{ cursor: "pointer" }}
            ></button>
          </div>

          {/* Body */}
          <div
            className="modal-body p-4"
            style={{
              backgroundColor: "#f8fbfb",
              textAlign: "left",
            }}
          >
            <p
              className="text-secondary m-0"
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "0.95rem",
                lineHeight: "1.5",
                color: "var(--text-secondary)",
              }}
            >
              {message}
            </p>
          </div>

          {/* Footer */}
          <div className="modal-footer p-3 bg-white d-flex justify-content-end gap-2 border-top border-light">
            <button
              type="button"
              className="btn btn-secondary py-2 px-4"
              style={{
                fontSize: "0.85rem",
                borderRadius: "30px",
                fontWeight: "500",
                cursor: "pointer",
              }}
              onClick={onCancel}
            >
              {cancelText}
            </button>
            <button
              type="button"
              className={`btn btn-${type === "danger" ? "danger" : "primary"} py-2 px-4`}
              style={{
                fontSize: "0.85rem",
                borderRadius: "30px",
                fontWeight: "500",
                cursor: "pointer",
              }}
              onClick={onConfirm}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
