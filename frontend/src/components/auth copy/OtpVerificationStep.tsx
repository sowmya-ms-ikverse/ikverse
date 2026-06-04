import { useState, useEffect } from 'react';
import { Mail, Phone, ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OtpInput } from './parts/OtpInput';
import { AuthAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface OtpVerificationStepProps {
  type: 'email' | 'mobile';
  email?: string;
  mobileNumber?: string;
  mobileCountryCode?: string;
  onVerified: (otpId?: number) => void;
  onBack: () => void;
}

export const OtpVerificationStep = ({
  type,
  email,
  mobileNumber,
  mobileCountryCode,
  onVerified,
  onBack,
}: OtpVerificationStepProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpId, setOtpId] = useState<number | null>(null);
  const { toast } = useToast();

  const identifier = type === 'email' ? email : `${mobileCountryCode}${mobileNumber}`;

  useEffect(() => {
    // Send OTP on mount
    sendOtp();
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const sendOtp = async () => {
    setIsSending(true);
    try {
      if (type === 'email' && email) {
        const result = await AuthAPI.sendEmailOTP({ email });
        if (result?.success || result?.otpId) {
          toast({
            title: 'OTP Sent',
            description: `A verification code has been sent to ${email}`,
          });
          setCountdown(60);
        } else {
          throw new Error(result?.error || 'Failed to send OTP');
        }
      } else if (type === 'mobile' && mobileNumber && mobileCountryCode) {
        const fullPhone = `${mobileCountryCode}${mobileNumber}`;
        const result = await AuthAPI.sendOTP({ 
          phone: fullPhone, 
          purpose: 'signup' 
        });
        if (result?.success || result?.otpId) {
          setOtpId(result.otpId || null);
          toast({
            title: 'OTP Sent',
            description: `A verification code has been sent to ${mobileCountryCode} ${mobileNumber}`,
          });
          setCountdown(60);
        } else {
          throw new Error(result?.error || 'Failed to send OTP');
        }
      }
    } catch (error: any) {
      console.error('Error sending OTP:', error);
      toast({
        title: 'Failed to send OTP',
        description: error.message || 'Please try again later',
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  const verifyOtp = async (otp: string) => {
    setIsLoading(true);
    try {
      if (type === 'email' && email) {
        const result = await AuthAPI.verifyEmailOTP({ email, otp });
        if (result?.verified) {
          toast({
            title: 'Verified!',
            description: 'Email verified successfully',
          });
          onVerified();
        } else {
          throw new Error(result?.error || 'Invalid OTP');
        }
      } else if (type === 'mobile' && mobileNumber && mobileCountryCode) {
        if (!otpId) {
          throw new Error('OTP session expired. Please request a new OTP.');
        }
        const verifyResult = await AuthAPI.verifyOTP({ 
          otpId: otpId, 
          code: otp 
        });
        if (verifyResult?.verified) {
          toast({
            title: 'Verified!',
            description: 'Mobile number verified successfully',
          });
          onVerified(otpId);
        } else {
          throw new Error(verifyResult?.error || 'Invalid OTP');
        }
      }
    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      toast({
        title: 'Verification Failed',
        description: error.message || 'Invalid OTP. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="text-center space-y-2">
        <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          {type === 'email' ? (
            <Mail className="w-8 h-8 text-primary" />
          ) : (
            <Phone className="w-8 h-8 text-primary" />
          )}
        </div>
        <h2 className="text-xl font-bold text-foreground">
          Verify your {type === 'email' ? 'Email' : 'Mobile Number'}
        </h2>
        <p className="text-sm text-muted-foreground">
          We've sent a 4-digit verification code to{' '}
          <span className="font-medium text-foreground">{identifier}</span>
        </p>
      </div>

      <OtpInput onComplete={verifyOtp} isLoading={isLoading} length={4} />

      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-2">Didn't receive the code?</p>
        <Button
          variant="ghost"
          size="sm"
          onClick={sendOtp}
          disabled={countdown > 0 || isSending}
          className="text-primary"
        >
          {isSending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : countdown > 0 ? (
            `Resend in ${countdown}s`
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Resend OTP
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

