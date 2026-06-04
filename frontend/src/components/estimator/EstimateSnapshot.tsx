import { motion } from 'framer-motion';
import { IndianRupee, Home, Layers, Package } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EstimateSnapshotProps {
  totalEstimate: number;
  roomsAdded: number;
  modularUnits: number;
  nonModularUnits: number;
}

function AnimatedNumber({ value, prefix = '' }: { value: number; prefix?: string }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="font-bold"
    >
      {prefix}{value.toLocaleString('en-IN')}
    </motion.span>
  );
}

function StatItem({ 
  icon: Icon, 
  label, 
  value, 
  prefix = '',
  highlight = false 
}: { 
  icon: React.ElementType; 
  label: string; 
  value: number;
  prefix?: string;
  highlight?: boolean;
}) {
  return (
    <div className={cn(
      "flex items-center justify-between py-3 px-4 rounded-xl transition-colors",
      highlight ? "bg-primary/5" : "hover:bg-muted/50"
    )}>
      <div className="flex items-center gap-3">
        <div className={cn(
          "w-9 h-9 rounded-lg flex items-center justify-center",
          highlight ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
        )}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <span className={cn(
        "text-lg",
        highlight ? "text-primary" : "text-foreground"
      )}>
        <AnimatedNumber value={value} prefix={prefix} />
      </span>
    </div>
  );
}

export function EstimateSnapshot({ totalEstimate, roomsAdded, modularUnits, nonModularUnits }: EstimateSnapshotProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-card rounded-2xl p-5 sticky top-24"
    >
      <h3 className="text-lg font-semibold text-foreground mb-4">Estimate Snapshot</h3>
      
      <div className="space-y-2">
        <StatItem 
          icon={IndianRupee} 
          label="Total estimate" 
          value={totalEstimate} 
          prefix="₹"
          highlight
        />
        <StatItem icon={Home} label="Rooms added" value={roomsAdded} />
        <StatItem icon={Layers} label="Modular units" value={modularUnits} />
        <StatItem icon={Package} label="Non-modular units" value={nonModularUnits} />
      </div>

      {totalEstimate > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20"
        >
          <p className="text-xs text-primary/80">Live estimate updating...</p>
          <p className="text-2xl font-bold text-primary mt-1">
            ₹{totalEstimate.toLocaleString('en-IN')}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}
