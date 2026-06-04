import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { Auth0Provider } from "@auth0/auth0-react";
import { useEffect, useState } from "react";
import LoginPage from "./pages/Login";
import SignupPage from "./pages/Signup";
import OnboardingPage from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import StaffDashboard from "./pages/StaffDashboard";
import CompanyDashboard from "./pages/CompanyDashboard";
import ContextSelectionPage from "./pages/ContextSelection";
import { ProfileSync } from "./components/auth/parts/ProfileSync";
import { useAuth } from "@/hooks/useAuth";
import { AuthAPI } from "@/lib/api";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import "@/styles/auth.css";
import { UserContext, roleToContext, getContextPath } from "@/lib/context";

const queryClient = new QueryClient();

const domain = import.meta.env.VITE_AUTH0_DOMAIN;
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
const audience = import.meta.env.VITE_AUTH0_AUDIENCE;

const Auth0ProviderWithRedirectCallback = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();

  const onRedirectCallback = (appState: any) => {
    // Get the stored context from localStorage (set before redirecting to Auth0)
    const storedContext = localStorage.getItem('auth_context');
    console.log('[AUTH0 CALLBACK] Stored context:', storedContext);
    
    if (storedContext) {
      // Navigate to the context-specific path (e.g., /staff or /company)
      const targetPath = `/${storedContext}`;
      console.log('[AUTH0 CALLBACK] Navigating to:', targetPath);
      navigate(targetPath, { replace: true });
      // Keep the context in localStorage so RootPath can use it if needed
    } else {
      // Navigate to root or appState returnTo
      console.log('[AUTH0 CALLBACK] No stored context, navigating to:', appState?.returnTo || "/");
      navigate(appState?.returnTo || "/", { replace: true });
    }
  };

  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: audience,
        scope: "openid profile email",
      }}
      onRedirectCallback={onRedirectCallback}
      cacheLocation="localstorage"
      useRefreshTokens={true}
    >
      {children}
    </Auth0Provider>
  );
};

const RootPath = () => {
  const { isAuthenticated, isLoading, user, getToken } = useAuth();
  const navigate = useNavigate();
  const location = useNavigate();
  const [searchParams] = useSearchParams();
  const authError = searchParams.get('error');
  const authErrorDescription = searchParams.get('error_description');
  const [isCheckingProfile, setIsCheckingProfile] = useState(false);
  const [hasCompleteProfile, setHasCompleteProfile] = useState<boolean | null>(null);

  // Detect context from URL first, then fallback to localStorage (for post-OAuth redirect)
  const urlPath = window.location.pathname;
  const contextPrefix = urlPath.startsWith('/staff') ? '/staff' : urlPath.startsWith('/company') ? '/company' : '';
  
  console.log('[RootPath] At path:', urlPath);
  console.log('[RootPath] Context prefix:', contextPrefix || '(empty - freelance)');
  console.log('[RootPath] Auth0 isAuthenticated:', isAuthenticated);
  
  // If user is authenticated but no context in URL, check localStorage
  useEffect(() => {
    if (isAuthenticated && !contextPrefix && !isLoading) {
      const storedContext = localStorage.getItem('auth_context');
      console.log('[RootPath] Auth0 authenticated, no context prefix. Stored context:', storedContext);
      if (storedContext) {
        // Navigate to the staff/company path and clear the stored context
        navigate(`/${storedContext}`, { replace: true });
        localStorage.removeItem('auth_context');
      }
    }
  }, [isAuthenticated, isLoading, contextPrefix, navigate]);

  useEffect(() => {
    const checkProfile = async () => {
      if (!isAuthenticated || isLoading) {
        setHasCompleteProfile(null);
        return;
      }

      setIsCheckingProfile(true);
      try {
        const token = await getToken();
        if (!token) {
          setHasCompleteProfile(false);
          return;
        }

        // Use backend canonical profile so old social users with existing DB/Auth0
        // metadata are routed directly to dashboard.
        const me = await AuthAPI.me(token);
        const resolvedUser = me?.user ?? me;
        const complete = !!(resolvedUser?.mobile && resolvedUser?.first_name);
        setHasCompleteProfile(complete);
      } catch {
        // Fallback to token claims if /me is temporarily unavailable.
        const fallbackHasMobile = !!(user?.user_metadata?.mobile || user?.mobile || user?.phone_number);
        setHasCompleteProfile(fallbackHasMobile);
      } finally {
        setIsCheckingProfile(false);
      }
    };

    checkProfile();
  }, [isAuthenticated, isLoading, getToken, user]);

  // 1. Handle explicit Auth0 callback errors (for example duplicate social email denial)
  if (authError) {
    const description = authErrorDescription
      ? decodeURIComponent(authErrorDescription.replace(/\+/g, ' '))
      : 'Authentication failed. Please try another login method.';

    return (
      <div className="flex h-screen items-center justify-center px-4">
        <div className="w-full max-w-xl space-y-4">
          <Alert variant="destructive">
            <AlertTitle>Authentication failed</AlertTitle>
            <AlertDescription>{description}</AlertDescription>
          </Alert>
          <Button className="w-full" onClick={() => window.location.assign(`${contextPrefix}/login`)}>
            Back to Login
          </Button>
        </div>
      </div>
    );
  }

  // 2. If we are currently processing an Auth0 redirect (params in URL), stay on root
  if (searchParams.get('code') || searchParams.get('state')) {
    return (
      <div className="flex h-screen flex-col items-center justify-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-muted-foreground font-medium">Completing authentication...</p>
      </div>
    );
  }

  // 3. If SDK is still loading session from storage
  if (isLoading || (isAuthenticated && (isCheckingProfile || hasCompleteProfile === null))) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-muted-foreground">Checking session...</p>
      </div>
    );
  }
  
  // 4. Final redirect
  const localToken = localStorage.getItem('ik_token');
  console.log('[RootPath] Final redirect check:');
  console.log('  - isAuthenticated (Auth0):', isAuthenticated);
  console.log('  - localToken (direct login):', localToken ? 'YES' : 'NO');
  console.log('  - contextPrefix:', contextPrefix || '(empty)');
  console.log('  - hasCompleteProfile:', hasCompleteProfile);
  
  if (isAuthenticated) {
    console.log('[RootPath] Redirecting via Auth0 path...');
    const userRole = user?.role || user?.user_metadata?.role || "";
    const resolvedContext = roleToContext(userRole);
    const resolvedPrefix = getContextPath(resolvedContext);
    
    const dashboardPath = `${resolvedPrefix}/dashboard`;
    const onboardingPath = `${resolvedPrefix}/onboarding`;
    const target = hasCompleteProfile ? dashboardPath : onboardingPath;
    console.log('[RootPath] Auth0 redirect to resolved path:', target);
    return hasCompleteProfile ? <Navigate to={dashboardPath} replace /> : <Navigate to={onboardingPath} replace />;
  }
  
  // If user is NOT authenticated via Auth0 but has a token in localStorage (direct login),
  // redirect to the context-specific dashboard
  if (localToken) {
    const storedUserStr = localStorage.getItem('ik_user');
    let userRole = "";
    if (storedUserStr) {
      try {
        const parsed = JSON.parse(storedUserStr);
        userRole = parsed.role || "";
      } catch (e) {
        console.error("Failed to parse stored user:", e);
      }
    }
    const resolvedContext = roleToContext(userRole);
    const resolvedPrefix = getContextPath(resolvedContext);
    const dashboardPath = `${resolvedPrefix}/dashboard`;
    console.log('[RootPath] Direct login detected. Redirecting to resolved path:', dashboardPath);
    return <Navigate to={dashboardPath} replace />;
  }
  
  console.log('[RootPath] No authentication detected. Redirecting to /context-select');
  return <Navigate to="/context-select" replace />;
};

