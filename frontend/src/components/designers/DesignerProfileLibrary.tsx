import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, FolderCheck, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface LibraryItem {
  id: string;
  thumbnail: string;
  title: string;
}

interface DesignerProfileLibraryProps {
  title: string;
  items: LibraryItem[];
  type: 'executed' | 'renders';
}

export function DesignerProfileLibrary({ title, items, type }: DesignerProfileLibraryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const Icon = type === 'executed' ? FolderCheck : Image;
  const itemsToShow = 4;
  const maxIndex = Math.max(0, items.length - itemsToShow);

  const handlePrev = () => {
    setCurrentIndex(prev => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex(prev => Math.min(maxIndex, prev + 1));
  };

  const handleOpenAlbum = () => {
    setSelectedImageIndex(0);
    setDialogOpen(true);
  };

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
    setDialogOpen(true);
  };

  const handleDialogPrev = () => {
    setSelectedImageIndex(prev => (prev > 0 ? prev - 1 : items.length - 1));
  };

  const handleDialogNext = () => {
    setSelectedImageIndex(prev => (prev < items.length - 1 ? prev + 1 : 0));
  };

  const visibleItems = items.slice(currentIndex, currentIndex + itemsToShow);

  return (
    <>
      <div className="relative rounded-xl">
        <Card className="relative border-border/50 bg-card/50 backdrop-blur-sm rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="flex items-center gap-2">
              <div className={cn(
                "p-2 rounded-lg",
                type === 'executed' ? 'bg-green-500/10' : 'bg-blue-500/10'
              )}>
                <Icon className={cn(
                  "w-5 h-5",
                  type === 'executed' ? 'text-green-500' : 'text-blue-500'
                )} />
              </div>
              <CardTitle className="text-lg">{title}</CardTitle>
            </div>
            <Button variant="outline" size="sm" onClick={handleOpenAlbum}>
              <Expand className="w-4 h-4 mr-1" />
              View Album
            </Button>
          </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="p-4 rounded-full bg-muted mb-3">
                <Icon className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">No items available</p>
            </div>
          ) : (
            <div className="relative">
              {/* Carousel Navigation */}
              {items.length > itemsToShow && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-10 bg-background/80 shadow-sm"
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 z-10 bg-background/80 shadow-sm"
                    onClick={handleNext}
                    disabled={currentIndex >= maxIndex}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </>
              )}

              {/* Carousel Items */}
              <div className="overflow-hidden mx-2">
                <motion.div 
                  className="grid grid-cols-4 gap-3"
                  key={currentIndex}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {visibleItems.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className={cn(
                        "aspect-square rounded-xl bg-muted border border-border/50 overflow-hidden",
                        "hover:border-primary/50 transition-all cursor-pointer group relative"
                      )}
                      onClick={() => handleImageClick(currentIndex + index)}
                    >
                      {item.thumbnail ? (
                        <img 
                          src={item.thumbnail} 
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
                          <Icon className="w-8 h-8 text-muted-foreground/50" />
                        </div>
                      )}
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Expand className="w-6 h-6 text-white" />
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </div>

              {/* Pagination Dots */}
              {items.length > itemsToShow && (
                <div className="flex justify-center gap-1.5 mt-4">
                  {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                    <button
                      key={i}
                      className={cn(
                        "w-2 h-2 rounded-full transition-colors",
                        i === currentIndex ? "bg-primary" : "bg-muted-foreground/30"
                      )}
                      onClick={() => setCurrentIndex(i)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
        </Card>
      </div>

      {/* Album Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          
          {items.length > 0 && (
            <div className="relative">
              {/* Main Image */}
              <div className="relative aspect-video bg-muted rounded-xl overflow-hidden mb-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedImageIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full h-full flex items-center justify-center"
                  >
                    {items[selectedImageIndex]?.thumbnail ? (
                      <img
                        src={items[selectedImageIndex].thumbnail}
                        alt={items[selectedImageIndex].title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Icon className="w-16 h-16 text-muted-foreground/50" />
                        <p className="text-muted-foreground">{items[selectedImageIndex]?.title}</p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation Arrows */}
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
                  onClick={handleDialogPrev}
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-background/80 hover:bg-background"
                  onClick={handleDialogNext}
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>

              {/* Title */}
              <p className="text-center font-medium mb-4">
                {items[selectedImageIndex]?.title}
              </p>

              {/* Thumbnails */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {items.map((item, index) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedImageIndex(index)}
                    className={cn(
                      "flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all",
                      index === selectedImageIndex 
                        ? "border-primary" 
                        : "border-transparent hover:border-primary/50"
                    )}
                  >
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <Icon className="w-4 h-4 text-muted-foreground/50" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Counter */}
              <p className="text-center text-sm text-muted-foreground mt-2">
                {selectedImageIndex + 1} of {items.length}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
