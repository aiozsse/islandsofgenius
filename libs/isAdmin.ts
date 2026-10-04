const ADMIN_EMAIL = "dominiquecastaneda@yahoo.com";

const isAdmin = (email?: string | null) => {
  if (!email) return false;

  return email.trim().toLowerCase() === ADMIN_EMAIL;
};

export default isAdmin;