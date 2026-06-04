import ikverseFavicon from '@/assets/ikverse-favicon.png';

interface AuthShellProps {
  pill?: string;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export default function AuthShell({
  pill = "ik verse ƒ?› AUTH",
  title = "Log in to ikVerse",
    subtitle = "Access your projects, designers and saved work.",
    children,
}: AuthShellProps) {
  return (
    <div className="ik-auth-shell">
      <aside
        className="ik-auth-left relative flex flex-col items-center justify-center"
        style={{ backgroundColor: '#1156ff' }}
      >
        <div className="flex flex-col items-center text-center px-8">
          <img
            src={ikverseFavicon}
            alt="ikVerse.ai"
            className="w-28 h-28 rounded-2xl"
          />
           <br />
          <h1 className="text-5xl font-bold text-white leading-snug">
            Your Home Interiors
            <br />
            supercharged by
            <br />
            ikVerse.ai
          </h1>
        </div>
      </aside>
      <main className="ik-auth-right">{children}</main>
    </div>
  );
}
