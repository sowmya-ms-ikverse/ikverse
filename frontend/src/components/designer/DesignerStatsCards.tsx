import { motion } from 'framer-motion';
import { CheckCircle, Activity, Sparkles, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface DesignerStatsCardsProps {
  completedProjects: number;
  activeProjects: number;
  aiCredits: number;
  leadCredits: number;
}

export function DesignerStatsCards({ completedProjects, activeProjects, aiCredits, leadCredits }: DesignerStatsCardsProps) {
  const stats = [
    { label: 'Completed Projects', value: completedProjects, icon: CheckCircle, color: 'text-green-500' },
    { label: 'Active Projects', value: activeProjects, icon: Activity, color: 'text-blue-500' },
    { label: 'AI Credits', value: aiCredits, icon: Sparkles, color: 'text-purple-500' },
    { label: 'Lead Credits', value: leadCredits, icon: Users, color: 'text-yellow-500' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/30 transition-colors">
            <CardContent className="p-5 text-center">
              <div className="flex justify-center mb-3">
                <div className={`p-2.5 rounded-xl bg-muted ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-bold text-foreground">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

