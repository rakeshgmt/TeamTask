import { useRef, useState } from "react";
import {
  deleteTaskAttachment,
  downloadTaskAttachment,
  uploadTaskAttachment,
} from "../services/taskService";

const MAX_FILE_BYTES = 2 * 1024 * 1024;

const formatFileSize = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

function TaskAttachments({
  taskId,
  attachments = [],
  canUpload = true,
  isAdmin = false,
  onUpdated,
  onError,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleSelectFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > MAX_FILE_BYTES) {
      onError?.("Attachment must be 2 MB or smaller.");
      return;
    }

    try {
      setUploading(true);
      await uploadTaskAttachment(taskId, file);
      await onUpdated?.();
    } catch (err) {
      onError?.(err.message || "Failed to upload attachment.");
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (attachment) => {
    try {
      await downloadTaskAttachment(taskId, attachment._id, attachment.originalName);
    } catch (err) {
      onError?.(err.message || "Failed to download attachment.");
    }
  };

  const handleDelete = async (attachment) => {
    try {
      await deleteTaskAttachment(taskId, attachment._id);
      await onUpdated?.();
    } catch (err) {
      onError?.(err.message || "Failed to delete attachment.");
    }
  };

  return (
    <div
      className="tt-attachments"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="tt-attachments-list tt-attach-scroll">
        {attachments.length === 0 ? (
          <span className="tt-attach-empty">No files attached</span>
        ) : (
          attachments.map((file) => {
            const canDelete = Boolean(isAdmin);
            return (
              <div key={file._id} className="tt-attach-chip">
                <button
                  type="button"
                  className="tt-attach-download"
                  onClick={() => handleDownload(file)}
                  title={`Download ${file.originalName}`}
                >
                  <span className="tt-attach-icon" aria-hidden="true">📎</span>
                  <span className="tt-attach-name">{file.originalName}</span>
                  <span className="tt-attach-size">({formatFileSize(file.size)})</span>
                </button>
                {canDelete && (
                  <button
                    type="button"
                    className="tt-attach-remove"
                    onClick={() => handleDelete(file)}
                    title="Remove attachment"
                    aria-label={`Remove ${file.originalName}`}
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {canUpload && attachments.length < 5 && (
        <>
          <input
            ref={inputRef}
            type="file"
            className="tt-hidden-file"
            accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.doc,.docx,.xls,.xlsx"
            onChange={handleSelectFile}
          />
          <button
            type="button"
            className="tt-btn-attach"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? "Uploading..." : "+ Attach File"}
          </button>
        </>
      )}
    </div>
  );
}

export default TaskAttachments;
