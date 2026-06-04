import { motion } from 'framer-motion';
import { Palette, Compass, ArrowRight } from 'lucide-react';
import { ConsultationType } from '@/types/bookings';
import { cn } from '@/lib/utils';

interface ConsultationTypeSelectorProps {
  onSelect: (type: ConsultationType) => void;
}

const consultationTypes = [
  {
    type: 'design' as ConsultationType,
    title: 'Design Consultation',
    description: 'Get expert advice on interior design, space planning, and aesthetics',
    icon: Palette,
    gradient: 'from-primary/20 to-primary/5',
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
  },
  {
    type: 'vastu' as ConsultationType,
    title: 'Vastu Consultation',
    description: 'Professional Vastu analysis and remedies for your property',
    icon: Compass,
    gradient: 'from-accent/20 to-accent/5',
    iconBg: 'bg-accent/10',
    iconColor: 'text-accent-foreground',
  },
];

export function ConsultationTypeSelector({ onSelect }: ConsultationTypeSelectorProps) {
  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          What type of consultation do you need?
        </h2>
        <p className="text-muted-foreground">
          Choose your consultation type to see available packages
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {consultationTypes.map((item, index) => (
          <motion.button
            key={item.type}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onSelect(item.type)}
            className={cn(
              "group relative p-6 rounded-2xl border border-border bg-card text-left",
              "hover:border-primary/50 hover:shadow-lg transition-all duration-300",
              "focus:outline-none focus:ring-2 focus:ring-primary/50"
            )}
          >
            <div className={cn(
              "absolute inset-0 rounded-2xl bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity",
              item.gradient
            )} />
            
            <div className="relative z-10">
              <div className={cn(
                "w-14 h-14 rounded-xl flex items-center justify-center mb-4",
                item.iconBg
              )}>
                <item.icon className={cn("w-7 h-7", item.iconColor)} />
              </div>
              
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {item.description}
              </p>
              
              <div className="flex items-center text-sm font-medium text-primary group-hover:gap-2 transition-all">
                <span>Select</span>
                <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
