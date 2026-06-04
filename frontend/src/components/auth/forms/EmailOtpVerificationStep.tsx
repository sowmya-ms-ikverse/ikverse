import { useState, useEffect } from 'react';
import { Mail, ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import OtpInput from './OtpInput';

interface EmailOtpVerificationStepProps {
  email: string;
  onVerified: () => void;
  onBack: () => void;
}

export const EmailOtpVerificationStep = ({
  email,
  onVerified,
  onBack,
}: EmailOtpVerificationStepProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [otpValue, setOtpValue] = useState("");

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleVerify = async () => {
    if (otpValue.length < 6) return;
    
    setIsLoading(true);
    // Dummy logic: accept any 6-digit code
    setTimeout(() => {
      onVerified();
      setIsLoading(false);
    }, 800);
  };

  const handleResend = () => {
    if (countdown > 0 || isResending) return;
    
    setIsResending(true);
    console.log('[DEV OTP] Email OTP resend requested for:', email);
    
    // Simulate resend
    setTimeout(() => {
      setIsResending(false);
      setCountdown(60);
    }, 1000);
  };

  return (
    <div className="space-y-8 w-full max-w-md mx-auto">
      {/* Top Header */}
      <div className="text-center space-y-1">
        <h1 className="text-3xl font-bold text-slate-900">
          Verify Your Email
        </h1>
        <p className="text-slate-400 font-medium">Step 1 of 2</p>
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
            <Mail className="w-10 h-10 text-blue-600" />
          </div>
          
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Verify your Email
          </h2>
          
          <p className="text-center text-slate-500 max-w-[280px] leading-relaxed">
            We've sent a 6-digit verification code to{" "}
            <span className="font-bold text-slate-900">{email}</span>
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <OtpInput 
          length={6}
          onComplete={(code) => setOtpValue(code)}
          isLoading={isLoading}
        />

        <Button
          onClick={handleVerify}
          disabled={otpValue.length < 6 || isLoading}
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
