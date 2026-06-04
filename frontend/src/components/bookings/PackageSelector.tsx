import { motion } from 'framer-motion';
import { Clock, Check, ArrowLeft } from 'lucide-react';
import { ConsultationType } from '@/types/bookings';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface ConsultationPackage {
  id: number;
  type: string;
  duration: number;
  price: number;
  label: string;
  description: string;
}

interface PackageSelectorProps {
  consultationType: ConsultationType;
  packages: ConsultationPackage[];
  selectedPackage: ConsultationPackage | null;
  onSelect: (pkg: ConsultationPackage) => void;
  onBack: () => void;
}

export function PackageSelector({ consultationType, packages, selectedPackage, onSelect, onBack }: PackageSelectorProps) {
  const title = consultationType === 'design' ? 'Design Consultation' : 'Vastu Consultation';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Select Your {title} Package
        </h2>
        <p className="text-muted-foreground">
          Choose the consultation duration that best fits your needs
        </p>
      </div>

      <div className="grid gap-4 max-w-2xl mx-auto">
        {packages.map((pkg, index) => {
          const isSelected = selectedPackage?.id === pkg.id;
          const isFree = pkg.price === 0;

          return (
            <motion.button
              key={pkg.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => onSelect(pkg)}
              className={cn(
                "relative p-5 rounded-xl border text-left transition-all duration-200",
                "hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary/50",
                isSelected
                  ? "border-primary bg-primary/5 shadow-md"
                  : "border-border bg-card hover:border-primary/30"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-foreground">{pkg.label}</h3>
                    {isFree && (
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-green-500/10 text-green-600">
                        FREE
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {pkg.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>{pkg.duration} minutes</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xl font-bold text-foreground">
                    {isFree ? 'Free' : `₹${Number(pkg.price).toLocaleString()}`}
                  </div>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="mt-2 w-6 h-6 rounded-full bg-primary flex items-center justify-center ml-auto"
                    >
                      <Check className="w-4 h-4 text-primary-foreground" />
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
