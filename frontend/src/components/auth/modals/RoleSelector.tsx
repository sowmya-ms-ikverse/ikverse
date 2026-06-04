import { AUTH_ROLES } from "../constants";
import { Home, Palette, Building2 } from "lucide-react";

const ICONS: Record<string, React.ComponentType<any>> = {
  "Home Owner": Home,
  "Designer": Palette,
  "Cloud Factory": Building2,
};

interface RoleSelectorProps {
  onSelect?: (role: string) => void;
  onClose?: () => void;
}

export default function RoleSelector({ onSelect, onClose }: RoleSelectorProps) {
  return (
    <div className="ik-role-modal ik-role-modal--wide">
      <div className="ik-role-header">
        <div>
          <h3 className="text-sm font-semibold text-white">Choose your role</h3>
          <p className="text-xs text-slate-300 mt-1">
            Tell us how you want to use ikVerse.
          </p>
        </div>
        <button onClick={onClose} className="ik-modal-close">
          ×
        </button>
      </div>

      {/* responsive grid: 1col (mobile), 2col (md), 3col (lg) */}
      <div className="ik-role-grid">
        {AUTH_ROLES.map((role) => {
          const Icon = ICONS[role.label] || Home;
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => onSelect?.(role.label)}
              className="ik-role-option-lg"
            >
              <div className="ik-role-icon-box">
                <Icon size={18} strokeWidth={1.6} />
              </div>
              <div>
                <p className="text-sm font-medium text-white">{role.label}</p>
                <p className="text-xs text-slate-300">{role.description}</p>
              </div>
              <span className="ik-role-arrow">→</span>
            </button>
          );
        })}
      </div>

      <p className="ik-role-foot">
        You can always switch this later from your profile.
      </p>
    </div>
  );
}

