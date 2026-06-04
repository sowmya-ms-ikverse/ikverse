import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Quote, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { DesignerAPI, Token } from '@/lib/api';

export interface CustomerReview {
  id: string;
  customerName: string;
  customerAvatar?: string;
  rating: number;
  review: string;
  projectName: string;
  date: Date;
}

// Mock reviews data
const MOCK_REVIEWS: CustomerReview[] = [
  {
    id: '1',
    customerName: 'Priya Sharma',
    rating: 5,
    review: 'Absolutely loved the modern minimalist design! The attention to detail was exceptional and the project was delivered on time.',
    projectName: 'Living Room Makeover',
    date: new Date('2024-12-15'),
  },
  {
    id: '2',
    customerName: 'Rahul Verma',
    rating: 4.5,
    review: 'Great work on our kitchen renovation. Very professional and creative with the space constraints we had.',
    projectName: 'Kitchen Renovation',
    date: new Date('2024-12-10'),
  },
  {
    id: '3',
    customerName: 'Anita Gupta',
    rating: 5,
    review: 'The bedroom design exceeded our expectations. Beautiful contemporary style with practical storage solutions.',
    projectName: 'Master Bedroom Design',
    date: new Date('2024-11-28'),
  },
  {
    id: '4',
    customerName: 'Vikram Singh',
    rating: 4.5,
    review: 'Fantastic experience! The designer understood our vision perfectly and brought it to life beautifully.',
    projectName: 'Complete Home Interior',
    date: new Date('2024-11-20'),
  },
  {
    id: '5',
    customerName: 'Meera Patel',
    rating: 4,
    review: 'Very happy with our office space transformation. Clean lines and efficient use of space.',
    projectName: 'Home Office Setup',
    date: new Date('2024-11-15'),
  },
  {
    id: '6',
    customerName: 'Amit Joshi',
    rating: 5,
    review: 'Outstanding work on our kids room. Creative, colorful, and perfectly functional for our needs.',
    projectName: 'Kids Room Design',
    date: new Date('2024-11-08'),
  },
];

interface StarRatingProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
}

