import { useLocation } from "react-router-dom";
import { UserContext, getContextPath, stripContextPath } from "@/lib/context";

/**
 * Hook to get context-aware navigation helper
 * Automatically adds the correct path prefix (/staff, /company) to all navigations
 */
export function useContextPath() {
  const location = useLocation();
  
  // Detect context from current path
  const context: UserContext = location.pathname.startsWith("/staff")
    ? UserContext.IKVERSE_INTERNAL
    : location.pathname.startsWith("/company")
    ? UserContext.SAAS_COMPANY
    : UserContext.FREELANCE;

  const contextPath = getContextPath(context);

  /**
   * Build a full path with the correct context prefix
   * Example: buildPath("/dashboard") -> "/staff/dashboard" (if in staff context)
   */
  const buildPath = (path: string): string => {
    // Strip any existing context prefix first
    const cleanPath = stripContextPath(path);
    // Add the correct context prefix
    return contextPath ? `${contextPath}${cleanPath}` : cleanPath;
  };

  return { context, contextPath, buildPath };
}
