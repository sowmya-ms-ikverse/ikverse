import ikverseFavicon from '@/assets/ikverse-favicon.png';
import { Home, Building2, Briefcase } from 'lucide-react';

interface AuthShellProps {
  pill?: string;
  title?: string;
  subtitle?: string;
  mainHeading?: string;
  iconType?: 'home' | 'building' | 'briefcase';
  bgColor?: string;
  children: React.ReactNode;
}

const ICON_MAP = {
  home: <Home size={40} className="text-white mb-4" />,
  building: <Building2 size={40} className="text-white mb-4" />,
  briefcase: <Briefcase size={40} className="text-white mb-4" />,
};

export default function AuthShell({
  pill = "ik verse ƒ?› AUTH",
  title = "Log in to ikVerse",
  subtitle = "Access your projects, designers and saved work.",
  mainHeading = "Your Home Interiors\nsupercharged by\nikVerse.ai",
  iconType = 'home',
  bgColor = '#1156ff',
  children,
}: AuthShellProps) {
  return (
    <div className="ik-auth-shell">
      <aside
        className="ik-auth-left relative flex flex-col items-center justify-center"
        style={{ backgroundColor: bgColor }}
      >
        <div className="flex flex-col items-center text-center px-8">
          {ICON_MAP[iconType]}
          <img
            src={ikverseFavicon}
            alt="ikVerse.ai"
            className="w-28 h-28 rounded-2xl"
          />
          <br />
          <h1 className="text-5xl font-bold text-white leading-snug whitespace-pre-line">
            {mainHeading}
          </h1>
        </div>
      </aside>
      <main className="ik-auth-right">{children}</main>
    </div>
  );
}