function StarRating({ rating, size = 'sm', interactive = false, onRatingChange }: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const sizeClasses = {
    sm: 'w-3.5 h-3.5',
    md: 'w-5 h-5',
    lg: 'w-7 h-7',
  };

  const displayRating = hoverRating !== null ? hoverRating : rating;

  const handleClick = (starValue: number) => {
    if (interactive && onRatingChange) {
      onRatingChange(starValue);
    }
  };

  const handleMouseEnter = (starValue: number) => {
    if (interactive) {
      setHoverRating(starValue);
    }
  };

  const handleMouseLeave = () => {
    if (interactive) {
      setHoverRating(null);
    }
  };

  return (
    <div className="flex items-center gap-0.5">
      {[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((starValue, index) => {
        // Only render at 0.5 increments for half stars
        const isHalf = starValue % 1 !== 0;
        const fullStar = Math.ceil(starValue);
        
        // Skip every other iteration to avoid duplicates
        if (isHalf && index % 2 === 1) return null;
        if (!isHalf && index % 2 === 0) return null;

        const isFilled = starValue <= displayRating;
        const isHalfFilled = !isFilled && starValue - 0.5 <= displayRating && starValue > displayRating;

        return (
          <button
            key={starValue}
            type="button"
            className={cn(
              "relative",
              interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"
            )}
            onClick={() => handleClick(starValue)}
            onMouseEnter={() => handleMouseEnter(starValue)}
            onMouseLeave={handleMouseLeave}
            disabled={!interactive}
          >
            <Star
              className={cn(
                sizeClasses[size],
                isFilled || isHalfFilled
                  ? "fill-warning text-warning" 
                  : "fill-muted text-muted"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

// Simplified interactive star rating with half-star support
function InteractiveStarRating({ rating, onRatingChange }: { rating: number; onRatingChange: (rating: number) => void }) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>, starIndex: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isHalf = x < rect.width / 2;
    const newRating = isHalf ? starIndex + 0.5 : starIndex + 1;
    onRatingChange(newRating);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>, starIndex: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isHalf = x < rect.width / 2;
    setHoverRating(isHalf ? starIndex + 0.5 : starIndex + 1);
  };

  const displayRating = hoverRating !== null ? hoverRating : rating;

  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(null)}>
      {[0, 1, 2, 3, 4].map((starIndex) => {
        const starValue = starIndex + 1;
        const isFull = displayRating >= starValue;
        const isHalf = !isFull && displayRating >= starValue - 0.5;

        return (
          <button
            key={starIndex}
            type="button"
            className="relative cursor-pointer hover:scale-110 transition-transform p-0.5"
            onClick={(e) => handleClick(e, starIndex)}
            onMouseMove={(e) => handleMouseMove(e, starIndex)}
          >
            <div className="relative w-8 h-8">
              {/* Background star - blue outline */}
              <Star className="w-8 h-8 fill-transparent text-primary stroke-[1.5] absolute inset-0" />
              {/* Filled star */}
              {(isFull || isHalf) && (
                <div 
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: isHalf ? '50%' : '100%' }}
                >
                  <Star className="w-8 h-8 fill-warning text-warning" />
                </div>
              )}
            </div>
          </button>
        );
      })}
      <span className="ml-2 text-lg font-semibold text-foreground">{displayRating.toFixed(1)}</span>
    </div>
  );
}

interface DesignerProfileReviewsProps {
  designerId: string;
  overallRating: number;
  totalReviews: number;
}

export function DesignerProfileReviews({ designerId, overallRating, totalReviews }: DesignerProfileReviewsProps) {
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newRating, setNewRating] = useState(0);
  const [newReview, setNewReview] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const fetchReviews = async () => {
      const token = Token.get();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await DesignerAPI.getDesignerReviews(designerId, token);
        if (response?.success && response?.reviews) {
          const formattedReviews: CustomerReview[] = response.reviews.map((r: any) => ({
            id: r.id,
            customerName: r.customerName,
            customerAvatar: r.customerAvatar || undefined,
            rating: r.rating,
            review: r.review,
            projectName: r.projectName,
            date: new Date(r.date),
          }));
          setReviews(formattedReviews);
        }
      } catch (err: any) {
        console.error('Error fetching reviews:', err);
        // Fallback to empty array on error
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [designerId]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleSubmitReview = async () => {
    if (newRating === 0) {
      toast({
        title: "Rating Required",
        description: "Please select a star rating before submitting.",
        variant: "destructive",
      });
      return;
    }

    if (newReview.trim().length < 10) {
      toast({
        title: "Review Too Short",
        description: "Please write at least 10 characters in your review.",
        variant: "destructive",
      });
      return;
    }

    const token = Token.get();
    if (!token) {
      toast({
        title: "Error",
        description: "Please login to submit a review.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await DesignerAPI.submitReview(designerId, {
        rating: newRating,
        review: newReview.trim(),
      }, token);

      if (response?.success) {
        toast({
          title: "Review Submitted",
          description: response.message || "Thank you for your feedback! Your review will be visible after moderation.",
        });

        setDialogOpen(false);
        setNewRating(0);
        setNewReview('');

        // Refresh reviews list immediately
        const reviewsResponse = await DesignerAPI.getDesignerReviews(designerId, token);
        if (reviewsResponse?.success && reviewsResponse?.reviews) {
          const formattedReviews: CustomerReview[] = reviewsResponse.reviews.map((r: any) => ({
            id: r.id,
            customerName: r.customerName,
            customerAvatar: r.customerAvatar || undefined,
            rating: r.rating,
            review: r.review,
            projectName: r.projectName,
            date: new Date(r.date),
          }));
          setReviews(formattedReviews);
        } else {
          // If no reviews returned, refetch after a short delay to ensure DB is updated
          setTimeout(async () => {
            try {
              const retryResponse = await DesignerAPI.getDesignerReviews(designerId, token);
              if (retryResponse?.success && retryResponse?.reviews) {
                const formattedReviews: CustomerReview[] = retryResponse.reviews.map((r: any) => ({
                  id: r.id,
                  customerName: r.customerName,
                  customerAvatar: r.customerAvatar || undefined,
                  rating: r.rating,
                  review: r.review,
                  projectName: r.projectName,
                  date: new Date(r.date),
                }));
                setReviews(formattedReviews);
              }
            } catch (err) {
              console.error('Error retrying reviews fetch:', err);
            }
          }, 500);
        }
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <div className="relative rounded-xl">
        <Card className="relative border-border/50 bg-card/50 backdrop-blur-sm rounded-xl">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <Star className="w-5 h-5 text-warning fill-warning" />
                Customer Reviews
              </CardTitle>
              
              <div className="flex items-center gap-3">
                {/* Overall Rating Badge */}
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-warning/10 border border-warning/20">
                  <div className="text-center">
                    <div className="flex items-center gap-1.5">
                      <span className="text-2xl font-bold text-foreground">{overallRating.toFixed(1)}</span>
                      <Star className="w-5 h-5 text-warning fill-warning" />
                    </div>
                    <p className="text-xs text-muted-foreground">{totalReviews} reviews</p>
                  </div>
                </div>

                {/* Add Review Button */}
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add Review
                </Button>
              </div>
            </div>
          </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No reviews yet. Be the first to review this designer!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {reviews.slice(0, 6).map((review, index) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 rounded-xl border border-border/50 bg-muted/30 transition-colors"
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
                
                <div className="mb-2 flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isFull = review.rating >= star;
                      const isHalf = !isFull && review.rating >= star - 0.5;
                      
                      return (
                        <div key={star} className="relative w-3.5 h-3.5">
                          <Star className="w-3.5 h-3.5 fill-transparent text-primary/40 stroke-[1.5] absolute inset-0" />
                          {(isFull || isHalf) && (
                            <div 
                              className="absolute inset-0 overflow-hidden"
                              style={{ width: isHalf ? '50%' : '100%' }}
                            >
                              <Star className="w-3.5 h-3.5 fill-warning text-warning" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <span className="text-xs text-muted-foreground">{review.rating.toFixed(1)}</span>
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
          
          {!loading && reviews.length > 6 && (
            <div className="text-center mt-4">
              <button className="text-sm text-primary hover:underline">
                View all {totalReviews} reviews
              </button>
            </div>
          )}
        </CardContent>
        </Card>
      </div>

      {/* Add Review Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Write a Review</DialogTitle>
            <DialogDescription>
              Share your experience working with this designer
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Star Rating */}
            <div className="space-y-2">
              <Label>Your Rating</Label>
              <InteractiveStarRating 
                rating={newRating} 
                onRatingChange={setNewRating} 
              />
              <p className="text-xs text-muted-foreground">
                Click on stars to rate (half-star ratings supported)
              </p>
            </div>

            {/* Review Text */}
            <div className="space-y-2">
              <Label htmlFor="review">Your Review</Label>
              <Textarea
                id="review"
                placeholder="Tell us about your experience..."
                value={newReview}
                onChange={(e) => setNewReview(e.target.value)}
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                {newReview.length} characters (minimum 10)
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitReview}>
              Submit Review
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
