import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Image, ArrowRight, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { FloorPlanAPI } from '@/lib/api';

interface FloorPlanDetectionResult {
  is_floor_plan: boolean;
  confidence: number;
  message: string;
  analysis: {
    lines_detected: boolean;
    grid_detected: boolean;
    text_detected: boolean;
    architectural_keywords_found: number;
    geometric_structure_score: number;
    white_space_ratio: number;
  };
}

interface UploadStepProps {
  onUpload: (imageUrl: string) => void;
  onNext: () => void;
  uploadedImage: string | null;
}

export function UploadStep({ onUpload, onNext, uploadedImage }: UploadStepProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectionResult, setDetectionResult] = useState<FloorPlanDetectionResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Optional: Add cleanup logic if needed
    };
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  };

  const handleFile = async (file: File) => {
    if (!file.type.match(/^image\/(jpeg|png)$/)) {
      alert('Please upload only JPEG or PNG files.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB.');
      return;
    }

    // Read file and display preview first
    const reader = new FileReader();
    reader.onload = async (e) => {
      if (e.target?.result) {
        const imageUrl = e.target.result as string;
        onUpload(imageUrl);
        
        // Start floor plan detection via backend
        setIsDetecting(true);
        setDetectionResult(null);
        
        try {
          // Call backend API
          const result = await FloorPlanAPI.analyze(file);
          setDetectionResult(result);
        } catch (error) {
          console.error('Floor plan detection error:', error);
          // Allow user to proceed even if detection fails
          setDetectionResult({
            is_floor_plan: true,
            confidence: 0,
            message: '⚠️ Could not analyze image. Please verify it is a floor plan.',
            analysis: {
              lines_detected: false,
              grid_detected: false,
              text_detected: false,
              architectural_keywords_found: 0,
              geometric_structure_score: 0,
              white_space_ratio: 0,
            },
          });
        } finally {
          setIsDetecting(false);
        }
      }
    };
    reader.onerror = () => {
      console.error('Failed to read file');
    };
    reader.readAsDataURL(file);
  };

  const handleNextClick = () => {
    if (!uploadedImage || (detectionResult && detectionResult.confidence < 80)) {
      return;
    }
    onNext();
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex items-center justify-center p-6 overflow-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "w-full max-w-2xl aspect-[4/3] rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden",
            isDragging 
              ? "border-primary bg-primary/5" 
              : "border-border hover:border-primary/50",
            uploadedImage && "border-solid border-primary/30"
          )}
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {uploadedImage ? (
            <div className="relative w-full h-full p-4 flex flex-col items-center justify-center">
              <img 
                src={uploadedImage} 
                alt="Uploaded floor plan" 
                className="w-full h-full object-contain rounded-lg"
              />
              <button 
                onClick={() => {
                  onUpload('');
                  setDetectionResult(null);
                }}
                className="absolute top-6 right-6 bg-destructive text-destructive-foreground px-3 py-1 rounded-lg text-sm font-medium hover:bg-destructive/90 transition-colors"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center w-full h-full">
              <motion.div
                animate={{ y: isDragging ? -5 : 0 }}
                className="text-primary mb-4"
              >
                <Upload className="w-16 h-16 stroke-[1.5]" />
              </motion.div>

              <Button 
                variant="default" 
                size="lg" 
                className="gap-2 mb-3"
                onClick={handleButtonClick}
              >
                <Image className="w-5 h-5" />
                Upload Your Floor Plan
              </Button>

              <p className="text-muted-foreground text-sm">or drop a file</p>
              <p className="text-muted-foreground/70 text-xs mt-2">
                Supported formats: JPG, PNG (Max size: 5MB)
              </p>

              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/jpeg,image/png" 
                onChange={handleFileInput}
                className="hidden"
              />
            </div>
          )}
        </motion.div>
      </div>

      {/* Detection Status & Feedback */}
      <AnimatePresence>
        {uploadedImage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="px-6 py-4 border-t border-border bg-muted/30"
          >
            {isDetecting && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm">Analyzing floor plan...</span>
              </div>
            )}

            {!isDetecting && detectionResult && (
              <div className="space-y-3">
                {/* Main Message */}
                <div className="flex items-start gap-3">
                  {detectionResult.confidence >= 80 ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{detectionResult.message}</p>
                      <p className="text-xs font-medium" style={{
                        color: detectionResult.confidence >= 80 ? '#16a34a' : detectionResult.confidence >= 30 ? '#eab308' : '#dc2626'
                      }}>
                        {detectionResult.confidence}%
                      </p>
                    </div>
                    <div className="mt-2 w-full bg-muted rounded-full h-2 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${detectionResult.confidence}%` }}
                        className={cn(
                          "h-full transition-colors",
                          detectionResult.confidence >= 80
                            ? "bg-green-600"
                            : detectionResult.confidence >= 30
                            ? "bg-yellow-600"
                            : "bg-red-600"
                        )}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <div className="flex justify-end p-6 border-t border-border">
        <Button 
          onClick={handleNextClick}
          disabled={!uploadedImage || (detectionResult && detectionResult.confidence < 80)}
          size="lg"
          className="gap-2"
        >
          Next
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
