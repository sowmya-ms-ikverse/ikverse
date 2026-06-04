import { useState } from "react";
import { AuthAPI, Token } from "@/lib/api";

interface EmailLoginModalProps {
  onClose?: () => void;
  onSuccess?: (result?: any) => void;
}

export default function EmailLoginModal({ onClose, onSuccess }: EmailLoginModalProps) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => 
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const canSubmit = form.email.trim() && form.password.length >= 6;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || loading) return;
    setLoading(true); 
    setErr("");
    try {
      const res = await AuthAPI.login({ email: form.email, password: form.password });
      if (res?.token) Token.save(res.token);
      onSuccess?.(res);
      onClose?.();
    } catch (e: any) {
      setErr(e?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ik-modal">
      <div className="ik-modal-header">
        <h3>Email login</h3>
        <button className="ik-modal-close ik-modal-close--dark" onClick={onClose} aria-label="Close">×</button>
      </div>
      <p className="ik-modal-sub">Use your email and password.</p>

      <form onSubmit={onSubmit} className="space-y-3 mt-3">
        <div>
          <label className="ik-label" htmlFor="email">Email</label>
          <input id="email" name="email" className="ik-input" value={form.email} onChange={onChange} placeholder="you@example.com" />
        </div>
        <div>
          <label className="ik-label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="ik-input" value={form.password} onChange={onChange} placeholder="••••••••" />
        </div>

        {err ? <p className="text-xs text-red-600">{err}</p> : null}

        <button type="submit" className={canSubmit ? "ik-primary-btn ik-primary-btn--ik w-full" : "ik-primary-btn w-full"} disabled={!canSubmit || loading}>
          {loading ? "Signing in..." : "Log in"}
        </button>
      </form>
    </div>
  );
}

