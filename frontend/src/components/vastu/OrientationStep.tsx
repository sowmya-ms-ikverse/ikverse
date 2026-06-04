import { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, RotateCw, ZoomIn, ZoomOut, FlipHorizontal, ArrowRight, ArrowLeft, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OrientationStepProps {
  floorPlanImage: string;
  rotation: number;
  onRotationChange: (rotation: number) => void;
  onNext: () => void;
  onBack: () => void;
}

export function OrientationStep({ 
  floorPlanImage, 
  rotation, 
  onRotationChange, 
  onNext, 
  onBack 
}: OrientationStepProps) {
  const [zoom, setZoom] = useState(1);
  const [flipped, setFlipped] = useState(false);

  const rotateLeft = () => onRotationChange((rotation - 15 + 360) % 360);
  const rotateRight = () => onRotationChange((rotation + 15) % 360);

  // Generate tick marks for compass
  const majorTicks = [0, 45, 90, 135, 180, 225, 270, 315];
  const minorTicks = Array.from({ length: 72 }, (_, i) => i * 5).filter(d => !majorTicks.includes(d));
  
  const getDirectionLabel = (degree: number) => {
    const labels: Record<number, string> = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
    return labels[degree] || '';
  };

  return (
    <div className="h-full flex flex-col">
      {/* Current Rotation Display */}
      <div className="flex items-center justify-center gap-3 pt-4 pb-2">
        <Navigation className="w-5 h-5 text-primary" />
        <span className="text-lg font-semibold text-foreground">
          Rotation: <span className="text-primary">{rotation}°</span>
        </span>
      </div>

      <div className="flex-1 relative overflow-hidden p-4">
        <div className="relative w-full h-full flex items-center justify-center">
          {/* Modern Compass Ring */}
          <motion.div 
            className="absolute w-[85%] max-w-[520px] aspect-square"
            animate={{ rotate: -rotation }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          >
            <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-lg">
              <defs>
                {/* Outer ring gradient */}
                <linearGradient id="outerRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.1" />
                  <stop offset="50%" stopColor="hsl(var(--primary))" stopOpacity="0.05" />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.1" />
                </linearGradient>
                
                {/* North pointer gradient */}
                <linearGradient id="northPointerGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="hsl(var(--destructive))" />
                  <stop offset="100%" stopColor="hsl(var(--destructive))" stopOpacity="0.7" />
                </linearGradient>
                
                {/* South pointer gradient */}
                <linearGradient id="southPointerGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="hsl(var(--muted-foreground))" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="hsl(var(--muted-foreground))" stopOpacity="0.3" />
                </linearGradient>
                
                {/* Glow filter */}
                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {/* Outer decorative ring */}
              <circle 
                cx="200" cy="200" r="195" 
                fill="none" 
                stroke="hsl(var(--border))" 
                strokeWidth="1"
                opacity="0.5"
              />
              
              {/* Main compass circle background */}
              <circle 
                cx="200" cy="200" r="180" 
                fill="url(#outerRingGradient)" 
                stroke="hsl(var(--primary))" 
                strokeWidth="2"
                opacity="0.8"
              />
              
              {/* Inner ring */}
              <circle 
                cx="200" cy="200" r="160" 
                fill="none" 
                stroke="hsl(var(--border))" 
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.4"
              />

              {/* Minor tick marks */}
              {minorTicks.map((degree) => (
                <line
                  key={`minor-${degree}`}
                  x1="200"
                  y1="25"
                  x2="200"
                  y2="32"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth="1"
                  opacity="0.3"
                  transform={`rotate(${degree} 200 200)`}
                />
              ))}

              {/* Major tick marks */}
              {majorTicks.map((degree) => (
                <g key={`major-${degree}`} transform={`rotate(${degree} 200 200)`}>
                  <line
                    x1="200"
                    y1="22"
                    x2="200"
                    y2="38"
                    stroke={degree === 0 ? "hsl(var(--destructive))" : "hsl(var(--primary))"}
                    strokeWidth={degree % 90 === 0 ? "2.5" : "1.5"}
                    strokeLinecap="round"
                  />
                </g>
              ))}

              {/* Cardinal direction labels */}
              {majorTicks.map((degree) => {
                const label = getDirectionLabel(degree);
                const isCardinal = degree % 90 === 0;
                const radius = isCardinal ? 155 : 155;
                const angle = (degree - 90) * (Math.PI / 180);
                const x = 200 + radius * Math.cos(angle);
                const y = 200 + radius * Math.sin(angle);
                
                return (
                  <text
                    key={`label-${degree}`}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={`font-bold ${
                      degree === 0 
                        ? 'fill-destructive text-base' 
                        : isCardinal 
                          ? 'fill-primary text-sm' 
                          : 'fill-muted-foreground text-xs'
                    }`}
                  >
                    {label}
                  </text>
                );
              })}

              {/* Degree numbers */}
              {[0, 90, 180, 270].map((degree) => {
                const radius = 138;
                const angle = (degree - 90) * (Math.PI / 180);
                const x = 200 + radius * Math.cos(angle);
                const y = 200 + radius * Math.sin(angle);
                
                return (
                  <text
                    key={`degree-${degree}`}
                    x={x}
                    y={y + (degree === 0 ? 12 : degree === 180 ? -12 : 0)}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="fill-muted-foreground text-[10px]"
                  >
                    {degree}°
                  </text>
                );
              })}

              {/* Center compass needle */}
              <g filter="url(#glow)">
                {/* North pointer (red) */}
                <polygon 
                  points="200,60 193,200 200,190 207,200" 
                  fill="url(#northPointerGradient)"
                  stroke="hsl(var(--destructive))"
                  strokeWidth="1"
                />
                {/* South pointer (grey) */}
                <polygon 
                  points="200,340 207,200 200,210 193,200" 
                  fill="url(#southPointerGradient)"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth="0.5"
                  opacity="0.6"
                />
                {/* Center circle */}
                <circle 
                  cx="200" cy="200" r="12" 
                  fill="hsl(var(--background))" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth="2"
                />
                <circle 
                  cx="200" cy="200" r="4" 
                  fill="hsl(var(--primary))"
                />
              </g>
            </svg>
          </motion.div>

          {/* Floor plan in center */}
          <motion.div 
            className="relative z-10 w-[35%] max-w-[200px] aspect-square bg-card rounded-xl shadow-xl overflow-hidden border-2 border-primary/20"
            style={{ 
              transform: `scale(${zoom}) ${flipped ? 'scaleX(-1)' : ''}`,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <img 
              src={floorPlanImage} 
              alt="Floor plan" 
              className="w-full h-full object-contain p-2"
            />
          </motion.div>

          {/* Control Panel */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col gap-1 bg-card/80 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-border/50">
            <div className="flex flex-col items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={rotateLeft}
                className="rounded-xl hover:bg-primary/10 h-10 w-10"
              >
                <RotateCcw className="w-5 h-5 text-primary" />
              </Button>
              <span className="text-[10px] text-muted-foreground">-15°</span>
            </div>
            
            <div className="h-px bg-border/50 my-1" />
            
            <div className="flex flex-col items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={rotateRight}
                className="rounded-xl hover:bg-primary/10 h-10 w-10"
              >
                <RotateCw className="w-5 h-5 text-primary" />
              </Button>
              <span className="text-[10px] text-muted-foreground">+15°</span>
            </div>
            
            <div className="h-px bg-border/50 my-1" />
            
            <div className="flex flex-col items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setZoom(z => Math.min(z + 0.2, 2))}
                className="rounded-xl hover:bg-primary/10 h-10 w-10"
                disabled={zoom >= 2}
              >
                <ZoomIn className="w-5 h-5 text-primary" />
              </Button>
            </div>
            
            <div className="flex flex-col items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setZoom(z => Math.max(z - 0.2, 0.6))}
                className="rounded-xl hover:bg-primary/10 h-10 w-10"
                disabled={zoom <= 0.6}
              >
                <ZoomOut className="w-5 h-5 text-primary" />
              </Button>
              <span className="text-[10px] text-muted-foreground">{Math.round(zoom * 100)}%</span>
            </div>
            
            <div className="h-px bg-border/50 my-1" />
            
            <div className="flex flex-col items-center gap-1">
              <Button 
                variant={flipped ? "secondary" : "ghost"}
                size="icon" 
                onClick={() => setFlipped(!flipped)}
                className="rounded-xl hover:bg-primary/10 h-10 w-10"
              >
                <FlipHorizontal className="w-5 h-5 text-primary" />
              </Button>
              <span className="text-[10px] text-muted-foreground">Flip</span>
            </div>
          </div>
        </div>
      </div>

      {/* Instruction Note */}
      <div className="mx-6 mb-2 p-3 bg-primary/5 rounded-xl border border-primary/10">
        <p className="text-sm text-muted-foreground text-center">
          <span className="font-semibold text-foreground">Tip:</span> Rotate the floor plan until the <span className="text-destructive font-medium">North (N)</span> direction aligns with your property's actual north direction.
        </p>
      </div>

      {/* Footer */}
      <div className="flex justify-between p-6 border-t border-border">
        <Button variant="outline" size="lg" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <Button size="lg" onClick={onNext} className="gap-2">
          Next
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
