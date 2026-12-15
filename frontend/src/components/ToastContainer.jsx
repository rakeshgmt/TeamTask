function ToastContainer({ toasts = [], onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="tt-toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`tt-toast tt-toast-${toast.type || "info"}`}>
          <div className="tt-toast-body">
            <span className="tt-toast-dot" aria-hidden="true" />
            <span className="tt-toast-msg">{toast.message}</span>
            <button
              type="button"
              className="tt-toast-close"
              onClick={() => onDismiss(toast.id)}
              aria-label="Close notification"
            >
              ×
            </button>
          </div>
          <div
            className="tt-toast-timer"
            style={{ animationDuration: `${toast.duration || 4000}ms` }}
          />
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
