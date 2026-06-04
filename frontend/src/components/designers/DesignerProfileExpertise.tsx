import { Palette } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface DesignerProfileExpertiseProps {
  expertise: string[];
}

export function DesignerProfileExpertise({ expertise }: DesignerProfileExpertiseProps) {
  return (
    <div className="relative rounded-xl">
      <Card className="relative border-border/50 bg-card/50 backdrop-blur-sm rounded-xl">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-purple-500/10">
              <Palette className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Design Expertise</CardTitle>
              <CardDescription>Specialized design styles</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {expertise.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              No design expertise listed.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {expertise.map((style) => (
                <Badge 
                  key={style} 
                  className="capitalize bg-primary/10 text-primary border-primary/20"
                >
                  {style}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
