import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Move, ArrowRight, ArrowLeft, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CenterPointStepProps {
  floorPlanImage: string;
  centerPosition: { x: number; y: number };
  onCenterChange: (position: { x: number; y: number }) => void;
  onNext: () => void;
  onBack: () => void;
}

export function CenterPointStep({ 
  floorPlanImage, 
  centerPosition, 
  onCenterChange, 
  onNext, 
  onBack 
}: CenterPointStepProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const lastPositionRef = useRef<{ x: number; y: number } | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    // Only process if currently dragging
    if (!isDragging || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Round to 1 decimal place to avoid floating-point precision issues
    const roundedX = Math.round(Math.max(10, Math.min(90, x)) * 10) / 10;
    const roundedY = Math.round(Math.max(10, Math.min(90, y)) * 10) / 10;
    
    // Only update if position actually changed
    if (!lastPositionRef.current || lastPositionRef.current.x !== roundedX || lastPositionRef.current.y !== roundedY) {
      lastPositionRef.current = { x: roundedX, y: roundedY };
      onCenterChange({
        x: roundedX,
        y: roundedY,
      });
    }
  };

  const handleCenter = () => {
    // Reset center position to default (50, 50)
    lastPositionRef.current = { x: 50, y: 50 };
    onCenterChange({ x: 50, y: 50 });
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false);
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    
    // Cleanup
    return () => {
      setIsDragging(false);
      lastPositionRef.current = null;
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, []);

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex items-center justify-center p-6">
        <div 
          ref={containerRef}
          className="relative w-full max-w-2xl aspect-[4/3] bg-card rounded-2xl shadow-lg overflow-hidden border border-border cursor-crosshair"
          onMouseMove={handleMouseMove}
          style={{ userSelect: 'none' }}
        >
          {/* Floor plan */}
          <img 
            src={floorPlanImage} 
            alt="Floor plan" 
            className="w-full h-full object-contain select-none pointer-events-none"
          />

          {/* Grid overlay */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Vertical dashed line */}
            <div 
              className="absolute top-0 bottom-0 w-px border-l border-dashed border-primary/40"
              style={{ left: `${centerPosition.x}%` }}
            />
            {/* Horizontal dashed line */}
            <div 
              className="absolute left-0 right-0 h-px border-t border-dashed border-primary/40"
              style={{ top: `${centerPosition.y}%` }}
            />
          </div>

          {/* Draggable center point (Brahmasthan) */}
          <motion.div
            className="absolute z-10 cursor-move pointer-events-auto flex items-center justify-center"
            style={{ 
              left: `${centerPosition.x}%`, 
              top: `${centerPosition.y}%`,
              width: '56px',  // w-14
              height: '56px', // h-14
              marginLeft: '-28px',  // -50% of width
              marginTop: '-28px',   // -50% of height
            }}
            onMouseDown={handleMouseDown}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            {/* Outer glow ring */}
            <div className="absolute w-14 h-14 rounded-full bg-primary/20 animate-pulse pointer-events-none" />
            
            {/* Main button - centered absolutely within parent */}
            <div className="absolute w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg border-2 border-primary-foreground/20">
              <Move className="w-6 h-6 text-primary-foreground" />
            </div>
          </motion.div>

          {/* Direction labels on edges */}
          <div className="absolute inset-0 pointer-events-none">
            <span className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-semibold text-primary bg-background/80 px-2 py-1 rounded">N</span>
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs font-semibold text-muted-foreground bg-background/80 px-2 py-1 rounded">S</span>
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground bg-background/80 px-2 py-1 rounded">W</span>
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground bg-background/80 px-2 py-1 rounded">E</span>
          </div>
        </div>
      </div>

      {/* Note */}
      <div className="px-6 pb-2">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Note:</span> Please verify the detected center point. If it's incorrect, drag it to the center of your home's floor plan to generate Vastu.
        </p>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center p-6 border-t border-border gap-4">
        <Button variant="outline" size="lg" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <Button variant="secondary" size="lg" onClick={handleCenter} className="gap-2">
          <Target className="w-4 h-4" />
          Center
        </Button>
        <Button size="lg" onClick={onNext} className="gap-2">
          Next
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
