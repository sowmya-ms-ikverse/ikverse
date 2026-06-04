import { useState } from "react";

interface PasswordInputProps {
  name?: string;
  placeholder?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function PasswordInput({
  name = "password",
  placeholder = "Create a strong password",
  onChange,
}: PasswordInputProps) {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label
        className="block text-sm font-medium text-slate-700"
        htmlFor={name}
      >
        Password
      </label>
      <div className="relative mt-2">
        <input
          id={name}
          name={name}
          type={show ? "text" : "password"}
          onChange={onChange}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-cyan-400 focus:ring-2 focus:ring-cyan-100 pr-10"
          placeholder={placeholder}
          required
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute inset-y-0 right-3 text-xs text-slate-500"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

