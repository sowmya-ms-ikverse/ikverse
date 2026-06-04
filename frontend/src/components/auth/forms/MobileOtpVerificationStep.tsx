import { useState, useEffect } from 'react';
import { Phone, ArrowLeft, Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { AuthAPI } from '@/lib/api';
import OtpInput from './OtpInput';

interface MobileOtpVerificationStepProps {
  mobileNumber: string;
  mobileCountryCode: string;
  initialVerificationId?: string | null;
  otpLength?: number;
  onVerified: (verificationId: string) => void;
  onBack: () => void;
}

export const MobileOtpVerificationStep = ({
  mobileNumber,
  mobileCountryCode,
  initialVerificationId,
  otpLength = 6,
  onVerified,
  onBack,
}: MobileOtpVerificationStepProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpValue, setOtpValue] = useState("");
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const phoneIdentifier = `${mobileCountryCode}${mobileNumber}`;

  useEffect(() => {
    // If OTP was already sent in the previous step, reuse it and avoid cooldown/429.
    if (initialVerificationId) {
      setVerificationId(initialVerificationId);
      setCountdown(60);
      return;
    }
    sendOTP();
  }, [initialVerificationId]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const sendOTP = async () => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await AuthAPI.sendMobileOTP({ mobile: phoneIdentifier });
      setVerificationId(response.verification_id);
      setCountdown(60);
      toast({
        title: 'OTP Sent',
        description: `Code sent to ${phoneIdentifier}`,
      });
    } catch (err: any) {
      const message = err.message || 'Failed to send OTP';
      setError(message);
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    if (otpValue.length < otpLength || !verificationId) return;
    
    try {
      setError(null);
      setIsLoading(true);
      await AuthAPI.verifyMobileOTP({
        verification_id: verificationId,
        otp: otpValue,
        mobile: phoneIdentifier,
      });
      toast({
        title: 'OTP Verified',
        description: 'Mobile number verified successfully',
      });
      onVerified(verificationId);
    } catch (err: any) {
      const message = err.message || 'Invalid OTP';
      setError(message);
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || isResending) return;
    
    try {
      setError(null);
      setIsResending(true);
      const response = await AuthAPI.sendMobileOTP({ mobile: phoneIdentifier });
      setVerificationId(response.verification_id);
      setOtpValue('');
      setCountdown(60);
      toast({
        title: 'OTP Resent',
        description: `New code sent to ${phoneIdentifier}`,
      });
    } catch (err: any) {
      const message = err.message || 'Failed to resend OTP';
      setError(message);
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="space-y-8 w-full max-w-md mx-auto">
      {/* Top Header */}
      <div className="text-center space-y-1">
        <h1 className="text-3xl font-bold text-slate-900">
          Verify Your Mobile
        </h1>
        <p className="text-slate-400 font-medium">Step 2 of 2</p>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={onBack}
          className="absolute left-0 top-0 flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="font-medium">Back</span>
        </button>

        <div className="pt-12 flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mb-6">
            <Phone className="w-10 h-10 text-blue-600" />
          </div>
          
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Verify your Mobile Number
          </h2>
          
          <p className="text-center text-slate-500 max-w-[280px] leading-relaxed">
            We've sent a {otpLength}-digit verification code to{" "}
            <span className="font-bold text-slate-900">{phoneIdentifier}</span>
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle size={20} className="text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="space-y-6">
        <OtpInput 
          length={otpLength}
          onComplete={(code) => setOtpValue(code)}
          isLoading={isLoading}
        />

        <Button
          onClick={handleVerify}
          disabled={otpValue.length < otpLength || isLoading || !verificationId}
          className="w-full h-14 text-lg font-semibold bg-blue-400 hover:bg-blue-500 text-white rounded-xl transition-all shadow-sm"
        >
          {isLoading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            "Verify OTP"
          )}
        </Button>
      </div>

      <div className="text-center space-y-4">
        <p className="text-slate-400 font-medium">Didn't receive the code?</p>
        <button
          type="button"
          onClick={handleResend}
          disabled={countdown > 0 || isResending}
          className="flex items-center gap-2 mx-auto text-blue-600 font-bold hover:text-blue-700 transition-colors disabled:opacity-50"
        >
          {isResending ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <RefreshCw size={20} />
          )}
          <span>{countdown > 0 ? `Resend OTP (${countdown}s)` : "Resend OTP"}</span>
        </button>
      </div>
    </div>
  );
};
