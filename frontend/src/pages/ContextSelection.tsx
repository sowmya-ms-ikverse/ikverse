import { useNavigate } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Home, Building2, Briefcase, ArrowRight } from 'lucide-react';

interface ContextCard {
  id: 'freelance' | 'staff' | 'company';
  title: string;
  description: string;
  icon: React.ReactNode;
  prefix: string;
}

const contexts: ContextCard[] = [
  {
    id: 'freelance',
    title: 'Freelancer',
    description: 'Homeowners, Designers, and Factory partners working independently',
    icon: <Home className="w-8 h-8" />,
    prefix: '',
  },
  {
    id: 'staff',
    title: 'IKVerse Staff',
    description: 'Internal team members managing operations and support',
    icon: <Building2 className="w-8 h-8" />,
    prefix: '/staff',
  },
  {
    id: 'company',
    title: 'Company',
    description: 'Project managers and site supervisors from partner companies',
    icon: <Briefcase className="w-8 h-8" />,
    prefix: '/company',
  },
];

export default function ContextSelectionPage() {
  const navigate = useNavigate();

  // SEO optimization - public page for context selection
  useSEO({
    title: 'Select Account Type - ikVerse.ai',
    description: 'Choose your account type to access ikVerse.ai - Freelancer, Staff, or Company',
    robots: 'noindex, follow',
  });

  const handleContextSelect = (prefix: string) => {
    navigate(`${prefix}/login`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12 space-y-3">
          <h1 className="text-4xl font-bold text-foreground">Welcome to IKVerse</h1>
          <p className="text-lg text-muted-foreground">
            Select your account type to continue
          </p>
        </div>

        {/* Context Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {contexts.map((context) => (
            <Card
              key={context.id}
              className="hover:shadow-lg hover:border-primary/50 transition-all cursor-pointer group"
              onClick={() => handleContextSelect(context.prefix)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-2">{context.title}</CardTitle>
                    <CardDescription className="text-sm leading-relaxed">
                      {context.description}
                    </CardDescription>
                  </div>
                  <div className="text-muted-foreground group-hover:text-primary transition-colors ml-2 shrink-0">
                    {context.icon}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  className="w-full group/btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleContextSelect(context.prefix);
                  }}
                >
                  <span>Get Started</span>
                  <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Info Text */}
        <div className="text-center text-sm text-muted-foreground">
          <p>
            Already have an account? You'll be able to log in on the next page.
          </p>
        </div>
      </div>
    </div>
  );
}
