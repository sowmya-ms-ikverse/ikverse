import { motion } from 'framer-motion';
import { ArrowRight, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Project } from '@/types/dashboard';
import { formatDistanceToNow } from 'date-fns';

interface ActiveProjectsProps {
  projects: Project[];
  onViewAll: () => void;
}

const STATUS_COLORS = {
  active: 'bg-green-500/10 text-green-600 border-green-500/20',
  completed: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  'on-hold': 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
};

export function ActiveProjects({ projects, onViewAll }: ActiveProjectsProps) {
  const activeProjects = projects.filter(p => p.status === 'active');

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg">Active Projects</CardTitle>
        <Button variant="ghost" size="sm" onClick={onViewAll}>
          View All
          <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {activeProjects.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No active projects yet</p>
            {/*
            <Button variant="outline" size="sm" className="mt-3">
              Start a New Project
            </Button>
            */}
          </div>
        ) : (
          activeProjects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 rounded-xl border border-border/50 bg-muted/30 hover:border-primary/30 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-medium text-foreground">{project.name}</h4>
                  <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    Updated {formatDistanceToNow(project.lastUpdated, { addSuffix: true })}
                  </div>
                </div>
                <Badge variant="outline" className={cn("text-xs", STATUS_COLORS[project.status])}>
                  {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                </Badge>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium text-foreground">{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-2" />
              </div>
            </motion.div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
