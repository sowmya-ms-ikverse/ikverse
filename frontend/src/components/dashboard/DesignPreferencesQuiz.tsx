import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Check, RotateCcw, ChevronDown, ChevronLeft, ChevronRight, Loader2, ImageOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { DPDataAPI, UserAPI, Token } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface DesignOption {
  id: string;
  label: string;
  imageUrl: string;
  style: string;
  description?: string;
}

interface DesignAnalysis {
  selected_styles?: string[];
  primary_style?: string;
  secondary_styles?: string[];
  style_scores?: Array<{ style: string; score: number }>;
  room_preferences?: string[];
  color_palette?: string[];
  key_elements?: string[];
  style_personality?: string;
  confidence?: number;
}

const IMAGES_PER_FRAME = 6;
const QUIZ_PAGE_SIZE = 60;
const MIN_SELECTIONS = 5;
const MAX_SELECTIONS = 10;

interface DesignPreferencesQuizProps {
  onComplete: (styles: string[], analysis?: DesignAnalysis | null) => void;
  isCompleted: boolean;
  selectedStyles: string[];
  analysis?: DesignAnalysis | null;
}

export function DesignPreferencesQuiz({ onComplete, isCompleted, selectedStyles, analysis }: DesignPreferencesQuizProps) {
  const { toast } = useToast();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isViewingResults, setIsViewingResults] = useState(isCompleted); // Track if showing results or quiz
  const [selectedImages, setSelectedImages] = useState<DesignOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [hoveredOption, setHoveredOption] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [quizImages, setQuizImages] = useState<DesignOption[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const displayImages = useMemo(() => quizImages, [quizImages]);
  const totalFrames = Math.max(1, Math.ceil(displayImages.length / IMAGES_PER_FRAME));

  const progress = Math.min((selectedImages.length / MIN_SELECTIONS) * 100, 100);
  const canSave = selectedImages.length >= MIN_SELECTIONS;

  const currentFrameImages = displayImages.slice(
    currentFrame * IMAGES_PER_FRAME, 
    (currentFrame + 1) * IMAGES_PER_FRAME
  );

  const fetchImages = async (nextOffset = 0, append = false) => {
    try {
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }

      const response = await DPDataAPI.getImages({ limit: QUIZ_PAGE_SIZE, offset: nextOffset });
      const images = response?.images || response?.data || [];
      const total = typeof response?.total === 'number' ? response.total : undefined;

      const mapped: DesignOption[] = images
        .map((img: any) => {
          const metadata = img?.metadata || {};
          return {
            id: String(img.id),
            label: metadata?.description || img?.title || 'Design Option',
            imageUrl: img?.image_url || img?.imageUrl || '',
            style: metadata?.style || metadata?.sub_style || metadata?.theme || 'unknown',
            description: metadata?.description,
          };
        })
        .filter((img) => Boolean(img.imageUrl));

      setQuizImages((prev) => (append ? [...prev, ...mapped] : mapped));

      const newOffset = nextOffset + images.length;
      setOffset(newOffset);
      if (typeof total === 'number') {
        setHasMore(newOffset < total);
      } else {
        setHasMore(images.length === QUIZ_PAGE_SIZE);
      }
    } catch (err) {
      console.error('Error fetching design preference images:', err);
      setHasMore(false);
    } finally {
      if (append) {
        setIsLoadingMore(false);
      } else {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    const fetchPreferences = async () => {
      const token = Token.get();
      if (!token) return;

      try {
        const response = await UserAPI.getPreferences(token);
        if (response?.success) {
          // keep existing selected styles from parent
        }
      } catch (err) {
        console.error('Error fetching preferences:', err);
      }
    };

    fetchPreferences();
    fetchImages(0, false);
  }, []);

  useEffect(() => {
    if (currentFrame > totalFrames - 1) {
      setCurrentFrame(Math.max(0, totalFrames - 1));
    }
  }, [currentFrame, totalFrames]);

  // Update viewing results when isCompleted prop changes from parent
  useEffect(() => {
    setIsViewingResults(isCompleted && selectedStyles.length > 0);
  }, [isCompleted, selectedStyles]);

  const handleImageSelect = (image: DesignOption) => {
    const isSelected = selectedImages.find(img => img.id === image.id);

    if (isSelected) {
      setSelectedImages(prev => prev.filter(img => img.id !== image.id));
      return;
    }

    if (selectedImages.length >= MAX_SELECTIONS) {
      toast({
        title: "Maximum selections reached",
        description: `You've already selected ${MAX_SELECTIONS} images. Remove one to add another.`,
        variant: "destructive"
      });
      return;
    }

    setSelectedImages(prev => [...prev, image]);
  };

  const handleSave = async () => {
    if (selectedImages.length < MIN_SELECTIONS) {
      toast({
        title: "More selections needed",
        description: `Please select at least ${MIN_SELECTIONS - selectedImages.length} more image(s) to complete the quiz.`,
        variant: "destructive"
      });
      return;
    }

    try {
      setIsSaving(true);
      const token = Token.get();
      if (!token) {
        throw new Error('Not authenticated');
      }

      const uniqueStyles = [...new Set(selectedImages.map(img => img.style))];
      const imageIds = selectedImages
        .map((img) => Number(img.id))
        .filter((id) => Number.isInteger(id) && id > 0);

      const response = imageIds.length >= MIN_SELECTIONS
        ? await UserAPI.analyzePreferences({ selectedImageIds: imageIds }, token)
        : await UserAPI.savePreferences({ selectedStyles: uniqueStyles }, token);

      const apiStyles: string[] = response?.selectedStyles || uniqueStyles;
      const analysisResult: DesignAnalysis | null = response?.analysis || null;

      if (response?.success) {
        onComplete(apiStyles, analysisResult);
        setIsViewingResults(true); // Switch to results view after saving
        setIsExpanded(false);
        toast({
          title: "🎉 Style Profile Updated!",
          description: analysisResult
            ? "AI analysis complete. Your style profile has been updated."
            : "Your design preferences have been saved successfully.",
        });
      } else {
        throw new Error('Failed to save preferences');
      }
    } catch (err: any) {
      console.error('Error saving preferences:', err);
      toast({
        title: "Error",
        description: err.message || "Failed to save preferences. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRetake = () => {
    setSelectedImages([]);
    setCurrentFrame(0);
    setIsViewingResults(false); // Reset to quiz view
    setIsExpanded(true);
  };

  const handleNextFrame = async () => {
    if (isLoadingMore) return;

    if (currentFrame < totalFrames - 1) {
      setCurrentFrame(prev => prev + 1);
      return;
    }

    if (hasMore) {
      await fetchImages(offset, true);
      setCurrentFrame(prev => prev + 1);
    }
  };

  const handlePrevFrame = () => {
    if (currentFrame > 0) {
      setCurrentFrame(prev => prev - 1);
    }
  };

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <Card className="border-border/50 bg-gradient-to-br from-primary/5 to-purple-500/5 backdrop-blur-sm overflow-hidden">
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-3 cursor-pointer hover:bg-muted/30 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={cn("p-2 rounded-lg", isViewingResults ? "bg-green-500/10" : "bg-primary/10")}>
                  {isViewingResults ? (
                    <Check className="w-5 h-5 text-green-500" />
                  ) : (
                    <Sparkles className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div>
                  <CardTitle className="text-lg">{isViewingResults ? "Design Preferences" : "Discover Your Style"}</CardTitle>
                  <CardDescription>
                    {isViewingResults
                      ? "AI-powered style analysis complete!"
                      : isExpanded
                        ? "Select 5-10 designs that inspire you"
                        : "Click to take the AI-powered design quiz"}
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {selectedImages.length > 0 && !isViewingResults && (
                  <Badge variant="outline" className="text-primary border-primary/30">
                    {selectedImages.length}/{MAX_SELECTIONS}
                  </Badge>
                )}
                <ChevronDown className={cn(
                  "w-5 h-5 text-muted-foreground transition-transform duration-200",
                  isExpanded && "rotate-180"
                )} />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          {isViewingResults ? (
            // Design Preferences Results View
            <CardContent className="space-y-6 pt-0">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {/* AI Analysis Complete Header */}
                <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
                  <div className="flex-shrink-0">
                    <Sparkles className="w-5 h-5 text-green-600 mt-0.5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">AI-powered style analysis complete!</p>
                    <p className="text-xs text-muted-foreground mt-1">Your design preferences have been personalized based on your selections.</p>
                  </div>
                </div>

                {/* Primary Style */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="text-xl">🎨</div>
                    <h3 className="font-semibold text-foreground">Primary Style</h3>
                  </div>
                  <p className="text-lg font-medium text-primary capitalize">
                    {(analysis?.primary_style || selectedStyles[0] || 'modern').replace(/_/g, ' ')}
                  </p>
                </div>

                {/* Style Tags */}
                {selectedStyles.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm text-muted-foreground">Your Styles</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedStyles.map((style) => (
                        <Badge key={style} className="capitalize bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200 transition-colors">
                          {style.replace(/_/g, ' ')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Color Palette */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm text-muted-foreground">Your Color Palette</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {(analysis?.color_palette && analysis.color_palette.length > 0
                      ? analysis.color_palette
                      : ['#F5F5DC', '#D2B48C', '#36454F', '#B0C4B1', '#FFFFF8', '#E5E4E2']
                    ).map((hex) => (
                      <div key={hex} className="space-y-1">
                        <div
                          className="w-full h-16 rounded-lg border border-border shadow-sm transition-transform hover:scale-105"
                          style={{ backgroundColor: hex }}
                        />
                        <div className="text-center">
                          <p className="text-xs font-medium text-foreground">Accent</p>
                          <p className="text-xs text-muted-foreground">{hex}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Key Design Elements */}
                <div className="space-y-2">
                  <h3 className="font-semibold text-sm text-muted-foreground">Key Design Elements</h3>
                  <div className="flex flex-wrap gap-2">
                    {(analysis?.key_elements && analysis.key_elements.length > 0
                      ? analysis.key_elements
                      : ['Natural wood textures', 'Sleek minimalist furniture', 'Subtle metallic accents', 'Clean lines and geometric shapes']
                    ).map((element) => (
                      <Badge key={element} variant="outline" className="text-xs bg-muted/50">
                        {element}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Style Personality */}
                <div className="p-4 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <div className="flex gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                    <h3 className="font-semibold text-sm text-foreground">Style Personality</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {analysis?.style_personality ||
                      'You seem to prefer balanced interiors with clean structure, warm materials, and practical comfort.'}
                  </p>
                </div>

                {typeof analysis?.confidence === 'number' && (
                  <p className="text-xs text-muted-foreground">
                    AI confidence: {Math.round(Math.max(0, Math.min(1, analysis.confidence)) * 100)}%
                  </p>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleRetake}
                    className="flex-1"
                  >
                    <RotateCcw className="w-4 h-4 mr-1" />
                    Retake Quiz
                  </Button>
                </div>
              </motion.div>
            </CardContent>
          ) : (
            // Quiz Selection View
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="text-primary font-medium">{selectedImages.length}/{MAX_SELECTIONS} selected {selectedImages.length >= MIN_SELECTIONS && '✓'}</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

                        {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
                <p className="text-sm text-muted-foreground">Loading design images...</p>
              </div>
            ) : (
              <>
                {displayImages.length === 0 && !isViewingResults ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <ImageOff className="w-12 h-12 text-muted-foreground mb-3" />
                    <p className="text-sm font-medium text-foreground mb-1">No Images Available</p>
                    <p className="text-xs text-muted-foreground max-w-xs">
                      Design images are being uploaded. Please check back soon to take the style quiz.
                    </p>
                  </div>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentFrame}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="grid grid-cols-3 gap-3"
                    >
                      {currentFrameImages.map((image, index) => {
                        const isSelected = selectedImages.some(img => img.id === image.id);
                        const isHovered = hoveredOption === image.id;

                        return (
                          <motion.button
                            key={image.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            whileHover={{ scale: 1.02, y: -4 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => !isViewingResults && handleImageSelect(image)}
                            onMouseEnter={() => setHoveredOption(image.id)}
                            onMouseLeave={() => setHoveredOption(null)}
                            disabled={isSaving || isViewingResults}
                            className={cn(
                              "relative group rounded-2xl border-2 transition-all duration-300 overflow-hidden",
                              "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background",
                              isSelected
                                ? "border-primary bg-gradient-to-br from-primary/10 via-primary/5 to-transparent shadow-xl shadow-primary/20"
                                : "border-border/50 bg-card/80 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10"
                            )}
                          >
                            <div className={cn(
                              "absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent z-10 transition-opacity duration-300",
                              isHovered ? "opacity-100" : "opacity-0"
                            )} />

                            <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-muted to-muted/50">
                              {!failedImages[image.id] && (
                                <motion.img
                                  src={image.imageUrl}
                                  alt=""
                                  className="w-full h-full object-cover"
                                  onError={() => {
                                    if (failedImages[image.id]) return;
                                    setFailedImages((prev) => ({ ...prev, [image.id]: true }));
                                  }}
                                  animate={{ scale: isHovered ? 1.1 : 1 }}
                                  transition={{ duration: 0.4, ease: "easeOut" }}
                                />
                              )}

                              {isSelected && (
                                <motion.div
                                  initial={{ scale: 0, rotate: -180 }}
                                  animate={{ scale: 1, rotate: 0 }}
                                  className="absolute top-3 right-3 z-20 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground rounded-full p-2 shadow-xl"
                                >
                                  <Check className="w-5 h-5" />
                                </motion.div>
                              )}
                            </div>

                            {/* Text below images removed to keep tiles image-only */}
                          </motion.button>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                )}

                <div className="flex items-center justify-between pt-2">
                  {!isViewingResults && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handlePrevFrame}
                        disabled={currentFrame === 0}
                      >
                        <ChevronLeft className="w-4 h-4 mr-1" />
                        Previous
                      </Button>

                      <span className="text-sm text-muted-foreground">
                        Frame {currentFrame + 1} of {totalFrames}
                      </span>

                      <div className="flex gap-2">
                        {canSave && (
                          <Button 
                            size="sm" 
                            onClick={handleSave}
                            disabled={isSaving}
                            className="bg-primary hover:bg-primary/90"
                          >
                            {isSaving ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                Saving...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-4 h-4 mr-1" />
                                Save
                              </>
                            )}
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={handleNextFrame}
                        >
                          Next
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>

                {selectedImages.length > 0 && !isViewingResults && (
                  <div className="pt-3 border-t border-border/50">
                    <p className="text-xs text-muted-foreground mb-2">
                      Your selections ({selectedImages.length}/{MAX_SELECTIONS}):
                    </p>
                    <div className="flex gap-1 flex-wrap">
                      {selectedImages.map((img) => (
                        <motion.div 
                          key={img.id}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="relative w-10 h-10 rounded-md overflow-hidden cursor-pointer group"
                          onClick={() => handleImageSelect(img)}
                        >
                          {!failedImages[img.id] && (
                            <img
                              src={img.imageUrl}
                              alt=""
                              className="w-full h-full object-cover"
                              onError={() => {
                                if (failedImages[img.id]) return;
                                setFailedImages((prev) => ({ ...prev, [img.id]: true }));
                              }}
                            />
                          )}
                          <div className="absolute inset-0 bg-red-500/0 group-hover:bg-red-500/50 transition-colors flex items-center justify-center">
                            <span className="text-white opacity-0 group-hover:opacity-100 text-xs">×</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

              {!isViewingResults && (
                <div className="flex items-center gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={handleRetake}>
                    <RotateCcw className="w-4 h-4 mr-1" />
                    Retake
                  </Button>
                </div>
              )}
            </CardContent>
          )}
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

