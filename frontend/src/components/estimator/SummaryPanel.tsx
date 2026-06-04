import { motion } from 'framer-motion';
import { Download, FileText, Home, Layers, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Room } from '@/types/estimator';

interface SummaryPanelProps {
  rooms: Room[];
  totalEstimate: number;
  getRoomCost: (room: Room) => number;
}

export function SummaryPanel({ rooms, totalEstimate, getRoomCost }: SummaryPanelProps) {
  const totalModularUnits = rooms.reduce(
    (acc, room) => acc + room.modularUnits.filter(u => u.type).length,
    0
  );
  const totalNonModularUnits = rooms.reduce(
    (acc, room) => acc + room.nonModularUnits.filter(u => u.type).length,
    0
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass-card rounded-2xl overflow-hidden"
    >
      {/* Summary Header */}
      <div className="p-5 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Summary</h2>
        </div>
        <Button className="rounded-xl gap-2 gradient-primary text-primary-foreground shadow-glow hover:shadow-lg transition-shadow">
          <Download className="w-4 h-4" />
          Download PDF estimate
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-4 gap-4 p-5 border-b border-border/50">
        <StatCard
          label="Total project estimate"
          value={`₹${totalEstimate.toLocaleString('en-IN')}`}
          icon={FileText}
          highlight
        />
        <StatCard
          label="Rooms configured"
          value={rooms.length.toString()}
          icon={Home}
        />
        <StatCard
          label="Modular units"
          value={totalModularUnits.toString()}
          icon={Layers}
        />
        <StatCard
          label="Non-modular units"
          value={totalNonModularUnits.toString()}
          icon={Package}
        />
      </div>

      {/* Room Breakdown */}
      <div className="p-5">
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-3 px-4">
          <span>Room</span>
          <span>Est. subtotal</span>
        </div>
        
        <div className="space-y-2">
          {rooms.map((room, index) => {
            const cost = getRoomCost(room);
            const modularCount = room.modularUnits.filter(u => u.type).length;
            const nonModularCount = room.nonModularUnits.filter(u => u.type).length;
            
            return (
              <motion.div
                key={room.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-semibold text-sm">{index + 1}</span>
                  </div>
                  <div>
                    <span className="font-medium text-foreground">
                      {room.type}
                    </span>
                    <p className="text-xs text-muted-foreground">
                      {modularCount} modular · {nonModularCount} non-modular
                    </p>
                  </div>
                </div>
                <span className="font-bold text-foreground">
                  ₹{cost.toLocaleString('en-IN')}
                </span>
              </motion.div>
            );
          })}

          {rooms.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No rooms configured yet. Add a room to get started.</p>
            </div>
          )}
        </div>

        {/* Grand Total */}
        {rooms.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-4 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 flex items-center justify-between"
          >
            <span className="font-medium text-foreground">Grand Total</span>
            <span className="text-2xl font-bold text-primary">
              ₹{totalEstimate.toLocaleString('en-IN')}
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function StatCard({ 
  label, 
  value, 
  icon: Icon,
  highlight = false 
}: { 
  label: string; 
  value: string; 
  icon: React.ElementType;
  highlight?: boolean;
}) {
  return (
    <div className={`p-4 rounded-xl ${highlight ? 'bg-primary/5 border border-primary/20' : 'bg-muted/50'}`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${highlight ? 'text-primary' : 'text-muted-foreground'}`} />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className={`text-xl font-bold ${highlight ? 'text-primary' : 'text-foreground'}`}>
        {value}
      </p>
    </div>
  );
}
