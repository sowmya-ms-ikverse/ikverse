import { useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, Tag, Sparkles, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export interface Offer {
  id: string;
  title: string;
  description: string;
  badgeText?: string | null;
  discountType: 'PERCENT' | 'FIXED' | 'NONE';
  discountValue?: number | null;
  startAt?: Date | null;
  endAt?: Date | null;
  isActive?: boolean;
  sortOrder?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface MyOffersProps {
  offers: Offer[];
  onViewAll?: () => void;
}

const OFFER_ICONS: Record<string, React.ElementType> = {
  'discount': Tag,
  'free-consultation': Sparkles,
  'bundle': Gift,
  'seasonal': Sparkles,
  'PERCENT': Tag,
  'FIXED': Gift,
  'NONE': Sparkles,
};

const OFFER_COLORS: Record<string, string> = {
  'discount': 'bg-green-500/10 text-green-600 border-green-500/20',
  'free-consultation': 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  'bundle': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  'seasonal': 'bg-orange-500/10 text-orange-600 border-orange-500/20',
};

export function MyOffers({ offers, onViewAll }: MyOffersProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleViewAll = () => {
    if (onViewAll) onViewAll();
    setDialogOpen(true);
  };

  const resolveIcon = (offer: Offer) => {
    const key = (offer as any).type || offer.discountType || 'NONE';
    return OFFER_ICONS[key] || Gift;
  };

  const resolveColor = (offer: Offer) => {
    const key = (offer as any).type || offer.discountType || 'NONE';
    return OFFER_COLORS[key] || OFFER_COLORS['discount'];
  };

  const resolveBadge = (offer: Offer) => {
    if (offer.badgeText) return offer.badgeText;
    if (offer.discountType === 'PERCENT' && offer.discountValue) return `${offer.discountValue}% OFF`;
    if (offer.discountType === 'FIXED' && offer.discountValue) return `${offer.discountValue}`;
    return null;
  };

  return (
    <>
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Gift className="w-5 h-5 text-primary" />
            My Offers
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={handleViewAll}>
            View All
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          {offers.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-8 text-center"
            >
              <div className="p-4 rounded-full bg-muted mb-3">
                <Gift className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No offers available</p>
            </motion.div>
          ) : (
            <div className="space-y-2">
              {offers.slice(0, 2).map((offer, index) => {
                const Icon = resolveIcon(offer);
                const color = resolveColor(offer);
                const badge = resolveBadge(offer);
                return (
                  <motion.div
                    key={offer.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-3 rounded-lg border border-border/50 bg-gradient-to-r from-primary/5 to-transparent hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm text-foreground truncate">{offer.title}</p>
                          {badge && (
                            <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 border-green-500/20">
                              {badge}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{offer.description}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" />
              All Offers
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {offers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No offers available.</p>
            ) : (
              offers.map((offer) => {
                const Icon = resolveIcon(offer);
                const color = resolveColor(offer);
                const badge = resolveBadge(offer);
                return (
                  <div
                    key={offer.id}
                    className="p-3 rounded-lg border border-border/50 bg-card/70 flex items-start gap-3"
                  >
                    <div className={`p-2 rounded-lg ${color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm text-foreground truncate">{offer.title}</p>
                        {badge && (
                          <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 border-green-500/20">
                            {badge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{offer.description}</p>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        {offer.endAt
                          ? `Valid till ${new Date(offer.endAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`
                          : 'Ongoing offer'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
