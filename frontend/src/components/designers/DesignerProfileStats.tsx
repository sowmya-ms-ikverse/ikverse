import { motion } from 'framer-motion';
import { CheckCircle, Activity, Clock, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface DesignerProfileStatsProps {
  completedProjects: number;
  activeProjects: number;
  yearsOfExperience: number;
  designScore: number;
}

export function DesignerProfileStats({ 
  completedProjects, 
  activeProjects, 
  yearsOfExperience, 
  designScore 
}: DesignerProfileStatsProps) {
  const stats = [
    { label: 'Completed Projects', value: completedProjects, icon: CheckCircle, color: 'text-green-500' },
    { label: 'Active Projects', value: activeProjects, icon: Activity, color: 'text-blue-500' },
    { label: 'Years of Experience', value: yearsOfExperience, icon: Clock, color: 'text-purple-500' },
    { label: 'Design Score', value: designScore.toFixed(1), icon: Star, color: 'text-warning', fillIcon: true },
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
          <div className="relative rounded-xl">
            <Card className="relative border-border/50 bg-card/50 backdrop-blur-sm transition-colors rounded-xl">
              <CardContent className="p-5 text-center">
                <div className="flex justify-center mb-3">
                  <div className={`p-2.5 rounded-xl bg-muted ${stat.color}`}>
                    <stat.icon className={`w-5 h-5 ${stat.fillIcon ? 'fill-current' : ''}`} />
                  </div>
                </div>
                <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
