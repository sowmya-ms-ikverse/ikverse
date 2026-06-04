import { useState, useRef, useEffect } from "react";

interface OtpInputProps {
  length?: number;
  onComplete?: (code: string) => void;
  isLoading?: boolean;
}

export default function OtpInput({ length = 6, onComplete, isLoading }: OtpInputProps) {
  const [digits, setDigits] = useState<string[]>(new Array(length).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    
    const newDigits = [...digits];
    // Take only the last character if multiple are pasted/typed
    const lastChar = value.slice(-1);
    newDigits[index] = lastChar;
    setDigits(newDigits);

    // If we have a value and there is a next input, focus it
    if (lastChar && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Check if complete
    const fullCode = newDigits.join("");
    if (fullCode.length === length) {
      onComplete?.(fullCode);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // On Backspace, if current is empty, focus previous
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text/plain").slice(0, length);
    if (!/^\d+$/.test(pastedData)) return;

    const newDigits = [...digits];
    pastedData.split("").forEach((char, i) => {
      newDigits[i] = char;
    });
    setDigits(newDigits);
    
    // Focus last filled or next empty
    const lastIndex = Math.min(pastedData.length, length - 1);
    inputRefs.current[lastIndex]?.focus();

    if (pastedData.length === length) {
      onComplete?.(pastedData);
    }
  };

  return (
    <div className="flex gap-2 justify-center" onPaste={handlePaste}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => (inputRefs.current[index] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          disabled={isLoading}
          className="w-12 h-14 text-center text-xl font-semibold border-2 border-slate-200 rounded-xl focus:border-primary focus:ring-0 transition-all outline-none bg-white text-slate-900"
        />
      ))}
    </div>
  );
}
