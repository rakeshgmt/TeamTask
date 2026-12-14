

import API from "./api";

// Registration API
export const registerUser = async (userData) => {
  try {
    const response = await API.post(
      "/api/auth/register",
      userData
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || {
      message: "Registration failed. Please try again.",
    };
  }
};

// Login API
export const loginUser = async (userData) => {
  try {
    const response = await API.post(
      "/api/auth/login",
      userData
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || {
      message: "Login failed. Please try again.",
    };
  }
};

// Get logged-in user
export const getCurrentUser = async (token) => {
  try {
    const response = await API.get("/api/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || {
      message: "Unable to get user details.",
    };
  }
};

