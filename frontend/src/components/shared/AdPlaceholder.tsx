import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Megaphone } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { AdsAPI, Token } from '@/lib/api';

interface AdPlaceholderProps {
  className?: string;
}

export function AdPlaceholder({ className }: AdPlaceholderProps) {
  const [hasFetched, setHasFetched] = useState(false);

  useEffect(() => {
    if (hasFetched) return;
    const token = Token.get();
    if (!token) return;

    AdsAPI.getAds(token)
      .catch(() => {})
      .finally(() => setHasFetched(true));
  }, [hasFetched]);

  return (
    <Card className={`border-border/50 bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/10 backdrop-blur-sm overflow-hidden ${className}`}>
      <CardContent className="p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-6 text-center"
        >
          <div className="p-3 rounded-full bg-primary/10 mb-3">
            <Megaphone className="w-5 h-5 text-primary" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">Advertisement Space</p>
          <p className="text-xs text-muted-foreground/70 mt-1">Partner with us to reach designers</p>
          <div className="mt-4 px-4 py-2 rounded-lg border border-dashed border-primary/30 bg-primary/5">
            <span className="text-xs text-primary font-medium">Your Ad Here</span>
          </div>
        </motion.div>
      </CardContent>
    </Card>
  );
}
