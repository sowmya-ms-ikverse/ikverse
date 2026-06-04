import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, TrendingUp } from 'lucide-react';
import { FactoryRatingData } from '@/types/factory';

interface FactoryRatingCardProps {
  rating: FactoryRatingData;
}

const ratingLabels: Record<string, string> = {
  manufacturing_quality: 'Manufacturing Quality',
  dimensional_accuracy: 'Dimensional Accuracy',
  installation_quality: 'Installation Quality',
  team_effectiveness: 'Team Effectiveness',
  snags_avoided: 'Snags Avoided',
  time_adherence: 'Time Adherence',
  issue_resolution: 'Issue Resolution',
};

export function FactoryRatingCard({ rating }: FactoryRatingCardProps) {
  const renderStars = (score: number) => {
    const stars = [];
    const fullStars = Math.floor(score);
    const hasHalfStar = score % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className="relative">
            <Star className="h-3.5 w-3.5 text-muted-foreground/30" />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            </div>
          </div>
        );
      } else {
        stars.push(
          <Star key={i} className="h-3.5 w-3.5 text-muted-foreground/30" />
        );
      }
    }
    return stars;
  };

  return (
    <Card className="border-border/50 h-full flex flex-col">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <div className="p-2 rounded-lg bg-amber-500/10">
            <TrendingUp className="h-5 w-5 text-amber-500" />
          </div>
          Performance Rating
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Score */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20">
          <div>
            <p className="text-sm text-muted-foreground">Overall Score</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-3xl font-bold text-foreground">
                {rating.overallScore.toFixed(1)}
              </span>
              <span className="text-muted-foreground">/5</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Based on {rating.totalReviews} project review{rating.totalReviews !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex gap-1">
            {renderStars(rating.overallScore)}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground">Category Breakdown</h4>
          <div className="grid gap-2">
            {Object.entries(rating.categoryBreakdown).map(([key, value]) => (
              <div
                key={key}
                className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30"
              >
                <span className="text-sm text-foreground">
                  {ratingLabels[key] || key}
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex gap-0.5">
                    {renderStars(value)}
                  </div>
                  <span className="text-sm font-medium text-muted-foreground w-8 text-right">
                    {value.toFixed(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
