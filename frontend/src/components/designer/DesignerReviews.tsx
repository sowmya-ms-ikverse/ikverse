import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { CustomerReview } from '@/types/designer';

interface DesignerReviewsProps {
  reviews: CustomerReview[];
  overallRating: number;
  totalReviews: number;
}

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const isFull = rating >= star;
        const isHalf = !isFull && rating >= star - 0.5;
        
        return (
          <div key={star} className="relative" style={{ width: sizeClasses[size], height: sizeClasses[size] }}>
            <Star
              className={cn(
                sizeClasses[size],
                "fill-transparent text-muted-foreground/30"
              )}
            />
            {(isFull || isHalf) && (
              <div 
                className="absolute inset-0 overflow-hidden"
                style={{ width: isHalf ? '50%' : '100%' }}
              >
                <Star
                  className={cn(
                    sizeClasses[size],
                    "fill-yellow-400 text-yellow-400"
                  )}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function DesignerReviews({ reviews, overallRating, totalReviews }: DesignerReviewsProps) {
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            Customer Reviews
          </CardTitle>
          
          {/* Overall Rating Badge */}
          <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-yellow-400/10 border border-yellow-400/20">
            <div className="text-center">
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-bold text-foreground">{overallRating.toFixed(1)}</span>
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              </div>
              <p className="text-xs text-muted-foreground">{totalReviews} reviews</p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {reviews.length === 0 ? (
          <div className="text-center py-12">
            <Star className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No reviews yet</p>
            <p className="text-sm text-muted-foreground mt-2">
              Reviews from your customers will appear here
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {reviews.slice(0, 6).map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-4 rounded-xl border border-border/50 bg-muted/30 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start gap-3 mb-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={review.customerAvatar} />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {getInitials(review.customerName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm text-foreground truncate">
                    {review.customerName}
                  </h4>
                  <p className="text-xs text-muted-foreground truncate">
                    {review.projectName}
                  </p>
                </div>
              </div>
              
              <div className="mb-2">
                <StarRating rating={review.rating} size="sm" />
              </div>
              
              <div className="relative">
                <Quote className="absolute -top-1 -left-1 w-4 h-4 text-muted-foreground/20" />
                <p className="text-sm text-muted-foreground line-clamp-3 pl-3">
                  {review.review}
                </p>
              </div>
            </motion.div>
            ))}
          </div>
        )}
        
        {reviews.length > 6 && (
          <div className="text-center mt-4">
            <button className="text-sm text-primary hover:underline">
              View all {totalReviews} reviews
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

