import { useState, useRef, useEffect } from "react";

export function CustomSelect({ options, value, onChange, className, style }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div
      className={`custom-select-container ${className || ""}`}
      ref={dropdownRef}
      style={{
        position: "relative",
        display: "inline-block",
        zIndex: isOpen ? 1000 : "auto",
        ...style
      }}
    >
      <button
        type="button"
        className="form-select text-start d-flex align-items-center justify-content-between"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          cursor: "pointer",
          minWidth: "160px",
          fontFamily: "var(--font-body)",
          fontWeight: "500",
        }}
      >
        <span>{selectedOption ? selectedOption.label : ""}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="ms-2"
          style={{ transition: "transform 0.2s", transform: isOpen ? "rotate(180deg)" : "none" }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {isOpen && (
        <ul
          className="custom-select-options shadow-lg border"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            minWidth: "100%",
            width: "max-content",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            padding: "6px",
            marginTop: "6px",
            zIndex: 1050,
            listStyle: "none",
            maxHeight: "200px",
            overflowY: "auto",
            margin: 0,
          }}
        >
          {options.map((opt) => (
            <li
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`custom-select-option ${opt.value === value ? "selected-option" : ""}`}
              style={{
                padding: "8px 14px",
                borderRadius: "10px",
                cursor: "pointer",
                fontSize: "0.85rem",
                fontFamily: "var(--font-body)",
                backgroundColor: opt.value === value ? "var(--bg-tertiary)" : "transparent",
                color: opt.value === value ? "var(--accent-green)" : "var(--text-secondary)",
                fontWeight: opt.value === value ? "600" : "400",
                transition: "all 0.15s ease",
              }}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
