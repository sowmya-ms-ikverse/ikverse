import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Token, AuthAPI } from "@/lib/api";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const token = Token.get();

  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        setIsValid(false);
        return;
      }

      try {
        // Verify token is still valid by calling a protected endpoint
        await AuthAPI.me(token);
        setIsValid(true);
      } catch (err: any) {
        // Token is invalid or expired
        console.error("Token validation failed:", err);
        Token.clear();
        setIsValid(false);
      }
    };

    validateToken();
  }, [token]);

  // Show nothing while validating
  if (isValid === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Redirect to home if no token or invalid token
  if (!token || !isValid) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}


