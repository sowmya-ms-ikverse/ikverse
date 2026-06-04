import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import AuthShell from "@/components/auth/parts/AuthShell";
import LoginForm from "@/components/auth/forms/LoginForm";
import { ForgotPasswordForm } from "@/components/auth/forms/ForgotPasswordForm";
import { useContextPath } from "@/hooks/useContextPath";
import { detectContextFromUrl, UserContext } from "@/lib/context";
import { getBrandingForContext } from "@/lib/contextBranding";
import { BackButton } from "@/components/shared/BackButton";

export default function LoginPage() {
  const navigate = useNavigate();
  const { buildPath } = useContextPath();
  const [showForgot, setShowForgot] = useState(false);

  // SEO optimization - auth page should not be indexed
  useSEO({
    title: 'Login - ikVerse.ai',
    description: 'Sign in to your ikVerse.ai account',
    robots: 'noindex, follow',
  });

  // Detect context from current URL
  const context = detectContextFromUrl(window.location.href) as UserContext;
  const branding = getBrandingForContext(context);

  // Staff context should only allow login, no signup
  const isStaffContext = context === 'staff';

  return (
    <>
      <BackButton />
      <AuthShell
        pill=""
        title={branding.title}
        subtitle={branding.subtitle}
        mainHeading={branding.mainHeading}
        iconType={branding.iconType}
        bgColor={branding.bgColor}
      >
        {showForgot ? (
          <ForgotPasswordForm onBackToLogin={() => setShowForgot(false)} />
        ) : (
          <LoginForm
            onSwitchToSignUp={!isStaffContext ? () => navigate(buildPath("/signup")) : undefined}
            onForgotPassword={() => setShowForgot(true)}
          />
        )}
      </AuthShell>
    </>
  );
}

