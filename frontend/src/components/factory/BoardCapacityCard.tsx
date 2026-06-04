import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Gauge, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { type BoardCapacity } from '@/types/factory';

interface BoardCapacityCardProps {
  capacity: BoardCapacity;
  onEdit?: () => void;
}

export function BoardCapacityCard({ capacity, onEdit }: BoardCapacityCardProps) {
  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Gauge className="w-5 h-5 text-primary" />
          Board Capacity
        </CardTitle>
        {onEdit && (
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <Edit2 className="w-4 h-4 mr-1" />
            Edit
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-muted/30 rounded-xl text-center">
            <p className="text-3xl font-bold text-primary">{capacity.daily}</p>
            <p className="text-sm text-muted-foreground">Boards / Day</p>
          </div>
          <div className="p-4 bg-muted/30 rounded-xl text-center">
            <p className="text-3xl font-bold text-primary">{capacity.monthly}</p>
            <p className="text-sm text-muted-foreground">Boards / Month</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
