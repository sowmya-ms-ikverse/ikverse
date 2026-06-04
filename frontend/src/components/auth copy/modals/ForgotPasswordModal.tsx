import { useState } from "react";

interface ForgotPasswordModalProps {
  onClose?: () => void;
  onSuccess?: () => void;
}

export default function ForgotPasswordModal({ onClose, onSuccess }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState("");
  const emailFilled = email.trim().length > 3;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailFilled) return;
    // here you would call backend to send mail
    if (onSuccess) onSuccess();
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
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <label className="ik-label" htmlFor="reset-email">
          Registered email
        </label>
        <input
          id="reset-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="ik-input"
        />

        <button
          type="submit"
          className={emailFilled ? "ik-primary-btn ik-primary-btn--ik" : "ik-primary-btn"}
        >
          Send verification code
        </button>
      </form>
    </div>
  );
}

