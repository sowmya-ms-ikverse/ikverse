import { useNavigate } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import AuthShell from "@/components/auth/parts/AuthShell";
import SignUpForm from "@/components/auth/forms/SignupForm";
import { useContextPath } from "@/hooks/useContextPath";
import { detectContextFromUrl, UserContext } from "@/lib/context";
import { getBrandingForContext } from "@/lib/contextBranding";
import { BackButton } from "@/components/shared/BackButton";

export default function SignupPage() {
  const navigate = useNavigate();
  const { buildPath } = useContextPath();

  // SEO optimization - auth page should not be indexed
  useSEO({
    title: 'Sign Up - ikVerse.ai',
    description: 'Create a new ikVerse.ai account to get started',
    robots: 'noindex, follow',
  });

  // Detect context from current URL
  const context = detectContextFromUrl(window.location.href) as UserContext;
  const branding = getBrandingForContext(context);

  return (
    <>
      <BackButton />
      <AuthShell
        pill="ik verse • beta access"
        title={branding.title}
        subtitle={branding.subtitle}
        mainHeading={branding.mainHeading}
        iconType={branding.iconType}
        bgColor={branding.bgColor}
      >
        <SignUpForm onSwitchToLogin={() => navigate(buildPath("/login"))} />
      </AuthShell>
    </>
  );
}