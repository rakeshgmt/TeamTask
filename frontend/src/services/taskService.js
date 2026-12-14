import API from "./api";

export const getAuthHeaders = () => {
  const token = sessionStorage.getItem("authToken");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

const extractError = (error, fallbackMessage) => {
  if (error.response?.status === 401) {
    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("userRole");
  }
  return error.response?.data || { message: fallbackMessage };
};

export const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });

export const getTasks = async (params = {}) => {
  try {
    const response = await API.get("/api/tasks", {
      ...getAuthHeaders(),
      params,
    });
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to load tasks.");
  }
};

export const createTask = async (taskData) => {
  try {
    const response = await API.post("/api/tasks", taskData, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to create task.");
  }
};

export const updateTask = async (taskId, taskData) => {
  try {
    const response = await API.put(`/api/tasks/${taskId}`, taskData, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to update task.");
  }
};

export const assignTask = async (taskId, assignedTo) => {
  try {
    const response = await API.patch(
      `/api/tasks/${taskId}/assign`,
      { assignedTo },
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to assign task.");
  }
};

export const updateTaskStatus = async (taskId, statusOrPayload) => {
  try {
    const payload =
      typeof statusOrPayload === "string"
        ? { status: statusOrPayload }
        : statusOrPayload;

    const response = await API.patch(
      `/api/tasks/${taskId}/status`,
      payload,
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to update task progress.");
  }
};

export const deleteTask = async (taskId) => {
  try {
    const response = await API.delete(`/api/tasks/${taskId}`, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to delete task.");
  }
};

export const uploadTaskAttachment = async (taskId, file) => {
  try {
    const contentBase64 = await fileToBase64(file);
    const response = await API.post(
      `/api/tasks/${taskId}/attachments`,
      {
        originalName: file.name,
        mimeType: file.type || "application/octet-stream",
        contentBase64,
      },
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to upload attachment.");
  }
};

export const downloadTaskAttachment = async (taskId, attachmentId, originalName) => {
  try {
    const response = await API.get(
      `/api/tasks/${taskId}/attachments/${attachmentId}`,
      {
        ...getAuthHeaders(),
        responseType: "blob",
      }
    );

    const contentType = response.headers["content-type"] || "application/octet-stream";
    const blob = new Blob([response.data], { type: contentType });
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.setAttribute("download", originalName || "attachment");
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1500);
  } catch (error) {
    if (error.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const parsed = JSON.parse(text);
        if (error.response.status === 401) {
          sessionStorage.removeItem("authToken");
          sessionStorage.removeItem("user");
          sessionStorage.removeItem("userRole");
        }
        throw parsed;
      } catch (parseErr) {
        if (parseErr?.message) throw parseErr;
      }
    }
    throw extractError(error, "Failed to download attachment.");
  }
};

export const deleteTaskAttachment = async (taskId, attachmentId) => {
  try {
    const response = await API.delete(
      `/api/tasks/${taskId}/attachments/${attachmentId}`,
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to remove attachment.");
  }
};
