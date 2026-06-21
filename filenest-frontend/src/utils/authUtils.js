export const getUserFromToken = () => {
  const token = localStorage.getItem("token");

  if (!token) return null;

  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch (error) {
    console.log("Invalid token:", error);
    return null;
  }
};

export const getUserRoles = () => {
  const user = getUserFromToken();

  if (!user) return [];

  return user.roles || user.authorities || [];
};

export const hasRole = (role) => {
  const roles = getUserRoles();

  return roles.includes(role) || roles.includes(`ROLE_${role}`);
};
