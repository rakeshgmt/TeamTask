import { useEffect } from "react";

function ConfirmModal({
  open,
  title = "Confirm Action",
  message,
  confirmLabel = "Confirm Delete",
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) {
        onCancel?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="tt-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onCancel?.();
        }
      }}
    >
      <div className="tt-modal tt-confirm-modal">
        <div className="tt-modal-head">
          <h2 id="confirm-modal-title">{title}</h2>
          <button
            type="button"
            className="tt-modal-close"
            disabled={loading}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
          >
            ×
          </button>
        </div>

        <p className="tt-confirm-msg">{message}</p>

        <div className="tt-modal-actions">
          <button
            type="button"
            className="tt-btn-secondary"
            disabled={loading}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="tt-btn-danger"
            disabled={loading}
            onClick={onConfirm}
          >
            {loading ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;