// ─── Role Guard ──────────────────────────────────────────────────────────────
const RoleGuard = ({ children, expectedContext }: { children: React.ReactNode; expectedContext: UserContext }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const localToken = localStorage.getItem('ik_token');

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center flex-col space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-muted-foreground font-medium">Checking authorization...</p>
      </div>
    );
  }

  if (!isAuthenticated && !localToken) {
    console.log('[RoleGuard] Not authenticated. Redirecting to root...');
    return <Navigate to="/" replace />;
  }

  // Resolve user role
  let userRole = user?.role || user?.user_metadata?.role || "";
  if (!userRole) {
    const storedUserStr = localStorage.getItem('ik_user');
    if (storedUserStr) {
      try {
        const parsed = JSON.parse(storedUserStr);
        userRole = parsed.role || "";
      } catch (e) {
        console.warn("Failed to parse stored user data:", e);
      }
    }
  }

  const actualContext = roleToContext(userRole);
  if (actualContext !== expectedContext) {
    const correctPrefix = getContextPath(actualContext);
    const target = `${correctPrefix}/dashboard`;
    console.warn(`[RoleGuard] Access Denied for role '${userRole}' on context '${expectedContext}'. Redirecting to '${target}'...`);
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Auth0ProviderWithRedirectCallback>
          <ProfileSync />
          <Routes>
            {/* Root context detection */}
            <Route path="/" element={<RootPath />} />

            {/* Context Selection - shown to all unauthenticated users */}
            <Route path="/context-select" element={<ContextSelectionPage />} />

            {/* FREELANCE/DEFAULT CONTEXT (no prefix) */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/dashboard/*" element={
              <RoleGuard expectedContext={UserContext.FREELANCE}>
                <Dashboard />
              </RoleGuard>
            } />

            {/* STAFF CONTEXT (/staff prefix) - LOGIN ONLY */}
            <Route path="/staff" element={<RootPath />} />
            <Route path="/staff/login" element={<LoginPage />} />
            <Route path="/staff/dashboard/*" element={
              <RoleGuard expectedContext={UserContext.IKVERSE_INTERNAL}>
                <StaffDashboard />
              </RoleGuard>
            } />

            {/* COMPANY CONTEXT (/company prefix) */}
            <Route path="/company" element={<RootPath />} />
            <Route path="/company/login" element={<LoginPage />} />
            <Route path="/company/signup" element={<SignupPage />} />
            <Route path="/company/onboarding" element={<OnboardingPage />} />
            <Route path="/company/dashboard/*" element={
              <RoleGuard expectedContext={UserContext.SAAS_COMPANY}>
                <CompanyDashboard />
              </RoleGuard>
            } />

            {/* Catch-all - redirect to root */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Auth0ProviderWithRedirectCallback>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
