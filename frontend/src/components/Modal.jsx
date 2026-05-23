// src/components/Modal.jsx
// Заедничка popup modal компонента
// Се користи за сите форми: локации, категории, попис

import "../styles/modal.css";

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        {/* Header */}
        <div className="modal-header">
          <h2 style={{ margin: 0, color: "#313539", fontSize: "1.1rem" }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none", border: "none",
              fontSize: "1.3rem", cursor: "pointer",
              color: "#6B7280", lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>
        {/* Содржина */}
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
}

export default Modal;