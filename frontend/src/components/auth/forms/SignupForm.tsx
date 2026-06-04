import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Home, Briefcase, Factory, Crown, Megaphone, Headphones, Users, MapPin, DollarSign, Phone } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useContextPath } from '@/hooks/useContextPath';
import { detectContextFromUrl, UserContext } from '@/lib/context';
import { COUNTRY_CODES, ROLE_LABELS, UserRole, ROLES_BY_CONTEXT } from '@/types/auth';
import { SocialProviderButtons } from '../parts/SocialProviderButtons';
import { CitySearchInput } from '../CitySearchInput';
import { useAuth } from '@/hooks/useAuth';
import { AuthAPI, Token } from '@/lib/api';

import { EmailOtpVerificationStep } from './EmailOtpVerificationStep';
import { MobileOtpVerificationStep } from './MobileOtpVerificationStep';

const signUpSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters').max(50),
  lastName: z.string().min(2, 'Last name must be at least 2 characters').max(50),
  mobileCountryCode: z.string().min(1, 'Country code is required'),
  mobileNumber: z.string().regex(/^\d{10}$/, 'Mobile number must be 10 digits'),
  email: z.string().email('Invalid email address').max(255),
  city: z.string().min(1, 'City is required'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
  role: z.enum([
    'homeowner', 'designer', 'factory',  // Freelance
    'admin', 'sales', 'support',         // Staff
    'project_manager', 'site_supervisor', 'accounts', 'org_support' // Company
  ] as const),
  acceptTerms: z.boolean().refine(val => val === true, 'You must accept the terms and conditions'),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type SignUpFormData = z.infer<typeof signUpSchema>;

interface SignUpFormProps {
  onSwitchToLogin?: () => void;
}

const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  // Freelance
  homeowner: <Home size={20} />,
  designer: <Briefcase size={20} />,
  factory: <Factory size={20} />,
  // Staff
  admin: <Crown size={20} />,
  sales: <Megaphone size={20} />,
  support: <Headphones size={20} />,
  // Company
  project_manager: <Users size={20} />,
  site_supervisor: <MapPin size={20} />,
  accounts: <DollarSign size={20} />,
  org_support: <Phone size={20} />,
};

const ROLE_SHORT_LABELS: Record<UserRole, string> = {
  // Freelance
  homeowner: 'Homeowner',
  designer: 'Designer',
  factory: 'Factory',
  // Staff
  admin: 'Admin',
  sales: 'Sales',
  support: 'Support',
  // Company
  project_manager: 'Proj. Manager',
  site_supervisor: 'Site Super',
  accounts: 'Accounts',
  org_support: 'Org Support',
};

type SignupStep = 'form' | 'email_verify' | 'mobile_verify';

