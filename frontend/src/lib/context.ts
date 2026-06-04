/**
 * User Context Utilities
 * Handles path-based and subdomain-based context detection (staff, company, freelance)
 */

export enum UserContext {
  IKVERSE_INTERNAL = "staff",   // staff.app.ikverse.ai or /staff
  SAAS_COMPANY = "company",     // company.app.ikverse.ai or /company
  FREELANCE = "freelance",      // app.ikverse.ai (default, no prefix)
}

/**
 * Detect context from current URL path or subdomain
 * Priority: subdomain > path > default to FREELANCE
 */
export function detectContextFromUrl(url: string = window.location.href): UserContext {
  const urlObj = new URL(url);
  const hostname = urlObj.hostname.toLowerCase();
  const pathname = urlObj.pathname.toLowerCase();

  // 1. Check subdomain first (future: staff.app.ikverse.ai)
  if (hostname.startsWith("staff.")) {
    return UserContext.IKVERSE_INTERNAL;
  }
  if (hostname.startsWith("company.")) {
    return UserContext.SAAS_COMPANY;
  }

  // 2. Fall back to path routing (current: app.ikverse.ai/staff)
  if (pathname.startsWith("/staff")) {
    return UserContext.IKVERSE_INTERNAL;
  }
  if (pathname.startsWith("/company")) {
    return UserContext.SAAS_COMPANY;
  }

  // 3. Default to freelance
  return UserContext.FREELANCE;
}

/**
 * Get the path prefix for a context
 * Returns "/staff", "/company", or "" (empty for freelance)
 */
export function getContextPath(context: UserContext): string {
  if (context === UserContext.IKVERSE_INTERNAL) return "/staff";
  if (context === UserContext.SAAS_COMPANY) return "/company";
  return "";
}

/**
 * Get the display label for a context
 */
export function getContextLabel(context: UserContext): string {
  if (context === UserContext.IKVERSE_INTERNAL) return "IKVerse Internal";
  if (context === UserContext.SAAS_COMPANY) return "Company Admin";
  return "Freelance Designer";
}

/**
 * Build a full path with context prefix
 * Examples:
 *   buildContextPath("staff", "/dashboard") -> "/staff/dashboard"
 *   buildContextPath("freelance", "/dashboard") -> "/dashboard"
 */
export function buildContextPath(context: UserContext, path: string): string {
  const prefix = getContextPath(context);
  // Ensure path starts with /
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return prefix ? `${prefix}${normalizedPath}` : normalizedPath;
}

/**
 * Strip context from a path
 * Examples:
 *   stripContextPath("/staff/dashboard") -> "/dashboard"
 *   stripContextPath("/dashboard") -> "/dashboard"
 */
export function stripContextPath(path: string): string {
  if (path.startsWith("/staff/")) return path.slice(6);
  if (path.startsWith("/company/")) return path.slice(8);
  if (path === "/staff" || path === "/company") return "/";
  return path;
}

/**
 * Check if a role should use a specific context
 */
export function roleToContext(role: string): UserContext {
  const internalStaffRoles = ["ADMIN", "SALES", "SUPPORT"];
  const companyRoles = ["PROJECT_MANAGER", "SITE_SUPERVISOR", "ACCOUNTS"];

  if (internalStaffRoles.includes(role.toUpperCase())) {
    return UserContext.IKVERSE_INTERNAL;
  }
  if (companyRoles.includes(role.toUpperCase())) {
    return UserContext.SAAS_COMPANY;
  }
  // Default: HOMEOWNER, DESIGNER, FACTORY -> freelance
  return UserContext.FREELANCE;
}
