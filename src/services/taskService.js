
const API_BASE_URL = "https://teamtask-backend-4i01.onrender.com/api";

export const getTasks = async (token) => {
  const response = await fetch(`${API_BASE_URL}/tasks`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch tasks: ${response.status}`);
  }

  return await response.json();
};
