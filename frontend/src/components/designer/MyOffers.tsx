import { useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, Tag, Sparkles, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

export interface Offer {
  id: string;
  title: string;
  description: string;
  discount?: string;
  validTill: Date;
  type: 'discount' | 'free-consultation' | 'bundle' | 'seasonal';
}

export const MOCK_OFFERS: Offer[] = [
  { id: '1', title: 'Festive Season Sale', description: 'Get 20% off on all kitchen renovations', discount: '20% OFF', validTill: new Date('2024-12-31'), type: 'seasonal' },
  { id: '2', title: 'Free Design Consultation', description: 'Book your free 30-min consultation with our top designers', validTill: new Date('2025-01-15'), type: 'free-consultation' },
  { id: '3', title: 'Bundle & Save', description: 'Save ₹25,000 when you book living room + bedroom together', discount: '₹25K OFF', validTill: new Date('2025-01-10'), type: 'bundle' },
];

interface MyOffersProps {
  offers: Offer[];
  onViewAll?: () => void;
}

const OFFER_ICONS: Record<Offer['type'], React.ElementType> = {
  'discount': Tag,
  'free-consultation': Sparkles,
  'bundle': Gift,
  'seasonal': Sparkles,
};

const OFFER_COLORS: Record<Offer['type'], string> = {
  'discount': 'bg-green-500/10 text-green-600 border-green-500/20',
  'free-consultation': 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  'bundle': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  'seasonal': 'bg-orange-500/10 text-orange-600 border-orange-500/20',
};

export function MyOffers({ offers, onViewAll }: MyOffersProps) {
  const [open, setOpen] = useState(false);

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Gift className="w-5 h-5 text-primary" />
          My Offers
        </CardTitle>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="sm" onClick={() => { setOpen(true); onViewAll?.(); }}>
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px]">
            <DialogHeader>
              <DialogTitle>All Offers</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh] pr-4">
              <div className="space-y-2">
                {offers.map((offer) => {
                  const Icon = OFFER_ICONS[offer.type];
                  return (
                    <div
                      key={offer.id}
                      className="p-3 rounded-lg border border-border/50 bg-card/80 flex items-start gap-3"
                    >
                      <div className={`p-2 rounded-lg ${OFFER_COLORS[offer.type]}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm text-foreground truncate">{offer.title}</p>
                          {offer.discount && (
                            <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 border-green-500/20">
                              {offer.discount}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{offer.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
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
              const Icon = OFFER_ICONS[offer.type];
              return (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-3 rounded-lg border border-border/50 bg-gradient-to-r from-primary/5 to-transparent hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${OFFER_COLORS[offer.type]}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm text-foreground truncate">{offer.title}</p>
                        {offer.discount && (
                          <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 border-green-500/20">
                            {offer.discount}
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
  );
}
