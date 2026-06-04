import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { VastuStep, VastuState, TaggedRoom, ROOM_COLORS, Point } from '@/types/vastu';
import { VastuStepIndicator } from './VastuStepIndicator';
import { UploadStep } from './UploadStep';
import { RoomTaggingStep, ImageBounds } from './RoomTaggingStep';
import { OrientationStep } from './OrientationStep';
import { CenterPointStep } from './CenterPointStep';
import { ReportStep } from './ReportStep';
import { toast } from 'sonner';
import { VastuAPI, Token } from '@/lib/api';

export function VastuAnalyser() {
  const [state, setState] = useState<VastuState>({
    currentStep: 'upload',
    floorPlanImage: null,
    northRotation: 0,
    centerPosition: { x: 50, y: 50 },
    taggedRooms: [],
    analysisComplete: false,
    isAIDetecting: false,
  });

  const getCompletedSteps = (): VastuStep[] => {
    const steps: VastuStep[] = [];
    if (state.floorPlanImage) steps.push('upload');
    if (state.taggedRooms.length > 0) {
      steps.push('room-tagging');
      steps.push('orientation'); // If rooms are tagged, orientation was completed
    }
    if (state.analysisComplete) {
      steps.push('center');
      steps.push('report');
    }
    return steps;
  };

  const goToStep = (step: VastuStep) => {
    setState(prev => ({ ...prev, currentStep: step }));
  };

  const handleUpload = (imageUrl: string) => {
    setState(prev => {
      return {
        ...prev, 
        floorPlanImage: imageUrl || null,
        // Clear all downstream analysis when image changes
        taggedRooms: [],
        analysisComplete: false,
        northRotation: 0,
        centerPosition: { x: 50, y: 50 },
        currentStep: imageUrl ? 'upload' : 'upload' // Stay at upload or reset to upload
      };
    });
  };

  const handleRoomsChange = (rooms: TaggedRoom[]) => {
    // Safety check: ensure rooms is always an array
    const safeRooms = Array.isArray(rooms) ? rooms : [];
    if (!Array.isArray(rooms)) {
      console.warn('⚠️ handleRoomsChange received non-array:', typeof rooms, rooms);
    }
    setState(prev => ({ ...prev, taggedRooms: safeRooms }));
  };

  const handleAIDetect = async (canvasWidth: number, canvasHeight: number, imageBounds: ImageBounds | null) => {
    if (!state.floorPlanImage) {
      toast.error('Please upload a floor plan first');
      return;
    }

    if (!imageBounds) {
      toast.error('Image not fully loaded. Please wait and try again.');
      return;
    }

    setState(prev => ({ ...prev, isAIDetecting: true }));
    
    try {
      const token = Token.get();
      if (!token) {
        throw new Error('Please login to use AI detection');
      }

      // Convert image URL to base64
      const response = await fetch(state.floorPlanImage);
      const blob = await response.blob();
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });

      // Call backend API for AI detection with retry logic for rate limits
      let data;
      let retryCount = 0;
      const maxRetries = 2; // Try up to 3 times total (initial + 2 retries)
      const baseDelay = 3000; // 3 seconds base delay

      while (retryCount <= maxRetries) {
        try {
          // CRITICAL: Ensure we have originalWidth/originalHeight, otherwise coordinates will be wrong!
          if (!imageBounds.originalWidth || !imageBounds.originalHeight) {
            console.error('⚠️ CRITICAL: originalWidth/originalHeight not available! This will cause coordinate mismatch.');
            console.error('Image bounds:', imageBounds);
            throw new Error('Image dimensions not fully loaded. Please wait and try again.');
          }
          
          data = await VastuAPI.detectRooms({
            imageBase64: base64,
            canvasWidth: imageBounds.originalWidth,
            canvasHeight: imageBounds.originalHeight,
            imageBounds: {
              left: imageBounds.left,
              top: imageBounds.top,
              width: imageBounds.width,      // Scaled width (for reference only)
              height: imageBounds.height,    // Scaled height (for reference only)
              scale: imageBounds.scale,
              originalWidth: imageBounds.originalWidth,   // CRITICAL: Original image width
              originalHeight: imageBounds.originalHeight  // CRITICAL: Original image height
            }
          }, token);

          if (!data.success) {
            // Check error type
            const errorMsg = data.error?.toLowerCase() || '';
            const isRateLimit = errorMsg.includes('rate limit') && data.errorType !== 'insufficient_quota';
            const isInsufficientQuota = errorMsg.includes('quota') || errorMsg.includes('billing') || data.errorType === 'insufficient_quota';
            
            // Don't retry for insufficient quota - it's a billing issue
            if (isInsufficientQuota) {
              throw new Error(data.error || 'OpenAI API quota exceeded. Please add credits to your account.');
            }
            
            if (isRateLimit && retryCount < maxRetries) {
              retryCount++;
              const retryAfter = data.retryAfter || baseDelay / 1000;
              const delay = retryAfter * 1000;
              
              toast.warning(
                `Rate limit reached. Retrying in ${retryAfter} seconds... (Attempt ${retryCount + 1}/${maxRetries + 1})`,
                { duration: delay }
              );
              
              await new Promise(resolve => setTimeout(resolve, delay));
              continue; // Retry
            } else if (isRateLimit) {
              // Out of retries
              const retryAfter = data.retryAfter || 60;
              throw new Error(
                `OpenAI API rate limit exceeded after ${maxRetries + 1} attempts. Please wait ${retryAfter} seconds and try again, or tag rooms manually.`
              );
            }
            
            // Non-rate-limit error
            throw new Error(data.error || 'AI detection failed');
          }
          
          // Success!
          break;
        } catch (error: any) {
          // Check if it's a network/API error that might be rate limit related
          const isRateLimitError = error?.message?.toLowerCase().includes('rate limit') || 
                                  error?.response?.status === 429;
          
          if (isRateLimitError && retryCount < maxRetries) {
            retryCount++;
            const delay = baseDelay * Math.pow(2, retryCount - 1); // Exponential backoff: 3s, 6s
            
            toast.warning(
              `Rate limit reached. Retrying in ${delay / 1000} seconds... (Attempt ${retryCount + 1}/${maxRetries + 1})`,
              { duration: delay }
            );
            
            await new Promise(resolve => setTimeout(resolve, delay));
            continue; // Retry
          }
          
          // Not a rate limit error, or out of retries - throw it
          throw error;
        }
      }

      if (!data || !data.success) {
        throw new Error('AI detection failed after retries');
      }

      // Map room types to standard names
      const normalizeRoomType = (roomType: string): string => {
        const normalized = roomType.trim();
        const roomTypeMap: Record<string, string> = {
          'Service': 'Store Room',
          'SERVICE': 'Store Room',
          'Storage': 'Store Room',
          'STORAGE': 'Store Room',
          'Utility': 'Store Room',
          'UTILITY': 'Store Room',
        };
        return roomTypeMap[normalized] || normalized;
      };

      // Process detected rooms with proper naming and colors
      const roomCounts: Record<string, number> = {};
      const detectedRooms: TaggedRoom[] = data.rooms.map((room: any, index: number) => {
        // Normalize and extract base room type (remove any existing numbering)
        const normalizedType = normalizeRoomType(room.roomType);
        const baseRoomType = normalizedType.replace(/\s*\d+$/, '').trim();
        
        // Count occurrences for numbering
        roomCounts[baseRoomType] = (roomCounts[baseRoomType] || 0) + 1;
        const count = roomCounts[baseRoomType];
        
        // Only add number if there are duplicates
        const displayName = count > 1 ? `${baseRoomType} ${count}` : baseRoomType;
        
        // Get color for base room type
        const color = ROOM_COLORS[baseRoomType] || 'rgba(100, 100, 100, 0.4)';

        return {
          id: `ai-room-${Date.now()}-${index}`,
          roomType: displayName,
          points: room.points,
          color,
        };
      });

      // Handle rooms that need renumbering (if first room of a type also needs number)
      const finalRooms: TaggedRoom[] = [];
      const typeFirstOccurrence: Record<string, number> = {};
      
      detectedRooms.forEach((room, idx) => {
        const baseType = room.roomType.replace(/\s*\d+$/, '').trim();
        if (typeFirstOccurrence[baseType] === undefined) {
          typeFirstOccurrence[baseType] = idx;
        }
      });
      
      // Check which types have duplicates
      detectedRooms.forEach((room) => {
        const baseType = room.roomType.replace(/\s*\d+$/, '').trim();
        const totalOfType = roomCounts[baseType];
        
        if (totalOfType > 1 && room.roomType === baseType) {
          // First occurrence needs "1" suffix
          finalRooms.push({ ...room, roomType: `${baseType} 1` });
        } else {
          finalRooms.push(room);
        }
      });

      console.log('✅ AI detection completed. Adding rooms to state:', {
        finalRoomsCount: finalRooms.length,
        roomTypes: finalRooms.map(r => r.roomType),
        firstRoomSample: finalRooms[0] ? {
          id: finalRooms[0].id,
          type: finalRooms[0].roomType,
          pointsCount: finalRooms[0].points.length,
          firstPoint: finalRooms[0].points[0]
        } : null
      });

      setState(prev => {
        // Safety check: ensure taggedRooms is always an array
        const existingRooms = Array.isArray(prev.taggedRooms) ? prev.taggedRooms : [];
        const newRooms = [...existingRooms, ...finalRooms];
        
        console.log('📦 Updating state with rooms:', {
          existingCount: existingRooms.length,
          newCount: finalRooms.length,
          totalCount: newRooms.length
        });
        
        return {
          ...prev, 
          isAIDetecting: false,
          taggedRooms: newRooms
        };
      });
      
      toast.success(`AI detected ${finalRooms.length} rooms! You can adjust them manually.`);
    } catch (error: any) {
      console.error('AI detection error:', error);
      setState(prev => ({ ...prev, isAIDetecting: false }));
      
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      // Handle insufficient quota error (billing issue)
      if (errorMessage?.includes('quota') || errorMessage?.includes('billing') || error?.errorType === 'insufficient_quota') {
        toast.error(
          'OpenAI API quota exceeded. Please add credits to your OpenAI account at https://platform.openai.com/account/billing. You can also tag rooms manually.',
          { duration: 10000 }
        );
      } 
      // Handle rate limit errors
      else if (errorMessage?.includes('rate limit') || errorMessage?.includes('Rate limit')) {
        toast.error(
          errorMessage || 
          'OpenAI API rate limit exceeded. Please wait a few minutes and try again, or tag rooms manually.',
          { duration: 8000 }
        );
      } 
      // Handle login errors
      else if (errorMessage?.includes('login')) {
        toast.error('Please login to use AI detection');
      } 
      // Handle other errors
      else {
        toast.error(
          errorMessage || 'AI room detection failed. Please tag rooms manually.',
          { duration: 5000 }
        );
      }
    }
  };

  const handleRotationChange = (rotation: number) => {
    setState(prev => ({ ...prev, northRotation: rotation }));
  };

  const handleCenterChange = (position: { x: number; y: number }) => {
    setState(prev => ({ ...prev, centerPosition: position }));
  };

  const renderStep = () => {
    switch (state.currentStep) {
      case 'upload':
        return (
          <UploadStep
            uploadedImage={state.floorPlanImage}
            onUpload={handleUpload}
            onNext={() => goToStep('room-tagging')}
          />
        );
      case 'room-tagging':
        return (
          <RoomTaggingStep
            floorPlanImage={state.floorPlanImage!}
            taggedRooms={state.taggedRooms}
            onRoomsChange={handleRoomsChange}
            isAIDetecting={state.isAIDetecting}
            onAIDetect={handleAIDetect}
            onNext={() => goToStep('orientation')}
            onBack={() => goToStep('upload')}
          />
        );
      case 'orientation':
        return (
          <OrientationStep
            floorPlanImage={state.floorPlanImage!}
            rotation={state.northRotation}
            onRotationChange={handleRotationChange}
            onNext={() => goToStep('center')}
            onBack={() => goToStep('room-tagging')}
          />
        );
      case 'center':
        return (
          <CenterPointStep
            floorPlanImage={state.floorPlanImage!}
            centerPosition={state.centerPosition}
            onCenterChange={handleCenterChange}
            onNext={() => {
              setState(prev => ({ ...prev, analysisComplete: true }));
              goToStep('report');
            }}
            onBack={() => goToStep('orientation')}
          />
        );
      case 'report':
        return (
          <ReportStep
            floorPlanImage={state.floorPlanImage!}
            rotation={state.northRotation}
            taggedRooms={state.taggedRooms}
            centerPosition={state.centerPosition}
            onBack={() => goToStep('center')}
          />
        );
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] p-6">
      <div className="max-w-7xl mx-auto h-full flex gap-6">
        {/* Left sidebar - Step indicator */}
        <div className="w-80 flex-shrink-0">
          <VastuStepIndicator
            currentStep={state.currentStep}
            completedSteps={getCompletedSteps()}
            onStepClick={goToStep}
          />
        </div>

        {/* Main content area */}
        <div className="flex-1 bg-card rounded-2xl border border-border shadow-lg overflow-hidden min-h-[600px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={state.currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
