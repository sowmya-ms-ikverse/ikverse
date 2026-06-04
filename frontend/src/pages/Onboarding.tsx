import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Home, Briefcase, Factory, Crown, Megaphone, Headphones, 
  Users, MapPin, DollarSign, Phone, Loader2 
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { useContextPath } from '@/hooks/useContextPath';
import { AuthAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { detectContextFromUrl, UserContext } from '@/lib/context';
import { CONTEXT_BRANDING } from '@/lib/contextBranding';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { COUNTRY_CODES, UserRole, ROLE_LABELS, ROLES_BY_CONTEXT } from '@/types/auth';
import { CitySearchInput } from '@/components/auth/CitySearchInput';
import { EmailOtpVerificationStep } from '@/components/auth/forms/EmailOtpVerificationStep';
import { MobileOtpVerificationStep } from '@/components/auth/forms/MobileOtpVerificationStep';
import AuthShell from '@/components/auth/parts/AuthShell';
import { BackButton } from '@/components/shared/BackButton';

// All icons for 10 roles
const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  homeowner: <Home size={20} />,
  designer: <Briefcase size={20} />,
  factory: <Factory size={20} />,
  admin: <Crown size={20} />,
  sales: <Megaphone size={20} />,
  support: <Headphones size={20} />,
  project_manager: <Users size={20} />,
  site_supervisor: <MapPin size={20} />,
  accounts: <DollarSign size={20} />,
  org_support: <Phone size={20} />,
};

type OnboardingStep = 'profile' | 'email_otp' | 'mobile_otp';