export default function SignUpForm({ onSwitchToLogin }: SignUpFormProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { buildPath } = useContextPath();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading, error: auth0Error } = useAuth();
  const [step, setStep] = useState<SignupStep>('form');
  const [formData, setFormData] = useState<SignUpFormData | null>(null);
  const [mobileVerificationId, setMobileVerificationId] = useState<string | null>(null);
  const [otpLength, setOtpLength] = useState<number>(6);
  
  // Detect context from current URL
  const context = detectContextFromUrl(window.location.href) as UserContext;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      mobileCountryCode: '+91',
      role: ROLES_BY_CONTEXT[context]?.[0] || 'homeowner',
      acceptTerms: false
    }
  });

  const selectedRole = watch('role');
  const acceptTerms = watch('acceptTerms');

  // Handle existing authentication
  useEffect(() => {
    if (isAuthenticated) {
      navigate(buildPath('/dashboard'));
    }
  }, [isAuthenticated, navigate, buildPath]);

  // Handle Auth0 Errors
  useEffect(() => {
    if (auth0Error) {
      console.error('Auth0 SDK Error:', auth0Error);
      toast({
        title: 'Authentication Error',
        description: auth0Error.message,
        variant: 'destructive',
      });
    }
  }, [auth0Error, toast]);

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-medium">Verifying your session...</p>
      </div>
    );
  }

  const onFormSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    setEmailError(null);
    setPhoneError(null);
    
    try {
      // Store form data first, then start email verification flow.
      setFormData(data);
      setMobileVerificationId(null);
      setOtpLength(6);
      setStep('email_verify');
      setIsLoading(false);

    } catch (error: any) {
      const message = error.message || 'Unable to continue signup. Please try again.';
      toast({ 
        title: 'Signup Error', 
        description: message, 
        variant: 'destructive' 
      });
      setIsLoading(false);
    }
  };

  const completeSignup = async (verifiedId: string): Promise<boolean> => {
    if (!formData || !verifiedId) return false;
    
    try {
      setIsLoading(true);
      // Create the user via our backend → Auth0 Management API
      await AuthAPI.signup({
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        role: formData.role.toUpperCase(),
        first_name: formData.firstName,
        last_name: formData.lastName,
        mobile: `${formData.mobileCountryCode}${formData.mobileNumber}`,
        city: formData.city,
        otp_verification_id: verifiedId,
      });

      toast({
        title: 'Account Created',
        description: 'Verification complete. Logging you in...',
      });
      setIsLoading(false);
      return true;
    } catch (error: any) {
      const message = error.message || 'Signup failed. Please try again.';
      if (message.toLowerCase().includes('already exists') || message.includes('409')) {
        setEmailError('This email is already registered. Please sign in.');
      }
      toast({ 
        title: 'Signup Error', 
        description: message, 
        variant: 'destructive' 
      });
      setIsLoading(false);
      return false;
    }
  };

  const autoLoginAfterVerification = async () => {
    if (!formData) {
      navigate(buildPath('/login'));
      return;
    }

    try {
      const result = await AuthAPI.loginDirect({
        email: formData.email,
        password: formData.password,
      });

      if (!result?.access_token) {
        throw new Error('No access token returned');
      }

      Token.save(result.access_token);
      localStorage.setItem('ik_user', JSON.stringify({ 
        email: formData.email,
        name: formData.firstName || 'User',
        role: formData.role
      }));
      toast({ title: 'Welcome!', description: 'Signup completed successfully.' });
      navigate(buildPath('/dashboard'));
    } catch (error: any) {
      toast({
        title: 'Signup Completed',
        description: 'Please log in to continue.',
      });
      navigate(buildPath('/login'));
    }
  };

  // Step renders
  if (step === 'mobile_verify' && formData) {
    return (
      <MobileOtpVerificationStep
        mobileNumber={formData.mobileNumber}
        mobileCountryCode={formData.mobileCountryCode}
        initialVerificationId={mobileVerificationId}
        otpLength={otpLength}
        onVerified={async (verificationId) => {
          setMobileVerificationId(verificationId);
          const created = await completeSignup(verificationId);
          if (created) {
            await autoLoginAfterVerification();
          }
        }}
        onBack={() => setStep('email_verify')}
      />
    );
  }

  if (step === 'email_verify' && formData) {
    return (
      <EmailOtpVerificationStep
        email={formData.email}
        onVerified={() => setStep('mobile_verify')}
        onBack={() => setStep('form')}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground">
          {context === 'staff' 
            ? 'Create Your Staff Account' 
            : context === 'company' 
            ? 'Create Your Company Account'
            : 'Create Account'}
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          {context === 'staff' 
            ? 'Join IKVerse as internal staff' 
            : context === 'company' 
            ? 'Set up your company account'
            : 'Join ikVerse.ai and transform your space'}
        </p>
      </div>

      <form 
        onSubmit={handleSubmit(onFormSubmit, (errors) => {
          console.error('Form Validation Errors:', errors);
        })} 
        className="space-y-3"
      >
        {/* Role Selection - Same simple design for all contexts */}
        <div className="space-y-1">
          <Label className="text-xs">I am a</Label>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${ROLES_BY_CONTEXT[context].length}, 1fr)` }}>
            {ROLES_BY_CONTEXT[context].map((role) => (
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
                <span className="text-[10px] font-medium mt-0.5 line-clamp-2 text-center">
                  {ROLE_LABELS[role]}
                </span>
              </button>
            ))}
          </div>
          {errors.role && (
            <p className="text-sm text-destructive">{errors.role.message}</p>
          )}
        </div>

        {/* Name Fields */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="firstName" className="text-xs">First Name</Label>
            <Input
              id="firstName"
              placeholder="John"
              {...register('firstName')}
              className={`h-9 ${errors.firstName ? 'border-destructive' : ''}`}
            />
            {errors.firstName && (
              <p className="text-xs text-destructive">{errors.firstName.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <Label htmlFor="lastName" className="text-xs">Last Name</Label>
            <Input
              id="lastName"
              placeholder="Doe"
              {...register('lastName')}
              className={`h-9 ${errors.lastName ? 'border-destructive' : ''}`}
            />
            {errors.lastName && (
              <p className="text-xs text-destructive">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        {/* Mobile Number and City */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label className="text-xs">Mobile Number</Label>
            <div className="flex gap-1">
              <Select
                defaultValue="+91"
                onValueChange={(value) => setValue('mobileCountryCode', value)}
              >
                <SelectTrigger className="w-[72px] h-9 px-2 shrink-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRY_CODES.map((country) => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.flag} {country.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="9876543210"
                {...register('mobileNumber')}
                className={`flex-1 h-9 min-w-0 ${errors.mobileNumber || phoneError ? 'border-destructive' : ''}`}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">City</Label>
            <CitySearchInput
              value={watch('city') || ''}
              onChange={(value) => setValue('city', value)}
              error={!!errors.city}
              countryCode={watch('mobileCountryCode')}
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1">
          <Label htmlFor="email" className="text-xs">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="john@example.com"
            {...register('email')}
            className={`h-9 ${errors.email || emailError ? 'border-destructive' : ''}`}
          />
          {emailError && <p className="text-xs text-destructive">{emailError}</p>}
        </div>

        {/* Password Fields (For UI completeness, though Auth0 handles actual password) */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="password" className="text-xs">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="********"
                {...register('password')}
                className={`h-9 ${errors.password ? 'border-destructive pr-9' : 'pr-9'}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="confirmPassword" className="text-xs">Confirm Password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="********"
                {...register('confirmPassword')}
                className={`h-9 ${errors.confirmPassword ? 'border-destructive pr-9' : 'pr-9'}`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        </div>

        {/* Terms */}
        <div className="flex items-center gap-2">
          <Checkbox
            id="acceptTerms"
            checked={acceptTerms}
            onCheckedChange={(checked) => setValue('acceptTerms', checked as boolean)}
          />
          <Label htmlFor="acceptTerms" className="text-xs cursor-pointer">
            I accept the <a href="#" className="text-primary hover:underline">Terms & Conditions</a>
          </Label>
        </div>

        <Button 
          type="submit" 
          className="w-full h-10 mt-2" 
          disabled={isLoading}
          onClick={() => {}}
        >
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Continue
        </Button>
      </form>

      <div className="relative my-2">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Or</span>
        </div>
      </div>

      <SocialProviderButtons defaultRole={selectedRole} />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <button
          onClick={onSwitchToLogin}
          className="text-primary hover:underline font-medium"
        >
          Sign in
        </button>
      </p>
    </div>
  );
}
