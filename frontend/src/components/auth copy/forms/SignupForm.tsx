import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Home, Ruler, Factory } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
import { COUNTRY_CODES, ROLE_LABELS, UserRole } from '@/types/auth';
import { GoogleSignInButton } from '../parts/GoogleSignInButton';
import { CitySearchInput } from '../CitySearchInput';
import { OtpVerificationStep } from '../OtpVerificationStep';
import { AuthAPI, Token } from '@/lib/api';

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
  role: z.enum(['homeowner', 'designer', 'factory'] as const),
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
  homeowner: <Home size={20} />,
  designer: <Ruler size={20} />,
  factory: <Factory size={20} />,
};

const ROLE_SHORT_LABELS: Record<UserRole, string> = {
  homeowner: 'Homeowner',
  designer: 'Designer',
  factory: 'Factory',
};

type SignUpStep = 'form' | 'verify-email' | 'verify-mobile';

const mapRole = (role: UserRole): number => {
  if (role === 'designer') return 2;
  if (role === 'factory') return 3;
  return 1; // homeowner
};

export default function SignUpForm({ onSwitchToLogin }: SignUpFormProps) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<SignUpStep>('form');
  const [formData, setFormData] = useState<SignUpFormData | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [mobileOtpId, setMobileOtpId] = useState<number | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [googleVerified, setGoogleVerified] = useState(false);
  const [googleSessionId, setGoogleSessionId] = useState<string | null>(null);
  const { toast } = useToast();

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
      role: 'homeowner',
      acceptTerms: false
    }
  });

  const selectedRole = watch('role');
  const acceptTerms = watch('acceptTerms');

  // Check if user came from Google auth
  useEffect(() => {
    const googleAuth = searchParams.get('googleAuth');
    const email = searchParams.get('email');
    const sessionId = searchParams.get('sessionId');
    const error = searchParams.get('error');

    if (error) {
      toast({
        title: 'Authentication Error',
        description: decodeURIComponent(error),
        variant: 'destructive'
      });
      // Clean up URL params
      setSearchParams({});
      return;
    }

    if (googleAuth === 'true' && email && sessionId) {
      // Verify the session with backend
      AuthAPI.verifyGoogleSession({ sessionId })
        .then((res) => {
          if (res.verified && res.email) {
            setGoogleVerified(true);
            setGoogleSessionId(sessionId);
            setValue('email', res.email);
            // Clean up URL params
            setSearchParams({});
            toast({
              title: 'Google Authentication Successful',
              description: 'Your email has been verified. Please fill in the remaining details.',
            });
          } else {
            toast({
              title: 'Verification Failed',
              description: 'Could not verify Google authentication. Please try again.',
              variant: 'destructive'
            });
            setSearchParams({});
          }
        })
        .catch((err) => {
          console.error('Google session verification error:', err);
          toast({
            title: 'Verification Failed',
            description: err.message || 'Could not verify Google authentication. Please try again.',
            variant: 'destructive'
          });
          setSearchParams({});
        });
    }
  }, [searchParams, setSearchParams, setValue, toast]);

  const onFormSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    setEmailError(null);
    setPhoneError(null);
    
    try {
      // Check if email already exists
      const normalizedEmail = data.email.toLowerCase().trim();
      let emailAvailable = false;
      
      try {
        const emailCheck = await AuthAPI.checkEmail({ email: normalizedEmail });
        emailAvailable = emailCheck.available === true;
      } catch (emailError: any) {
        // If 409 (conflict), email exists - this is expected
        // The API throws an error for 409, so we catch it here
        const errorMessage = emailError.message || '';
        if (errorMessage.includes('already registered') || errorMessage.includes('409') || errorMessage.includes('Email already')) {
          emailAvailable = false;
        } else {
          // For other errors (network, server), log and continue
          console.error('Email check error:', emailError);
          // Don't block on network errors, but show warning
          toast({
            title: 'Warning',
            description: 'Could not verify email availability. Please try again.',
            variant: 'destructive'
          });
          setIsLoading(false);
          return;
        }
      }

      if (!emailAvailable) {
        const errorMsg = 'This email is already registered';
        setEmailError(errorMsg);
        toast({
          title: 'Email Already Registered',
          description: 'This email is already registered. Please use a different email or try logging in.',
          variant: 'destructive'
        });
        setIsLoading(false);
        return; // Stop here, don't proceed to verification
      }

      // Check if phone already exists
      const fullPhone = `${data.mobileCountryCode}${data.mobileNumber}`;
      let phoneAvailable = false;
      
      try {
        const phoneCheck = await AuthAPI.checkPhone({ phone: fullPhone });
        phoneAvailable = phoneCheck.available === true;
      } catch (phoneError: any) {
        // If 409 (conflict), phone exists - this is expected
        const errorMessage = phoneError.message || '';
        if (errorMessage.includes('already registered') || errorMessage.includes('409') || errorMessage.includes('Phone number already')) {
          phoneAvailable = false;
        } else {
          // For other errors (network, server), log and continue
          console.error('Phone check error:', phoneError);
          // Don't block on network errors, but show warning
          toast({
            title: 'Warning',
            description: 'Could not verify phone availability. Please try again.',
            variant: 'destructive'
          });
          setIsLoading(false);
          return;
        }
      }

      if (!phoneAvailable) {
        const errorMsg = 'This phone number is already registered';
        setPhoneError(errorMsg);
        toast({
          title: 'Phone Number Already Registered',
          description: 'This phone number is already registered. Please use a different number or try logging in.',
          variant: 'destructive'
        });
        setIsLoading(false);
        return; // Stop here, don't proceed to verification
      }

      // Only proceed to verification if both email and phone are available
      // Double-check that we don't have any errors before proceeding
      if (emailError || phoneError) {
        setIsLoading(false);
        return; // Don't proceed if there are any errors
      }

      // All checks passed - proceed to email verification (skip if Google auth)
      setFormData(data);
      if (googleVerified) {
        // Skip email verification for Google auth, go directly to mobile verification
        setEmailVerified(true);
        setCurrentStep('verify-mobile');
      } else {
        setCurrentStep('verify-email');
      }
      setIsLoading(false);
    } catch (error: any) {
      console.error('Unexpected error in form submission:', error);
      toast({
        title: 'Validation Error',
        description: error.message || 'An error occurred while validating your information. Please try again.',
        variant: 'destructive'
      });
      setIsLoading(false);
    }
  };

  const handleEmailVerified = () => {
    setEmailVerified(true);
    setCurrentStep('verify-mobile');
  };

  const handleMobileVerified = async (otpId?: number) => {
    setMobileVerified(true);
    if (otpId) {
      setMobileOtpId(otpId);
    }
    
    if (!formData) return;
    
    setIsLoading(true);
    
    try {
      const fullPhone = `${formData.mobileCountryCode}${formData.mobileNumber}`;
      const role = mapRole(formData.role);
      
      const result = await AuthAPI.signup({
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        password: formData.password,
        phone: fullPhone,
        city: formData.city,
        otpId: mobileOtpId,
        role,
        googleVerified: googleVerified || undefined, // Only send if true
      });

      if (result?.token) {
        Token.save(result.token);
      }
      if (result?.user) {
        localStorage.setItem("ik_user", JSON.stringify(result.user));
        if (formData.role === 'factory') {
          const userId = String(result.user?.id ?? result.user?._id ?? '');
          const key = userId ? `ik_factory_onboarding_pending_${userId}` : 'ik_factory_onboarding_pending';
          localStorage.setItem(key, 'true');
        }
      }
      
      toast({
        title: 'Account Created!',
        description: 'Welcome to ikVerse.ai! You are now logged in.'
      });
      
      navigate("/dashboard");
    } catch (error: any) {
      toast({
        title: 'Sign Up Failed',
        description: error.message || 'An error occurred during signup',
        variant: 'destructive'
      });
      // Go back to form step on error
      setCurrentStep('form');
      setEmailVerified(false);
      setMobileVerified(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackFromEmail = () => {
    setCurrentStep('form');
    setEmailVerified(false);
  };

  const handleBackFromMobile = () => {
    setCurrentStep('verify-email');
    setMobileVerified(false);
  };

  // Render OTP verification steps
  if (currentStep === 'verify-email' && formData) {
    return (
      <div className="space-y-4">
        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold text-foreground">Verify Your Email</h2>
          <p className="text-muted-foreground mt-1 text-sm">Step 1 of 2</p>
        </div>
        <OtpVerificationStep
          key="email-verification"
          type="email"
          email={formData.email}
          onVerified={handleEmailVerified}
          onBack={handleBackFromEmail}
        />
      </div>
    );
  }

  if (currentStep === 'verify-mobile' && formData) {
    return (
      <div className="space-y-4">
        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold text-foreground">Verify Your Mobile</h2>
          <p className="text-muted-foreground mt-1 text-sm">Step 2 of 2</p>
        </div>
        <OtpVerificationStep
          key="mobile-verification"
          type="mobile"
          mobileNumber={formData.mobileNumber}
          mobileCountryCode={formData.mobileCountryCode}
          onVerified={handleMobileVerified}
          onBack={handleBackFromMobile}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground">Create Account</h2>
        <p className="text-muted-foreground mt-1 text-sm">Join ikVerse.ai and transform your space</p>
      </div>

      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-3">
        {/* Role Selection - Inline Icons */}
        <div className="space-y-1">
          <Label className="text-xs">I am a</Label>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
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
                <span className="text-[10px] font-medium mt-0.5">{ROLE_SHORT_LABELS[role]}</span>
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

        {/* Mobile Number and City in one row */}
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
                onChange={(e) => {
                  register('mobileNumber').onChange(e);
                  if (phoneError) setPhoneError(null);
                }}
              />
            </div>
            {phoneError && (
              <p className="text-xs text-destructive">{phoneError}</p>
            )}
            {errors.mobileNumber && !phoneError && (
              <p className="text-xs text-destructive">{errors.mobileNumber.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <Label className="text-xs">City</Label>
            <CitySearchInput
              value={watch('city') || ''}
              onChange={(value) => setValue('city', value)}
              error={!!errors.city}
              countryCode={watch('mobileCountryCode')}
            />
            {errors.city && (
              <p className="text-xs text-destructive">{errors.city.message}</p>
            )}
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
            className={`h-9 ${errors.email || emailError ? 'border-destructive' : ''} ${googleVerified ? 'bg-muted cursor-not-allowed' : ''}`}
            readOnly={googleVerified}
            onChange={(e) => {
              if (!googleVerified) {
                register('email').onChange(e);
                if (emailError) setEmailError(null);
              }
            }}
          />
          {googleVerified && (
            <p className="text-xs text-muted-foreground">Email verified via Google</p>
          )}
          {emailError && (
            <p className="text-xs text-destructive">{emailError}</p>
          )}
          {errors.email && !emailError && (
            <p className="text-xs text-destructive">{errors.email.message}</p>
          )}
        </div>

        {/* Password Fields */}
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="password" className="text-xs">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password')}
                className={`h-9 ${errors.password ? 'border-destructive pr-9' : 'pr-9'}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            )}
          </div>
          <div className="space-y-1">
            <Label htmlFor="confirmPassword" className="text-xs">Confirm Password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('confirmPassword')}
                className={`h-9 ${errors.confirmPassword ? 'border-destructive pr-9' : 'pr-9'}`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        {/* Terms and Conditions */}
        <div className="flex items-center gap-2">
          <Checkbox
            id="acceptTerms"
            checked={acceptTerms}
            onCheckedChange={(checked) => setValue('acceptTerms', checked as boolean)}
          />
          <label
            htmlFor="acceptTerms"
            className="text-xs font-medium leading-none cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            I accept the{' '}
            <a href="#" className="text-primary hover:underline">
              Terms & Conditions
            </a>{' '}
            and{' '}
            <a href="#" className="text-primary hover:underline">
              Privacy Policy
            </a>
          </label>
        </div>
        {errors.acceptTerms && (
          <p className="text-xs text-destructive">{errors.acceptTerms.message}</p>
        )}

        <Button type="submit" className="w-full" disabled={isLoading}>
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

      <GoogleSignInButton />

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
