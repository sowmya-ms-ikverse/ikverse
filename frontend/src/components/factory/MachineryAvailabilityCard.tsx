import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Cog, Check, X, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { type MachineryItem, ALL_MACHINERY_TYPES } from '@/types/factory';

interface MachineryAvailabilityCardProps {
  machinery: MachineryItem[];
  onUpdate?: (machinery: MachineryItem[]) => void;
}

export function MachineryAvailabilityCard({ machinery, onUpdate }: MachineryAvailabilityCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedMachinery, setEditedMachinery] = useState<MachineryItem[]>(machinery);

  // Sync editedMachinery when machinery prop changes (e.g., after refresh)
  useEffect(() => {
    if (!isEditing) {
      setEditedMachinery(machinery);
    }
  }, [machinery, isEditing]);

  const handleToggle = (type: string) => {
    setEditedMachinery(prev => 
      prev.map(m => 
        m.type === type ? { ...m, available: !m.available, quantity: !m.available ? 1 : undefined } : m
      )
    );
  };

  const handleQuantityChange = (type: string, quantity: number) => {
    setEditedMachinery(prev =>
      prev.map(m =>
        m.type === type ? { ...m, quantity: Math.max(1, quantity) } : m
      )
    );
  };

  const handleSave = () => {
    onUpdate?.(editedMachinery);
    setIsEditing(false);
    // Don't show toast here - parent component will handle it
  };

  const handleCancel = () => {
    setEditedMachinery(machinery);
    setIsEditing(false);
  };

  const handleEditClick = () => {
    // Reset to current machinery state when entering edit mode
    setEditedMachinery(machinery);
    setIsEditing(true);
  };

  // Ensure all machinery types are represented
  const fullMachineryList = ALL_MACHINERY_TYPES.map(type => {
    const existing = (isEditing ? editedMachinery : machinery).find(m => m.type === type);
    return existing || { type, available: false };
  });

  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Cog className="w-5 h-5 text-primary" />
          Machinery Availability
        </CardTitle>
        {!isEditing ? (
          <Button variant="ghost" size="sm" onClick={handleEditClick}>
            <Edit2 className="w-4 h-4 mr-1" />
            Edit
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={handleCancel}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave}>
              Save
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {fullMachineryList.map((item) => (
            <div 
              key={item.type}
              className={`p-3 rounded-xl border ${
                item.available 
                  ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800' 
                  : 'bg-muted/30 border-border/50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">{item.type}</span>
                {isEditing ? (
                  <Switch 
                    checked={item.available} 
                    onCheckedChange={() => handleToggle(item.type)}
                  />
                ) : (
                  item.available ? (
                    <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                      <Check className="w-3 h-3 mr-1" />
                      Available
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-red-100 text-red-700 border-red-300">
                      <X className="w-3 h-3 mr-1" />
                      N/A
                    </Badge>
                  )
                )}
              </div>
              {item.available && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Qty:</span>
                  {isEditing ? (
                    <Input
                      type="number"
                      min={1}
                      value={item.quantity || 1}
                      onChange={(e) => handleQuantityChange(item.type, parseInt(e.target.value) || 1)}
                      className="h-7 w-16 text-xs"
                    />
                  ) : (
                    <span className="text-sm font-medium text-foreground">{item.quantity || 1}</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
