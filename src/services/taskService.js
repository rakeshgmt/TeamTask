
const API_BASE_URL = "https://teamtask-backend-4i01.onrender.com/api";

export const getTasks = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || `Failed to fetch tasks: ${response.status}`
      );
    }

    return result.data;
  } catch (error) {
    throw new Error(error.message || "Unable to connect to the server");
  }
};
