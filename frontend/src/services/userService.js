import API from "./api";
import { getAuthHeaders } from "./taskService";

const extractError = (error, fallbackMessage) => {
  if (error.response?.status === 401) {
    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("userRole");
  }
  return error.response?.data || { message: fallbackMessage };
};

export const getEmployees = async () => {
  try {
    const response = await API.get("/api/users", getAuthHeaders());
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to load employees.");
  }
};

export const deleteEmployee = async (userId) => {
  try {
    const response = await API.delete(`/api/users/${userId}`, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to remove employee.");
  }
};

export const getAdminDashboard = async () => {
  try {
    const response = await API.get("/api/dashboard/admin", getAuthHeaders());
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to load admin dashboard.");
  }
};

export const getEmployeeDashboard = async () => {
  try {
    const response = await API.get("/api/dashboard/employee", getAuthHeaders());
    return response.data;
  } catch (error) {
    throw extractError(error, "Failed to load employee dashboard.");
  }
};
