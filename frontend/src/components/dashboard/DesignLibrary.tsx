import { useState } from 'react';
import { motion } from 'framer-motion';
import { Image, Grid, Heart, ArrowRight, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { DesignLibraryItem } from '@/types/dashboard';
import { DesignLibraryDialog } from './DesignLibraryDialog';

interface DesignLibraryProps {
  items: DesignLibraryItem[];
  onViewAll?: () => void;
  onRefresh?: () => void;
}

const TABS = [
  { value: 'render', label: 'My Renders', icon: Image },
  { value: 'moodboard', label: 'Moodboards', icon: Grid },
  { value: 'favorite', label: 'Favorites', icon: Heart },
];

export function DesignLibrary({ items, onViewAll, onRefresh }: DesignLibraryProps) {
  const [activeTab, setActiveTab] = useState<string>('render');
  const [dialogOpen, setDialogOpen] = useState(false);

  const filteredItems = items.filter(item => item.type === activeTab);
  const currentTab = TABS.find(t => t.value === activeTab);

  const handleViewAll = () => {
    setDialogOpen(true);
  };

  return (
    <>
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-lg">Design Library</CardTitle>
          <Button variant="ghost" size="sm" onClick={handleViewAll}>
            View All
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full grid grid-cols-3 h-10 mb-4">
              {TABS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value} className="text-xs gap-1">
                  <tab.icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            {TABS.map((tab) => (
              <TabsContent key={tab.value} value={tab.value} className="mt-0">
                {filteredItems.length === 0 ? (
                  <EmptyState icon={tab.icon} label={tab.label} onAdd={() => setDialogOpen(true)} />
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {filteredItems.slice(0, 6).map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className={cn(
                          "aspect-square rounded-xl bg-muted border border-border/50 overflow-hidden",
                          "hover:border-primary/50 transition-colors cursor-pointer",
                          "flex items-center justify-center"
                        )}
                      >
                        {item.thumbnail ? (
                          <img 
                            src={item.thumbnail} 
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <tab.icon className="w-8 h-8 text-muted-foreground/50" />
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <DesignLibraryDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen}
        onItemsChange={() => {
          // Trigger refresh in parent component
          if (onRefresh) {
            onRefresh();
          }
        }}
      />
    </>
  );
}

function EmptyState({ icon: Icon, label, onAdd }: { icon: React.ElementType; label: string; onAdd: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center py-12 text-center"
    >
      <div className="p-4 rounded-full bg-muted mb-3">
        <Icon className="w-6 h-6 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground mb-3">
        No {label.toLowerCase()} yet
      </p>
      <Button variant="outline" size="sm" onClick={onAdd}>
        <Plus className="w-4 h-4 mr-1" />
        Add {label.endsWith('s') ? label.slice(0, -1) : label}
      </Button>
    </motion.div>
  );
}
