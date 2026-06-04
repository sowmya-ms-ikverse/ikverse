import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Mail, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { GoogleSignInButton } from '../parts/GoogleSignInButton';
import { OtpInput } from '../parts/OtpInput';
import { useAuth } from '@/hooks/useAuth';
import { COUNTRY_CODES } from '@/types/auth';

const emailLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const phoneLoginSchema = z.object({
  countryCode: z.string().min(1, 'Country code is required'),
  phoneNumber: z.string().min(1, 'Phone number is required').regex(/^\d{10}$/, 'Mobile number must be 10 digits'),
});

type EmailLoginData = z.infer<typeof emailLoginSchema>;
type PhoneLoginData = z.infer<typeof phoneLoginSchema>;

interface LoginFormProps {
  onSwitchToSignUp: () => void;
  onForgotPassword: () => void;
}

export default function LoginForm({ onSwitchToSignUp, onForgotPassword }: LoginFormProps) {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');
  const [otpSent, setOtpSent] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpId, setOtpId] = useState<number | null>(null);
  const { signIn, signInWithOtp, verifyOtp } = useAuth();
  const { toast } = useToast();

  const emailForm = useForm<EmailLoginData>({
    resolver: zodResolver(emailLoginSchema),
  });

  const phoneForm = useForm<PhoneLoginData>({
    resolver: zodResolver(phoneLoginSchema),
    defaultValues: {
      countryCode: '+91',
      phoneNumber: ''
    }
  });

  const onEmailSubmit = async (data: EmailLoginData) => {
    setIsLoading(true);
    
    const result = await signIn(data.email, data.password);
    
    if (result.error) {
      toast({
        title: 'Login Failed',
        description: result.error,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Welcome Back!',
        description: 'You have successfully logged in.'
      });
      navigate("/dashboard");
    }

    setIsLoading(false);
  };

  const onPhoneSubmit = async (data: PhoneLoginData) => {
    // Ensure both fields are present
    if (!data.countryCode || !data.phoneNumber) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in both country code and phone number',
        variant: 'destructive'
      });
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    
    const fullPhone = `${data.countryCode}${data.phoneNumber}`;
    const result = await signInWithOtp(fullPhone, true);
    
    if (result.error) {
      toast({
        title: 'Failed to send OTP',
        description: result.error,
        variant: 'destructive'
      });
    } else {
      setPhoneNumber(fullPhone);
      setOtpId(result.otpId || null);
      setOtpSent(true);
      toast({
        title: 'OTP Sent',
        description: 'Please check your phone for the verification code.'
      });
    }

    setIsLoading(false);
  };

  const onOtpVerify = async (otp: string) => {
    if (!otpId) {
      toast({
        title: 'Error',
        description: 'OTP session expired. Please request a new OTP.',
        variant: 'destructive'
      });
      setOtpSent(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    
    const result = await verifyOtp(otpId, otp, true);
    
    if (result.error) {
      toast({
        title: 'Verification Failed',
        description: result.error,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Welcome Back!',
        description: 'You have successfully logged in.'
      });
      navigate("/dashboard");
    }

    setIsLoading(false);
  };

  if (otpSent) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground">Enter OTP</h2>
          <p className="text-muted-foreground mt-2">
            We've sent a verification code to {phoneNumber}
          </p>
        </div>

        <OtpInput onComplete={onOtpVerify} isLoading={isLoading} length={4} />

        <Button
          variant="ghost"
          className="w-full"
          onClick={() => setOtpSent(false)}
        >
          Back to Login
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-lg">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground">Welcome Back</h2>
        <p className="text-muted-foreground mt-2">Sign in to your ikVerse.ai account</p>
      </div>

      <Tabs value={loginMethod} onValueChange={(v) => setLoginMethod(v as 'email' | 'phone')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="email" className="flex items-center gap-2">
            <Mail size={16} />
            Email
          </TabsTrigger>
          <TabsTrigger value="phone" className="flex items-center gap-2">
            <Phone size={16} />
            Phone
          </TabsTrigger>
        </TabsList>

        <TabsContent value="email" className="space-y-4 mt-4">
          <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="john@example.com"
                {...emailForm.register('email')}
                className={emailForm.formState.errors.email ? 'border-destructive' : ''}
              />
              {emailForm.formState.errors.email && (
                <p className="text-sm text-destructive">{emailForm.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="text-sm text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  {...emailForm.register('password')}
                  className={emailForm.formState.errors.password ? 'border-destructive pr-10' : 'pr-10'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {emailForm.formState.errors.password && (
                <p className="text-sm text-destructive">{emailForm.formState.errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign In
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="phone" className="space-y-4 mt-4">
          <form onSubmit={phoneForm.handleSubmit(onPhoneSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="flex gap-1">
                <Controller
                  name="countryCode"
                  control={phoneForm.control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        phoneForm.trigger('countryCode');
                      }}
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
                  )}
                />
              <Input
                id="phone"
                type="tel"
                placeholder="9876543210"
                {...phoneForm.register('phoneNumber', {
                  onChange: () => phoneForm.trigger('phoneNumber')
                })}
                className={`flex-1 h-9 min-w-0 ${phoneForm.formState.errors.phoneNumber ? 'border-destructive' : ''}`}
              />
              </div>
              {phoneForm.formState.errors.phoneNumber && (
                <p className="text-sm text-destructive">{phoneForm.formState.errors.phoneNumber.message}</p>
              )}
              {phoneForm.formState.errors.countryCode && (
                <p className="text-sm text-destructive">{phoneForm.formState.errors.countryCode.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send OTP
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
        </div>
      </div>

      <GoogleSignInButton />

      <p className="text-center text-sm text-muted-foreground">
        Don't have an account?{' '}
        <button
          onClick={onSwitchToSignUp}
          className="text-primary hover:underline font-medium"
        >
          Sign up
        </button>
      </p>
    </div>
  );
}
