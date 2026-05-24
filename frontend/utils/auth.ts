// Helper function to get the auth header with the token in the correct format
export const getAuthHeader = () => {
  const token = localStorage.getItem("authToken")
  return token ? { Authorization: `Token ${token}` } : {}
}

// Function to check if user is authenticated
export const isAuthenticated = () => {
  return !!localStorage.getItem("authToken")
}

// Function to logout user
export const logout = () => {
  localStorage.removeItem("authToken")
  window.location.href = "/login"
}

