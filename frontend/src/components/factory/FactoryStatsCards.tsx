import { Card, CardContent } from '@/components/ui/card';
import { FolderOpen, CheckCircle2, Layers } from 'lucide-react';
import { type FactoryStats } from '@/types/factory';

interface FactoryStatsCardsProps {
  stats: FactoryStats;
}

export function FactoryStatsCards({ stats }: FactoryStatsCardsProps) {
  const statItems = [
    {
      label: 'Active Projects',
      value: stats.activeProjects,
      icon: FolderOpen,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Completed Projects',
      value: stats.completedProjects,
      icon: CheckCircle2,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      label: 'Total Projects',
      value: stats.totalProjects,
      icon: Layers,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {statItems.map((item) => (
        <Card key={item.label} className="border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${item.bgColor}`}>
                <item.icon className={`w-6 h-6 ${item.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{item.value}</p>
                <p className="text-sm text-muted-foreground">{item.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
