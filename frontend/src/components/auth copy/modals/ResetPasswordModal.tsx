import { useState } from "react";

interface ResetPasswordModalProps {
  onClose?: () => void;
}

export default function ResetPasswordModal({ onClose }: ResetPasswordModalProps) {
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // simple requirements, adjust later if backend wants stricter
  const allValid =
    code.trim().length > 0 &&
    password.trim().length >= 8 &&
    confirm.trim().length >= 8 &&
    password === confirm;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allValid) return;
    // call API later
    console.log("RESET PASSWORD", { code, password });
    if (onClose) onClose();
  };

  return (
    <div className="ik-modal">
      <div className="ik-modal-header">
        <div>
          <h3>Reset your password</h3>
          <p className="ik-modal-sub">
            We&apos;ll send a verification code to your registered email.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="ik-modal-close ik-modal-close--dark"
          aria-label="Close"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <div className="flex items-center justify-between">
          <label className="ik-label" htmlFor="reset-code">
            Verification code
          </label>
          <button
            type="button"
            className="text-[0.65rem] text-slate-400 hover:text-slate-600"
          >
            Resend in 58s
          </button>
        </div>
        <input
          id="reset-code"
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter code from email"
          className="ik-input"
        />

        <div>
          <label className="ik-label" htmlFor="new-password">
            New password
          </label>
          <input
            id="new-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 8 chars, upper, lower, number, special"
            className="ik-input"
          />
        </div>

        <div>
          <label className="ik-label" htmlFor="confirm-password">
            Confirm password
          </label>
          <input
            id="confirm-password"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter new password"
            className="ik-input"
          />
        </div>

        <button
          type="submit"
          className={
            allValid
              ? "ik-primary-btn ik-primary-btn--ik"
              : "ik-primary-btn"
          }
        >
          Reset password
        </button>
      </form>
    </div>
  );
}

