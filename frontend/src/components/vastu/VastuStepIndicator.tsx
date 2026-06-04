import { motion } from 'framer-motion';
import { Upload, Compass, Target, FileText, Check, Tags } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VastuStep, STEP_INFO } from '@/types/vastu';

interface VastuStepIndicatorProps {
  currentStep: VastuStep;
  completedSteps: VastuStep[];
  onStepClick?: (step: VastuStep) => void;
}

const steps: { key: VastuStep; icon: React.ElementType }[] = [
  { key: 'upload', icon: Upload },
  { key: 'room-tagging', icon: Tags },
  { key: 'orientation', icon: Compass },
  { key: 'center', icon: Target },
  { key: 'report', icon: FileText },
];

export function VastuStepIndicator({ currentStep, completedSteps, onStepClick }: VastuStepIndicatorProps) {
  const handleStepClick = (step: VastuStep, stepIndex: number, isClickable: boolean) => {
    if (onStepClick && isClickable) {
      onStepClick(step);
    }
  };

  return (
    <div className="bg-card rounded-2xl p-6 shadow-lg border border-border/50">
      <h2 className="text-2xl font-bold text-foreground mb-6">
        Generate Home's<br />Vastu Report
      </h2>

      <div className="space-y-0">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.key);
          const isCurrent = currentStep === step.key;
          const Icon = step.icon;
          const info = STEP_INFO[step.key];
          
          // First step is always clickable, otherwise previous step must be completed
          const isClickable = index === 0 || (index > 0 && completedSteps.includes(steps[index - 1].key));

          return (
            <div 
              key={step.key} 
              className={cn(
                "relative",
                isClickable ? "cursor-pointer group" : "cursor-default opacity-60"
              )}
              onClick={() => handleStepClick(step.key, index, isClickable)}
            >
              {/* Connector Line - positioned with absolute coords to stay centered */}
              {index < steps.length - 1 && (
                <div 
                  className={cn(
                    "absolute left-7 top-10 w-0.5 h-24 pointer-events-none",
                    isCompleted ? "bg-primary" : "bg-border"
                  )} 
                />
              )}

              <div className={cn(
                "flex gap-4 py-3 px-2 rounded-lg transition-all",
                isCurrent && "bg-slate-100 dark:bg-slate-700",
                isClickable && "group-hover:bg-muted"
              )}>
                {/* Icon Circle */}
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: isCurrent ? 1.1 : 1 }}
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors",
                    isCompleted 
                      ? "bg-primary text-primary-foreground"
                      : isCurrent 
                        ? "bg-primary text-primary-foreground shadow-glow"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </motion.div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className={cn(
                      "font-semibold text-sm",
                      isCurrent || isCompleted ? "text-primary" : "text-foreground"
                    )}>
                      {info.title}
                    </h3>
                    {isCompleted && (
                      <span className="text-green-500">
                        <Check className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {info.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
