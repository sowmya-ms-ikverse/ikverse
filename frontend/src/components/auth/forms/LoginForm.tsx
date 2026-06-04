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
import { useContextPath } from '@/hooks/useContextPath';
import { detectContextFromUrl, UserContext } from '@/lib/context';
import { SocialProviderButtons } from '../parts/SocialProviderButtons';
import { useAuth } from '@/hooks/useAuth';
import { COUNTRY_CODES } from '@/types/auth';
import { AuthAPI, Token } from '@/lib/api';

const emailLoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const phoneLoginSchema = z.object({
  countryCode: z.string().min(1, 'Country code is required'),
  phoneNumber: z.string().min(1, 'Phone number is required').regex(/^\d{10}$/, 'Mobile number must be 10 digits'),
});

type EmailLoginData = z.infer<typeof emailLoginSchema>;
type PhoneLoginData = z.infer<typeof phoneLoginSchema>;

interface LoginFormProps {
  onSwitchToSignUp?: () => void;
  onForgotPassword: () => void;
}

export default function LoginForm({ onSwitchToSignUp, onForgotPassword }: LoginFormProps) {
  const navigate = useNavigate();
  const { buildPath } = useContextPath();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');
  const { toast } = useToast();

  // Detect context from current URL
  const context = detectContextFromUrl(window.location.href) as UserContext;

  // Get context-specific welcome messages
  const getWelcomeMessage = () => {
    switch (context) {
      case 'staff':
        return {
          heading: 'Welcome Back to Your Staff Account',
          subtitle: 'Sign in to your IKVerse operations dashboard'
        };
      case 'company':
        return {
          heading: 'Welcome Back to Your Company Portal',
          subtitle: 'Sign in to your partner account'
        };
      default:
        return {
          heading: 'Welcome Back',
          subtitle: 'Sign in to your ikVerse.ai account'
        };
    }
  };

  const welcomeMessage = getWelcomeMessage();

  const emailForm = useForm<EmailLoginData>({
    resolver: zodResolver(emailLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange"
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
    
    try {
      console.log('[LoginForm] Starting email login for context:', context);
      
      // Store context before login (important for company/staff context preservation)
      localStorage.setItem('auth_context', context);
      console.log('[LoginForm] Stored auth_context:', context);
      
      // 1. Direct login via our backend
      console.log('[LoginForm] Calling loginDirect API...');
      const result = await AuthAPI.loginDirect({
        email: data.email,
        password: data.password,
      });

      console.log('[LoginForm] API response:', result);

      if (result.access_token) {
        // 2. Save tokens and user info
        console.log('[LoginForm] Saving token to localStorage...');
        Token.save(result.access_token);
        console.log('[LoginForm] Token saved. Verifying storage:', localStorage.getItem('ik_token') ? 'OK' : 'FAILED');
        
        // 3. Fetch user data to get role
        try {
          const userRes = await AuthAPI.me(result.access_token);
          console.log('[LoginForm] User data from /me:', userRes);
          const userData = userRes?.user || userRes;
          const roleValue = userData?.role ? (typeof userData.role === 'string' ? userData.role.toLowerCase() : userData.role) : 'homeowner';
          localStorage.setItem("ik_user", JSON.stringify({ 
            email: data.email,
            name: userData?.first_name || 'User',
            role: roleValue
          }));
          console.log('[LoginForm] User data stored with role:', roleValue);
        } catch (err) {
          // Fallback: save without role
          console.warn('[LoginForm] Failed to fetch user, saving without role:', err);
          localStorage.setItem("ik_user", JSON.stringify({ email: data.email }));
        }
        
        toast({
          title: 'Success',
          description: 'Login successful! Redirecting...',
        });

        // 4. Navigate to dashboard
        const targetPath = buildPath('/dashboard');
        console.log('[LoginForm] Navigating to:', targetPath);
        console.log('[LoginForm] Current location:', window.location.pathname);
        console.log('[LoginForm] Auth context in storage:', localStorage.getItem('auth_context'));
        console.log('[LoginForm] Token in storage:', localStorage.getItem('ik_token') ? 'YES' : 'NO');
        
        navigate(targetPath);
      } else {
        throw new Error('No access token received');
      }
    } catch (error: any) {
      console.error('[LoginForm] Error:', error);
      toast({
        title: 'Login Error',
        description: error.message || 'Invalid email or password',
        variant: 'destructive'
      });
      setIsLoading(false);
    }
  };

  const onPhoneSubmit = async (data: PhoneLoginData) => {
    // Phone login still uses standard Auth0 for now or needs a custom SMS flow
    toast({
      title: 'Note',
      description: 'Phone login is currently being updated. Please use Email login.',
    });
  };

  return (
    <div className="space-y-6 w-full max-w-lg">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground">{welcomeMessage.heading}</h2>
        <p className="text-muted-foreground mt-2">{welcomeMessage.subtitle}</p>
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
                {...emailForm.register("email")}
                className={emailForm.formState.errors.email ? "border-red-500 border-2" : ""}
              />
              {emailForm.formState.errors.email && (
                <p className="text-xs text-red-500">{emailForm.formState.errors.email.message}</p>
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
                  placeholder="********"
                  {...emailForm.register('password')}
                  className={emailForm.formState.errors.password ? "border-red-500 border-2 pr-10" : "pr-10"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full h-11" disabled={isLoading}>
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
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-[72px] h-9 px-2 shrink-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {COUNTRY_CODES.map((country) => (
                          <SelectItem key={country.code} value={country.code}>{country.flag} {country.code}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="9876543210"
                  {...phoneForm.register('phoneNumber')}
                  className={`flex-1 h-9 min-w-0 ${phoneForm.formState.errors.phoneNumber ? 'border-destructive' : ''}`}
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-11" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continue with Phone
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

      <SocialProviderButtons />

      {onSwitchToSignUp && (
        <p className="text-center text-sm text-muted-foreground">
          Don't have an account?{' '}
          <button
            onClick={onSwitchToSignUp}
            className="text-primary hover:underline font-medium"
          >
            Sign up
          </button>
        </p>
      )}
    </div>
  );
}
