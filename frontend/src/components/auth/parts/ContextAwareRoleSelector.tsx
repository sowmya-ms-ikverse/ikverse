import { UserRole, ROLE_LABELS, ROLE_DESCRIPTIONS, ROLES_BY_CONTEXT } from '@/types/auth';
import { UserContext } from '@/lib/context';
import { Button } from '@/components/ui/button';
import { Home, Briefcase, Factory, Crown, Megaphone, Headphones, Users, MapPin, DollarSign, Phone } from 'lucide-react';

interface ContextAwareRoleSelectorProps {
  context: UserContext;
  selectedRole: UserRole;
  onRoleChange: (role: UserRole) => void;
}

// Icon mapping for each role
const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  // Freelance
  homeowner: <Home size={24} />,
  designer: <Briefcase size={24} />,
  factory: <Factory size={24} />,
  // Staff
  admin: <Crown size={24} />,
  sales: <Megaphone size={24} />,
  support: <Headphones size={24} />,
  // Company
  project_manager: <Users size={24} />,
  site_supervisor: <MapPin size={24} />,
  accounts: <DollarSign size={24} />,
  org_support: <Phone size={24} />,
};

// Get context display info
const CONTEXT_INFO = {
  freelance: {
    title: 'Join as Freelance',
    subtitle: 'Work independently on projects',
  },
  staff: {
    title: 'IKVerse Internal Staff',
    subtitle: 'Access the IKVerse platform administration',
  },
  company: {
    title: 'Company Administrator',
    subtitle: 'Set up and manage your company account',
  },
};

export function ContextAwareRoleSelector({
  context,
  selectedRole,
  onRoleChange,
}: ContextAwareRoleSelectorProps) {
  const contextInfo = CONTEXT_INFO[context];
  const availableRoles = ROLES_BY_CONTEXT[context] || [];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">{contextInfo.title}</h3>
        <p className="text-sm text-muted-foreground">{contextInfo.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {availableRoles.map((role) => {
          const isSelected = selectedRole === role;
          return (
            <Button
              key={role}
              type="button"
              variant={isSelected ? 'default' : 'outline'}
              className={`h-auto flex-col items-center justify-center gap-2 py-4 px-3 ${
                isSelected ? 'ring-2 ring-offset-2 ring-primary' : ''
              }`}
              onClick={() => onRoleChange(role)}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted/50">
                {ROLE_ICONS[role]}
              </div>
              <div className="space-y-1 text-center">
                <div className="text-xs font-semibold line-clamp-2">
                  {ROLE_LABELS[role]}
                </div>
              </div>
            </Button>
          );
        })}
      </div>

      {/* Show description of selected role */}
      {selectedRole && (
        <div className="rounded-lg bg-blue-50 dark:bg-blue-950 p-3">
          <p className="text-sm text-blue-900 dark:text-blue-100">
            {ROLE_DESCRIPTIONS[selectedRole]}
          </p>
        </div>
      )}
    </div>
  );
}
