import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth";
import { UserContext, detectContextFromUrl, getContextPath, buildContextPath, roleToContext } from "@/lib/context";

/**
 * Hook to manage user context (staff, company, freelance)
 * Detects from URL path/subdomain and syncs with user role
 */
export function useUserContext() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [context, setContext] = useState<UserContext>(UserContext.FREELANCE);

  useEffect(() => {
    // Detect context from URL
    const urlContext = detectContextFromUrl(window.location.href);
    
    // If user is logged in, verify context matches their role
    if (user?.role) {
      const roleContext = roleToContext(user.role);
      
      // If URL context doesn't match role context, redirect to correct path
      if (urlContext !== roleContext && urlContext !== UserContext.FREELANCE) {
        // User is at wrong context path, redirect to their role's context
        const correctPath = buildContextPath(roleContext, location.pathname);
        navigate(correctPath, { replace: true });
        setContext(roleContext);
        return;
      }
    }
    
    setContext(urlContext);
  }, [location.pathname, user?.role, navigate]);

  return {
    context,
    contextPath: getContextPath(context),
    buildPath: (path: string) => buildContextPath(context, path),
  };
}
