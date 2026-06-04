import { useState, useEffect } from "react";

interface OtpInputProps {
  length?: number;
  onVerify?: (code: string) => void;
  onResend?: () => void;
}

export default function OtpInput({ length = 4, onVerify, onResend }: OtpInputProps) {
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(59);

  const isComplete = code.trim().length === length;

  // Countdown timer
  useEffect(() => {
    if (secondsLeft <= 0) return;

    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(id);
  }, [secondsLeft]);

  const handleResend = () => {
    if (typeof onResend === "function") {
      onResend();
    }
    setCode("");
    setSecondsLeft(59);
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-medium text-slate-800">Enter OTP</p>
        <p className="text-xs text-slate-400">We sent a code to your number.</p>
      </div>

      <input
        value={code}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, "").slice(0, length);
          setCode(next);
        }}
        className="ik-input tracking-[0.4em] text-center"
        placeholder={"•".repeat(length)}
      />

      {/* Verify button full width */}
      <button
        type="button"
        disabled={!isComplete}
        onClick={() => isComplete && onVerify?.(code)}
        className={isComplete ? "ik-primary-btn ik-primary-btn--ik w-full" : "ik-primary-btn w-full"}
      >
        Verify OTP
      </button>

      {/* Timer below the button */}
      <div className="flex justify-center">
        {secondsLeft > 0 ? (
          <span className="text-[12.5px] text-red-500">
            Resend OTP in {secondsLeft}s
          </span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            className="text-[12.5px] text-red-500 font-medium hover:underline"
          >
            Resend OTP
          </button>
        )}
      </div>
    </div>
  );
}

