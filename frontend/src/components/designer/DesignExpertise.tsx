import { useState } from 'react';
import { motion } from 'framer-motion';
import { Palette, Plus, X, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { DESIGN_EXPERTISE_OPTIONS } from '@/types/designer';

interface DesignExpertiseProps {
  selectedStyles: string[];
  onStylesChange: (styles: string[]) => void;
}

export function DesignExpertise({ selectedStyles, onStylesChange }: DesignExpertiseProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tempSelectedStyles, setTempSelectedStyles] = useState<string[]>(selectedStyles);

  const handleToggleStyle = (style: string) => {
    if (tempSelectedStyles.includes(style)) {
      setTempSelectedStyles(tempSelectedStyles.filter(s => s !== style));
    } else {
      setTempSelectedStyles([...tempSelectedStyles, style]);
    }
  };

  const handleSave = () => {
    onStylesChange(tempSelectedStyles);
    setDialogOpen(false);
  };

  const handleRemoveStyle = (style: string) => {
    onStylesChange(selectedStyles.filter(s => s !== style));
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setTempSelectedStyles(selectedStyles);
    }
    setDialogOpen(open);
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-purple-500/10">
              <Palette className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Design Expertise</CardTitle>
              <CardDescription>Your specialized design styles</CardDescription>
            </div>
          </div>
          <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Styles
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Select Your Design Expertise</DialogTitle>
                <DialogDescription>
                  Choose the design styles you specialize in. This helps clients find you.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-wrap gap-2 py-4">
                {DESIGN_EXPERTISE_OPTIONS.map((style) => {
                  const isSelected = tempSelectedStyles.includes(style);
                  return (
                    <motion.button
                      key={style}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleToggleStyle(style)}
                      className={cn(
                        "px-4 py-2 rounded-full border-2 transition-all flex items-center gap-1.5",
                        isSelected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/50 bg-card hover:border-primary/50"
                      )}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      {style}
                    </motion.button>
                  );
                })}
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  Save Changes
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {selectedStyles.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No design expertise added yet. Click "Add Styles" to showcase your specializations.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selectedStyles.map((style) => (
              <Badge 
                key={style} 
                className="capitalize bg-primary/10 text-primary border-primary/20 pr-1.5 gap-1"
              >
                {style}
                <button
                  onClick={() => handleRemoveStyle(style)}
                  className="ml-1 hover:bg-primary/20 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

