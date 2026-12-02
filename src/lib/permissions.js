export const ROLES = {
  ADMIN: "admin",
  STAFF: "staff",
  STUDENT: "student",
};

// প্রতিটি রোল কোন কোন ড্যাশবোর্ড রুট অ্যাক্সেস করতে পারবে
export const ROLE_ALLOWED_ROUTES = {
  admin: [
    "/addStudent",
    "/allStudent",
    "/present",
    "/attendenceHistory",
    "/absent",
    "/exam",
    "/profile",
    "/users",
    "/service",
  ],
  staff: [
    "/allStudent",
    "/present",
    "/attendenceHistory",
    "/absent",
    "/exam",
    "/profile",
    "/service",
  ],
  student: [
    "/profile",
    "/service",
  ],
};

export function canAccessRoute(role, pathname) {
  const userRole = role || ROLES.STUDENT;
  if (userRole === ROLES.ADMIN) return true;

  const allowed = ROLE_ALLOWED_ROUTES[userRole] || ROLE_ALLOWED_ROUTES.student;
  return allowed.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export function getDefaultRouteForRole(role) {
  if (role === ROLES.ADMIN || role === ROLES.STAFF) {
    return "/present";
  }
  return "/profile";
}