// ────────────────────────────────────────────────────────────────────────────────
// Page component
// ────────────────────────────────────────────────────────────────────────────────
export default function OnboardingPage() {
  const navigate = useNavigate();
  const { buildPath } = useContextPath();
  const { toast } = useToast();
  const { user, getToken } = useAuth();

  // Detect context from URL
  const context = useMemo(
    () => detectContextFromUrl(window.location.href) as UserContext,
    []
  );

  // Get context-specific roles
  const contextRoles = useMemo(
    () => ROLES_BY_CONTEXT[context] || ROLES_BY_CONTEXT['freelance'],
    [context]
  );

  const [step, setStep] = useState<OnboardingStep>('profile');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  // ── Pre-fill from social login ──────────────────────────────────────────────
  const socialFirstName = user?.given_name || user?.name?.split(' ')[0] || '';
  const socialLastName  = user?.family_name || user?.name?.split(' ').slice(1).join(' ') || '';
  const socialEmail     = user?.email || '';
  const emailVerified   = user?.email_verified ?? false;

  // Create dynamic schema based on context roles
  const profileSchema = z.object({
    role: z.enum(contextRoles as [UserRole, ...UserRole[]]),
    firstName: z.string().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    mobileCountryCode: z.string().min(1, 'Required'),
    mobileNumber: z.string().regex(/^\d{10}$/, 'Mobile must be 10 digits'),
    city: z.string().min(1, 'City is required'),
  });

  type ProfileFormData = z.infer<typeof profileSchema>;

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      role: contextRoles[0] as UserRole,
      firstName: socialFirstName,
      lastName: socialLastName,
      email: socialEmail,
      mobileCountryCode: '+91',
      mobileNumber: '',
      city: '',
    },
  });

  const selectedRole = watch('role');

  // ── Step 1 submit ───────────────────────────────────────────────────────────
  const onProfileSubmit = (data: ProfileFormData) => {
    setFormData(data);
    // If email not verified (e.g. LinkedIn) → email OTP first, else straight to mobile OTP
    const needsEmailVerification = !emailVerified || !data.email;
    setStep(needsEmailVerification ? 'email_otp' : 'mobile_otp');
  };

  // ── Final step: assign role + save profile ──────────────────────────────────
  const handleFullyVerified = async () => {
    if (!formData) return;
    setIsSubmitting(true);

    try {
      const token = await getToken();
      if (!token) {
        toast({ title: 'Session expired', description: 'Please log in again.', variant: 'destructive' });
        navigate(buildPath('/login'));
        return;
      }

      // 1. Assign role in Auth0 via backend
      const roleValue = formData.role.toUpperCase();
      console.log(`[Onboarding] Assigning role '${roleValue}'...`);
      await AuthAPI.registerRole({ role: roleValue }, token);
      console.log(`[Onboarding] ✅ Role '${roleValue}' assigned.`);

      // 2. Save profile metadata in Auth0 user_metadata
      await AuthAPI.registerProfile({
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        mobile: `${formData.mobileCountryCode}${formData.mobileNumber}`,
        city: formData.city,
      }, token);

      // 3. Save role to localStorage for header badge (normalize company roles)
      // ORG_SUPPORT → SUPPORT, ORG_ACCOUNT → ACCOUNTS, etc.
      let normalizedRole = formData.role;
      const roleNormalizationMap: Record<string, string> = {
        'org_support': 'support',
        'org_account': 'accounts',
        'org_project_manager': 'project_manager',
        'org_site_supervisor': 'site_supervisor',
      };
      if (normalizedRole in roleNormalizationMap) {
        normalizedRole = roleNormalizationMap[normalizedRole];
      }
      
      const userData = localStorage.getItem('ik_user');
      const parsedUser = userData ? JSON.parse(userData) : {};
      localStorage.setItem('ik_user', JSON.stringify({
        ...parsedUser,
        name: formData.firstName || 'User',
        email: formData.email,
        role: normalizedRole
      }));

      toast({ title: 'Welcome to ikVerse! 🎉', description: `Your profile is complete and role set to ${roleValue}.` });
      navigate(buildPath('/dashboard'));

    } catch (err: any) {
      console.error('[Onboarding] Error:', err);
      toast({ title: 'Setup failed', description: err.message || 'Something went wrong. Please try again.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Determine what to render on the right ───────────────────────────────────
  const renderContent = () => {
    if (step === 'email_otp' && formData) {
      return (
        <EmailOtpVerificationStep
          email={formData.email}
          onVerified={() => setStep('mobile_otp')}
          onBack={() => setStep('profile')}
        />
      );
    }

    if (step === 'mobile_otp' && formData) {
      return (
        <MobileOtpVerificationStep
          mobileNumber={formData.mobileNumber}
          mobileCountryCode={formData.mobileCountryCode}
          onVerified={handleFullyVerified}
          onBack={() => setStep(emailVerified ? 'profile' : 'email_otp')}
        />
      );
    }

    return (
      <div className="space-y-4">
        {/* Header — context-specific */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">
            {context === 'staff' 
              ? 'Complete Your Staff Profile' 
              : context === 'company' 
              ? 'Complete Your Company Profile' 
              : 'Complete Your Profile'}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">Just a few more details to get you started</p>
        </div>

        <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-3">

          {/* Role picker — context-aware */}
          <div className="space-y-1">
            <Label className="text-xs">I am a</Label>
            <div className={`grid gap-2 ${contextRoles.length <= 3 ? 'grid-cols-3' : contextRoles.length <= 5 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
              {contextRoles.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setValue('role', role)}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${
                    selectedRole === role
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-primary/50 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <div className={`${selectedRole === role ? 'text-primary' : ''}`}>
                    {ROLE_ICONS[role]}
                  </div>
                  <span className="text-[10px] font-medium mt-0.5">{ROLE_LABELS[role]}</span>
                </button>
              ))}
            </div>
            {errors.role && <p className="text-xs text-destructive">{errors.role.message}</p>}
          </div>

          {/* Name */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="firstName" className="text-xs">First Name</Label>
              <Input
                id="firstName"
                placeholder="John"
                {...register('firstName')}
                className={`h-9 ${errors.firstName ? 'border-destructive' : ''}`}
              />
              {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="lastName" className="text-xs">Last Name</Label>
              <Input
                id="lastName"
                placeholder="Doe"
                {...register('lastName')}
                className={`h-9 ${errors.lastName ? 'border-destructive' : ''}`}
              />
              {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
            </div>
          </div>

          {/* Mobile + City */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs">Mobile Number</Label>
              <div className="flex gap-1">
                <Select defaultValue="+91" onValueChange={(v) => setValue('mobileCountryCode', v)}>
                  <SelectTrigger className="w-[72px] h-9 px-2 shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRY_CODES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        {c.flag} {c.code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder="9876543210"
                  {...register('mobileNumber')}
                  className={`flex-1 h-9 min-w-0 ${errors.mobileNumber ? 'border-destructive' : ''}`}
                />
              </div>
              {errors.mobileNumber && <p className="text-xs text-destructive">{errors.mobileNumber.message}</p>}
            </div>
            <div className="space-y-1">
              <Label className="text-xs">City</Label>
              <CitySearchInput
                value={watch('city') || ''}
                onChange={(v) => setValue('city', v)}
                error={!!errors.city}
                countryCode={watch('mobileCountryCode')}
              />
              {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1">
            <Label htmlFor="email" className="text-xs">
              Email
              {emailVerified && (
                <span className="ml-2 text-[10px] text-green-600 font-medium">✓ Verified</span>
              )}
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              {...register('email')}
              readOnly={emailVerified && !!socialEmail}
              className={`h-9 ${errors.email ? 'border-destructive' : ''} ${emailVerified && socialEmail ? 'bg-muted cursor-not-allowed' : ''}`}
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            {!emailVerified && (
              <p className="text-[10px] text-amber-600">
                ⚠️ Email not verified — you'll receive an OTP to verify it next.
              </p>
            )}
          </div>

          {/* Submit */}
          <Button type="submit" className="w-full h-10 mt-2" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Continue
          </Button>
        </form>
      </div>
    );
  };

  return (
    <>
      <BackButton />
      <AuthShell
        pill="onboarding"
        title={CONTEXT_BRANDING[context].title}
        subtitle={CONTEXT_BRANDING[context].subtitle}
        mainHeading={CONTEXT_BRANDING[context].mainHeading}
        iconType={CONTEXT_BRANDING[context].iconType}
        bgColor={CONTEXT_BRANDING[context].bgColor}
      >
        {renderContent()}
      </AuthShell>
    </>
  );
}
