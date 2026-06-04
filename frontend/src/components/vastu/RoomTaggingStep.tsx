import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Canvas as FabricCanvas, Polygon, FabricText, FabricImage, TPointerEventInfo, TPointerEvent, Circle } from 'fabric';
import { 
  Sparkles, 
  PenTool, 
  Trash2, 
  ArrowRight, 
  ArrowLeft,
  MousePointer2,
  Loader2,
  Check,
  Undo2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TaggedRoom, ROOM_TYPES, ROOM_COLORS, Point } from '@/types/vastu';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export interface ImageBounds {
  left: number;
  top: number;
  width: number;        // Scaled width on canvas
  height: number;      // Scaled height on canvas
  scale: number;
  originalWidth?: number;   // Original image width in pixels
  originalHeight?: number;   // Original image height in pixels
}

interface RoomTaggingStepProps {
  floorPlanImage: string;
  taggedRooms: TaggedRoom[];
  onRoomsChange: (rooms: TaggedRoom[]) => void;
  isAIDetecting: boolean;
  onAIDetect: (canvasWidth: number, canvasHeight: number, imageBounds: ImageBounds | null) => void;
  onNext: () => void;
  onBack: () => void;
}

type ToolMode = 'select' | 'draw';

export function RoomTaggingStep({ 
  floorPlanImage, 
  taggedRooms, 
  onRoomsChange,
  isAIDetecting,
  onAIDetect,
  onNext, 
  onBack 
}: RoomTaggingStepProps) {
  // Safety check: ensure taggedRooms is always an array
  const safeTaggedRooms = Array.isArray(taggedRooms) ? taggedRooms : [];
  
  if (!Array.isArray(taggedRooms)) {
    console.warn('⚠️ taggedRooms prop is not an array, using empty array instead:', typeof taggedRooms, taggedRooms);
  }

  // Track rooms being updated to prevent sync effect from removing them
  const roomsBeingUpdatedRef = useRef<Set<string>>(new Set());
  
  // Track when AI detection just completed to prevent premature room removal
  const aiDetectionJustCompletedRef = useRef<number>(0);
  
  // Track previous room IDs to detect actual additions/deletions (not just coordinate updates)
  const prevRoomIdsRef = useRef<Set<string>>(new Set());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<FabricCanvas | null>(null);
  const [toolMode, setToolMode] = useState<ToolMode>('select');
  const [selectedRoomType, setSelectedRoomType] = useState<string>(ROOM_TYPES[0]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [imageBoundsReady, setImageBoundsReady] = useState(false);
  const cornerMarkersRef = useRef<Circle[]>([]);
  const imageBoundsRef = useRef<{ 
    left: number; 
    top: number; 
    width: number;  // Scaled width on canvas
    height: number; // Scaled height on canvas
    scale: number;
    originalWidth: number;  // Original image width in pixels
    originalHeight: number; // Original image height in pixels
  } | null>(null);

  // Debug: Log when taggedRooms prop changes
  useEffect(() => {
    console.log('📥 RoomTaggingStep received taggedRooms:', {
      count: safeTaggedRooms.length,
      roomIds: safeTaggedRooms.map(r => r.id),
      roomTypes: safeTaggedRooms.map(r => r.roomType),
      imageBoundsReady,
      fabricCanvasReady: !!fabricCanvas,
      imageBounds: imageBoundsRef.current ? {
        original: `${imageBoundsRef.current.originalWidth}x${imageBoundsRef.current.originalHeight}`,
        scaled: `${imageBoundsRef.current.width}x${imageBoundsRef.current.height}`
      } : 'NOT SET'
    });
    
    // If we have rooms but image bounds aren't ready, log a warning
    if (safeTaggedRooms.length > 0 && !imageBoundsReady) {
      console.warn('⚠️ Rooms are available but image bounds are not ready yet. Rooms will be added once bounds are set.');
    }
    
    // If we have rooms and bounds are ready but no canvas, log a warning
    if (safeTaggedRooms.length > 0 && imageBoundsReady && !fabricCanvas) {
      console.warn('⚠️ Rooms are available and bounds are ready but canvas is not initialized yet.');
    }
  }, [safeTaggedRooms.length, imageBoundsReady, fabricCanvas]);

  // Initialize canvas
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const canvas = new FabricCanvas(canvasRef.current, {
      width,
      height,
      backgroundColor: '#f8f9fa',
      selection: true,
    });

    setFabricCanvas(canvas);

    // Load floor plan image
    const img = new Image();
    img.onload = () => {
      // Calculate scale to fit image in container while maintaining aspect ratio
      const padding = 40;
      const availableWidth = width - padding;
      const availableHeight = height - padding;
      
      const scale = Math.min(
        availableWidth / img.width,
        availableHeight / img.height
      );
      
      // Calculate actual image bounds on canvas (maintaining aspect ratio)
      const scaledWidth = img.width * scale;
      const scaledHeight = img.height * scale;
      const imageLeft = (width - scaledWidth) / 2;
      const imageTop = (height - scaledHeight) / 2;
      
      // Verify aspect ratio is preserved
      const originalAspectRatio = img.width / img.height;
      const scaledAspectRatio = scaledWidth / scaledHeight;
      const aspectRatioDiff = Math.abs(originalAspectRatio - scaledAspectRatio);
      
      if (aspectRatioDiff > 0.001) {
        console.error('⚠️ CRITICAL: Aspect ratio NOT preserved in frontend!');
        console.error(`   Original: ${originalAspectRatio.toFixed(6)} (${img.width}/${img.height})`);
        console.error(`   Scaled: ${scaledAspectRatio.toFixed(6)} (${scaledWidth}/${scaledHeight})`);
        console.error(`   Difference: ${aspectRatioDiff.toFixed(6)}`);
      } else {
        console.log(`✅ Frontend aspect ratio preserved: ${originalAspectRatio.toFixed(6)}`);
      }
      
      // Store image bounds for AI detection (both scaled and original)
      imageBoundsRef.current = {
        left: imageLeft,
        top: imageTop,
        width: scaledWidth,      // Scaled dimensions on canvas
        height: scaledHeight,
        scale,
        originalWidth: img.width,   // Original image dimensions (what AI should measure from)
        originalHeight: img.height
      };
      
      // Mark bounds as ready - this will trigger room sync
      setImageBoundsReady(true);
      
      console.log('📐 Image bounds stored:', {
        original: `${img.width}x${img.height}`,
        scaled: `${scaledWidth.toFixed(1)}x${scaledHeight.toFixed(1)}`,
        scale: scale.toFixed(6),
        position: `(${imageLeft.toFixed(1)}, ${imageTop.toFixed(1)})`,
        aspectRatio: originalAspectRatio.toFixed(6)
      });
      
      FabricImage.fromURL(floorPlanImage).then((fabricImg) => {
        fabricImg.set({
          left: width / 2,
          top: height / 2,
          originX: 'center',
          originY: 'center',
          scaleX: scale,
          scaleY: scale,
          selectable: false,
          evented: false,
        });
        canvas.add(fabricImg);
        canvas.sendObjectToBack(fabricImg);
        canvas.renderAll();
      });
    };
    img.src = floorPlanImage;

    return () => {
      canvas.dispose();
    };
  }, [floorPlanImage]);

  const addRoomToCanvas = (room: TaggedRoom) => {
    if (!fabricCanvas) {
      console.error('⚠️ Cannot add room: fabricCanvas is null');
      return;
    }

    // CRITICAL: Check if room already exists on canvas to prevent duplicates
    const existingObjects = fabricCanvas.getObjects().filter(
      obj => (obj as any).data?.roomId === room.id
    );
    
    if (existingObjects.length > 0) {
      console.log(`⚠️ Room "${room.roomType}" (${room.id}) already exists on canvas, skipping add`);
      // Room already exists, don't add it again
      return;
    }

    // Ensure we have at least 3 points (minimum for polygon)
    if (room.points.length < 3) {
      console.warn(`⚠️ Room "${room.roomType}" has insufficient points: ${room.points.length}`);
      return;
    }

    // Ensure polygon is closed - add first point at end if needed
    const polygonPoints = [...room.points];
    if (polygonPoints.length > 0) {
      const first = polygonPoints[0];
      const last = polygonPoints[polygonPoints.length - 1];
      if (first.x !== last.x || first.y !== last.y) {
        polygonPoints.push({ x: first.x, y: first.y });
      }
    }

    // Transform AI coordinates (image pixel space) to canvas space
    // AI returns coordinates relative to original image (0,0 at image top-left)
    // We need to scale and offset to match canvas position
    const bounds = imageBoundsRef.current;
    if (!bounds) {
      console.error('⚠️ CRITICAL: Image bounds not available! Cannot add room to canvas.');
      console.error('⚠️ This usually means the image hasn\'t loaded yet. Room will be added once image loads.');
      // Don't return - try to wait for bounds or use fallback
      // Instead, we'll retry adding this room when bounds are available
      setTimeout(() => {
        if (imageBoundsRef.current) {
          console.log('🔄 Retrying to add room after bounds are available');
          addRoomToCanvas(room);
        }
      }, 500);
      return;
    }
    
    console.log(`📐 Transforming room "${room.roomType}":`, {
      originalPoints: polygonPoints.slice(0, 2), // Log first 2 points
      imageBounds: bounds,
      scale: bounds.scale,
      calculatedScale: bounds.width / bounds.originalWidth, // Verify scale calculation
      scaleMatch: Math.abs(bounds.scale - (bounds.width / bounds.originalWidth)) < 0.001
    });
    
    // Validate bounds are available and valid
    if (!bounds.originalWidth || !bounds.originalHeight || bounds.originalWidth <= 0 || bounds.originalHeight <= 0) {
      console.error('⚠️ CRITICAL: Invalid image bounds for coordinate transformation!', bounds);
      console.error('⚠️ Bounds:', JSON.stringify(bounds, null, 2));
      console.error('⚠️ Room will not be added. Please ensure image is fully loaded.');
      // Try to retry after a delay
      setTimeout(() => {
        const retryBounds = imageBoundsRef.current;
        if (retryBounds && retryBounds.originalWidth && retryBounds.originalHeight) {
          console.log('🔄 Retrying to add room after bounds validation');
          addRoomToCanvas(room);
        } else {
          console.error('❌ Failed to add room after retry - bounds still invalid');
        }
      }, 1000);
      return; // Don't add room if bounds are invalid
    }
    
    const offsetPoints = polygonPoints.map((p) => {
      // Validate input coordinates
      if (typeof p.x !== 'number' || typeof p.y !== 'number' || isNaN(p.x) || isNaN(p.y)) {
        console.error(`⚠️ Invalid coordinate for room "${room.roomType}":`, p);
        return { x: 0, y: 0 }; // Fallback to prevent errors
      }
      
      // AI coordinates are in original image pixel space (0,0 at image top-left)
      // Transform to canvas space: scale then offset
      // Formula: canvasCoord = (imageCoord / originalDimension) * scaledDimension + offset
      const scaleX = bounds.width / bounds.originalWidth;
      const scaleY = bounds.height / bounds.originalHeight;
      
      // Verify scale factors match (aspect ratio preservation)
      const scaleDiff = Math.abs(scaleX - scaleY);
      if (scaleDiff > 0.001) {
        console.warn(`⚠️ Scale factors don't match! scaleX=${scaleX.toFixed(6)}, scaleY=${scaleY.toFixed(6)}`);
        console.warn(`⚠️ This may cause coordinate distortion`);
      }
      
      const canvasX = p.x * scaleX + bounds.left;
      const canvasY = p.y * scaleY + bounds.top;
      
      // Validate transformed coordinates
      if (isNaN(canvasX) || isNaN(canvasY) || !isFinite(canvasX) || !isFinite(canvasY)) {
        console.error(`⚠️ Invalid transformed coordinate for room "${room.roomType}":`, {
          original: p,
          transformed: { x: canvasX, y: canvasY },
          bounds: bounds
        });
        return { x: bounds.left, y: bounds.top }; // Fallback to top-left of image
      }
      
      // Validate coordinates are within reasonable bounds (with some tolerance)
      const tolerance = 50; // Allow 50px tolerance for rounding
      if (canvasX < bounds.left - tolerance || canvasY < bounds.top - tolerance || 
          canvasX > bounds.left + bounds.width + tolerance || 
          canvasY > bounds.top + bounds.height + tolerance) {
        console.warn(`⚠️ Room "${room.roomType}" has out-of-bounds point:`, { 
          x: canvasX, 
          y: canvasY, 
          original: p,
          originalWidth: bounds.originalWidth,
          originalHeight: bounds.originalHeight,
          scaledWidth: bounds.width,
          scaledHeight: bounds.height,
          scaleX: scaleX,
          scaleY: scaleY
        });
      }
      
      return { x: canvasX, y: canvasY };
    });

    // Calculate centroid for label positioning
    const centroid = offsetPoints.reduce(
      (acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }),
      { x: 0, y: 0 }
    );
    centroid.x /= offsetPoints.length;
    centroid.y /= offsetPoints.length;

    const polygon = new Polygon(offsetPoints, {
      fill: room.color,
      stroke: '#333',
      strokeWidth: 2,
      selectable: toolMode === 'select',
      evented: toolMode === 'select',
      objectCaching: false, // Disable caching for better rendering
    });

    const text = new FabricText(room.roomType, {
      left: centroid.x,
      top: centroid.y,
      originX: 'center',
      originY: 'center',
      fontSize: 12,
      fill: '#333',
      fontWeight: 'bold',
      selectable: toolMode === 'select',
      evented: toolMode === 'select',
    });

    // Link polygon and text together so they move together
    polygon.set({ data: { roomId: room.id, label: text } });
    text.set({ data: { roomId: room.id, polygon: polygon } });

    // Helper function to update text position based on polygon centroid
    const updateTextPosition = () => {
      // CRITICAL: Polygon points are relative to polygon's origin (left, top)
      const polyPoints = (polygon as any).points || [];
      if (polyPoints.length === 0) return;
      
      // Calculate centroid in relative coordinates (relative to polygon origin)
      const relativeCentroid = polyPoints.reduce(
        (acc: Point, p: any) => {
          const point = p instanceof Object && 'x' in p ? p : { x: p.x || 0, y: p.y || 0 };
          return { x: acc.x + (point.x || 0), y: acc.y + (point.y || 0) };
        },
        { x: 0, y: 0 }
      );
      relativeCentroid.x /= polyPoints.length;
      relativeCentroid.y /= polyPoints.length;
      
      // Get polygon's current absolute position on canvas
      const polyLeft = polygon.left || 0;
      const polyTop = polygon.top || 0;
      
      // Calculate absolute canvas coordinates for text (polygon origin + relative centroid)
      const absoluteCentroidX = polyLeft + relativeCentroid.x;
      const absoluteCentroidY = polyTop + relativeCentroid.y;
      
      text.set({
        left: absoluteCentroidX,
        top: absoluteCentroidY,
      });
      fabricCanvas?.renderAll();
    };

    // When text moves, update polygon position to keep them together
    text.on('moving', () => {
      const textLeft = text.left || 0;
      const textTop = text.top || 0;
      
      // Calculate polygon centroid in relative coordinates
      const polyPoints = (polygon as any).points || [];
      if (polyPoints.length === 0) return;
      
      const relativeCentroid = polyPoints.reduce(
        (acc: Point, p: any) => {
          const point = p instanceof Object && 'x' in p ? p : { x: p.x || 0, y: p.y || 0 };
          return { x: acc.x + (point.x || 0), y: acc.y + (point.y || 0) };
        },
        { x: 0, y: 0 }
      );
      relativeCentroid.x /= polyPoints.length;
      relativeCentroid.y /= polyPoints.length;
      
      const polyLeft = polygon.left || 0;
      const polyTop = polygon.top || 0;
      
      // Calculate where polygon should be so its centroid matches text position
      const offsetX = textLeft - (polyLeft + relativeCentroid.x);
      const offsetY = textTop - (polyTop + relativeCentroid.y);
      
      polygon.set({
        left: polyLeft + offsetX,
        top: polyTop + offsetY,
      });
      fabricCanvas?.renderAll();
    });

    // Update room coordinates when polygon is moved or modified
    const updateRoomCoordinates = () => {
      const bounds = imageBoundsRef.current;
      if (!bounds || !bounds.originalWidth || !bounds.originalHeight) return;
      
      // CRITICAL: In Fabric.js, Polygon points are stored relative to the polygon's origin (left, top)
      // We need to get the absolute canvas coordinates by adding left/top to each point
      const polyPoints = (polygon as any).points || [];
      const polyLeft = polygon.left || 0;
      const polyTop = polygon.top || 0;
      
      const scaleX = bounds.width / bounds.originalWidth;
      const scaleY = bounds.height / bounds.originalHeight;
      
      // Convert canvas coordinates back to original image pixel coordinates
      const imagePoints = polyPoints.map((p: any) => {
        // Handle fabric.js point format - points are relative to polygon origin
        const point = p instanceof Object && 'x' in p ? p : { x: p.x || 0, y: p.y || 0 };
        
        // Get absolute canvas coordinates (polygon origin + relative point)
        const canvasX = polyLeft + (point.x || 0);
        const canvasY = polyTop + (point.y || 0);
        
        // Convert from canvas coordinates to original image pixel coordinates
        const imageX = (canvasX - bounds.left) / scaleX;
        const imageY = (canvasY - bounds.top) / scaleY;
        
        return {
          x: Math.max(0, Math.min(bounds.originalWidth, Math.round(imageX))),
          y: Math.max(0, Math.min(bounds.originalHeight, Math.round(imageY)))
        };
      });
      
      // Only update if we have valid points
      if (imagePoints.length >= 3) {
        // Check if coordinates actually changed (avoid unnecessary state updates that trigger sync)
        const oldPoints = room.points;
        const coordinatesChanged = oldPoints.length !== imagePoints.length ||
          oldPoints.some((p, i) => {
            const newP = imagePoints[i];
            return !newP || Math.abs(p.x - newP.x) > 1 || Math.abs(p.y - newP.y) > 1;
          });
        
        if (!coordinatesChanged) {
          console.log(`📍 Room "${room.roomType}" coordinates unchanged, skipping update`);
          return;
        }
        
        console.log(`🔄 Updating coordinates for room "${room.roomType}" (${room.id})`);
        
        // CRITICAL: Mark this room as being updated BEFORE calling onRoomsChange
        // This ensures the sync effect sees the flag and doesn't remove the room
        roomsBeingUpdatedRef.current.add(room.id);
        console.log(`🏷️ Marked room ${room.id} as being updated`);
        
        // Update the room in taggedRooms state
        // Use a functional update to ensure we're working with the latest state
        onRoomsChange(prevRooms => {
          // Safety check: ensure prevRooms is an array
          if (!Array.isArray(prevRooms)) {
            console.warn('⚠️ prevRooms is not an array:', typeof prevRooms, prevRooms);
            return prevRooms || [];
          }
          
          // Check if room still exists in state
          const roomExists = prevRooms.some(r => r.id === room.id);
          if (!roomExists) {
            console.warn(`⚠️ Room ${room.id} not found in state, skipping coordinate update`);
            return prevRooms;
          }
          
          // Update only the coordinates, keep everything else the same
          const updatedRooms = prevRooms.map(r => {
            if (r.id === room.id) {
              return { ...r, points: imagePoints };
            }
            return r;
          });
          
          // Clear the update flag after a longer delay to ensure sync effect has run
          setTimeout(() => {
            roomsBeingUpdatedRef.current.delete(room.id);
            console.log(`✅ Finished updating room ${room.id}, cleared update flag`);
          }, 500);
          
          return updatedRooms;
        });
      } else {
        console.warn(`⚠️ Cannot update room coordinates: invalid point count (${imagePoints.length})`);
      }
    };
    
    // When polygon moves, update text position to stay at centroid
    polygon.on('moving', updateTextPosition);
    
    // When polygon is modified (moved, scaled, rotated), update text position and coordinates
    // Use a small delay to ensure fabric.js has finished updating the polygon
    polygon.on('modified', () => {
      updateTextPosition();
      // Delay coordinate update slightly to ensure polygon state is stable
      setTimeout(() => {
        updateRoomCoordinates();
      }, 50);
    });
    
    // When polygon is moved (after movement ends), update coordinates
    polygon.on('moved', () => {
      // Small delay to ensure movement is complete
      setTimeout(() => {
        updateRoomCoordinates();
      }, 50);
    });
    
    console.log(`🎨 Adding polygon and text to canvas for room "${room.roomType}" (${room.id})`, {
      polygonPoints: offsetPoints.length,
      polygonBounds: {
        minX: Math.min(...offsetPoints.map(p => p.x)),
        maxX: Math.max(...offsetPoints.map(p => p.x)),
        minY: Math.min(...offsetPoints.map(p => p.y)),
        maxY: Math.max(...offsetPoints.map(p => p.y))
      },
      centroid: { x: centroid.x, y: centroid.y },
      canvasSize: { width: fabricCanvas.width, height: fabricCanvas.height },
      imageBounds: bounds
    });
    
    fabricCanvas.add(polygon, text);
    
    // Verify objects were added
    const addedPolygon = fabricCanvas.getObjects().find(obj => (obj as any).data?.roomId === room.id && obj.type === 'polygon');
    const addedText = fabricCanvas.getObjects().find(obj => (obj as any).data?.roomId === room.id && obj.type === 'textbox');
    
    if (!addedPolygon) {
      console.error(`❌ CRITICAL: Polygon for room ${room.id} was NOT added to canvas!`);
    } else {
      console.log(`✅ Polygon added successfully for room ${room.id}`);
    }
    
    if (!addedText) {
      console.error(`❌ CRITICAL: Text label for room ${room.id} was NOT added to canvas!`);
    } else {
      console.log(`✅ Text label added successfully for room ${room.id}`);
    }
    
    fabricCanvas.renderAll();
    
    console.log(`✅ Room "${room.roomType}" (${room.id}) successfully added to canvas and rendered`);
  };

  // Track when AI detection completes to prevent premature room removal
  const prevIsAIDetectingRef = useRef<boolean>(false);
  
  useEffect(() => {
    // Detect transition from detecting to not detecting (AI detection just completed)
    if (prevIsAIDetectingRef.current && !isAIDetecting) {
      // AI detection just completed - mark the timestamp
      aiDetectionJustCompletedRef.current = Date.now();
      console.log('✅ AI detection completed, starting grace period to protect rooms');
      
      // Clear the flag after 2 seconds (enough time for state to propagate)
      setTimeout(() => {
        aiDetectionJustCompletedRef.current = 0;
        console.log('⏰ AI detection grace period ended');
      }, 2000);
    }
    
    // Update the previous value
    prevIsAIDetectingRef.current = isAIDetecting;
  }, [isAIDetecting]);

  // Sync taggedRooms with canvas - add/remove rooms as they change
  useEffect(() => {
    if (!fabricCanvas) {
      console.log('⏳ Waiting for fabricCanvas before syncing rooms...');
      return;
    }
    if (!imageBoundsReady) {
      console.log('⏳ Waiting for image bounds to be ready before syncing rooms...', {
        imageBoundsRef: imageBoundsRef.current,
        hasOriginalWidth: !!imageBoundsRef.current?.originalWidth,
        hasOriginalHeight: !!imageBoundsRef.current?.originalHeight
      });
      return;
    }

    // Use safeTaggedRooms (already validated as array)
    console.log('🔄 Syncing rooms to canvas. Total taggedRooms:', safeTaggedRooms.length, {
      rooms: safeTaggedRooms.map(r => ({ id: r.id, type: r.roomType, points: r.points.length }))
    });
    
    // Check if AI detection just completed (within last 2 seconds)
    const aiJustCompleted = aiDetectionJustCompletedRef.current > 0 && 
                            (Date.now() - aiDetectionJustCompletedRef.current) < 2000;

    // Get all existing room objects on canvas (excluding image)
    const existingRoomObjects = fabricCanvas.getObjects().filter(
      obj => obj.type !== 'image' && (obj as any).data?.roomId
    );
    const existingRoomIds = new Set(
      existingRoomObjects.map(obj => (obj as any).data?.roomId)
    );

    console.log('Existing room IDs on canvas:', Array.from(existingRoomIds));

    // Get all room IDs from state
    const stateRoomIds = new Set(safeTaggedRooms.map(r => r.id));
    
    // CRITICAL: Detect if this is just a coordinate update (same room IDs) vs actual add/delete
    // This prevents the sync effect from removing rooms when only coordinates are updated
    const currentRoomIds = new Set(safeTaggedRooms.map(r => r.id));
    const prevRoomIds = prevRoomIdsRef.current;
    
    // Check if room IDs changed (additions or deletions)
    // If prevRoomIds is empty, this is the first run, so we should proceed
    const isFirstRun = prevRoomIds.size === 0;
    const roomIdsChanged = isFirstRun || 
      currentRoomIds.size !== prevRoomIds.size ||
      Array.from(currentRoomIds).some(id => !prevRoomIds.has(id)) ||
      Array.from(prevRoomIds).some(id => !currentRoomIds.has(id));
    
    // If only coordinates changed (same IDs), skip sync to avoid removing rooms
    // This is the KEY fix: when a room is moved, only coordinates change, not IDs
    // So we skip the sync effect entirely to prevent other rooms from being removed
    if (!roomIdsChanged && !isFirstRun) {
      console.log('📍 Only coordinate updates detected (same room IDs), skipping sync to prevent room removal');
      // Still update the ref for next comparison (though IDs haven't changed)
      prevRoomIdsRef.current = currentRoomIds;
      return;
    }
    
    // Update the ref for next comparison (after we've determined we need to sync)
    prevRoomIdsRef.current = currentRoomIds;
    
    if (roomIdsChanged) {
      console.log('🔄 Room IDs changed (additions/deletions detected), proceeding with sync');
    } else {
      console.log('🔄 First run or canvas initialization, proceeding with sync');
    }
    
    // CRITICAL: Identify new rooms that are in state but not on canvas yet
    // Mark them as "being updated" to prevent premature removal during sync
    const newRoomIds = new Set(
      safeTaggedRooms
        .filter(room => !existingRoomIds.has(room.id))
        .map(room => room.id)
    );
    
    // Mark new rooms as being updated to protect them during the sync process
    newRoomIds.forEach(roomId => {
      roomsBeingUpdatedRef.current.add(roomId);
      // Clear the flag after room is added (handled below)
    });

    // Remove rooms from canvas that are no longer in taggedRooms
    // CRITICAL: Only remove if the room ID is truly missing from state (not just coordinates updated)
    // Also skip removal if room is currently being updated
    existingRoomObjects.forEach((obj) => {
      const roomId = (obj as any).data?.roomId;
      const isBeingUpdated = roomsBeingUpdatedRef.current.has(roomId);
      const existsInState = stateRoomIds.has(roomId);
      
      // Only remove if:
      // 1. Room doesn't exist in state AND
      // 2. Room is not being updated (which includes new rooms being added) AND
      // 3. AI detection didn't just complete (grace period to prevent premature removal)
      if (!existsInState && !isBeingUpdated && !aiJustCompleted) {
        console.log(`🗑️ Removing room ${roomId} from canvas (no longer in state)`);
        const label = (obj as any).data?.label;
        if (label && fabricCanvas.getObjects().includes(label)) {
          fabricCanvas.remove(label);
        }
        if (fabricCanvas.getObjects().includes(obj)) {
          fabricCanvas.remove(obj);
        }
      } else if (isBeingUpdated) {
        console.log(`⏳ Skipping removal of room ${roomId} (currently being updated or newly added)`);
      } else if (aiJustCompleted) {
        console.log(`⏳ Skipping removal of room ${roomId} (AI detection just completed, grace period active)`);
      } else if (existsInState) {
        // Room exists in state and on canvas - this is correct, no action needed
        // console.log(`✅ Room ${roomId} exists in both state and canvas - OK`);
      }
    });

    // CRITICAL: Check if image bounds are available before adding rooms
    if (!imageBoundsRef.current || !imageBoundsRef.current.originalWidth || !imageBoundsRef.current.originalHeight) {
      console.warn('⚠️ Image bounds not ready yet. Cannot add rooms to canvas.');
      console.warn('⚠️ Rooms will be added once image bounds are available.');
      // Don't proceed with adding rooms if bounds aren't ready
      // The effect will re-run when bounds are set
      return;
    }

    // Add new rooms that aren't on canvas yet
    // CRITICAL: Only add rooms that don't exist on canvas
    // Note: We don't check isBeingUpdated here because that flag is only for preventing removal,
    // not for preventing addition. New rooms are marked as "being updated" to protect them from
    // being removed during sync, but they still need to be added.
    const roomsToAdd = safeTaggedRooms.filter(room => {
      const existsOnCanvas = existingRoomIds.has(room.id);
      
      // Only add if it doesn't exist on canvas
      if (existsOnCanvas) {
        return false;
      }
      return true;
    });
    
    console.log('📦 Rooms to add:', roomsToAdd.length, roomsToAdd.map(r => ({ id: r.id, type: r.roomType })));
    console.log('📐 Image bounds available:', {
      original: `${imageBoundsRef.current.originalWidth}x${imageBoundsRef.current.originalHeight}`,
      scaled: `${imageBoundsRef.current.width}x${imageBoundsRef.current.height}`,
      position: `(${imageBoundsRef.current.left}, ${imageBoundsRef.current.top})`
    });

    let successfullyAdded = 0;
    let failedToAdd = 0;
    
    if (roomsToAdd.length > 0) {
      console.log(`🎨 Attempting to add ${roomsToAdd.length} rooms to canvas...`);
    }
    
    roomsToAdd.forEach((room) => {
      console.log(`➕ Adding room to canvas: ${room.roomType} (${room.id})`, {
        pointsCount: room.points.length,
        firstPoint: room.points[0],
        color: room.color,
        bounds: imageBoundsRef.current ? {
          original: `${imageBoundsRef.current.originalWidth}x${imageBoundsRef.current.originalHeight}`,
          scaled: `${imageBoundsRef.current.width}x${imageBoundsRef.current.height}`,
          position: `(${imageBoundsRef.current.left}, ${imageBoundsRef.current.top})`
        } : 'NOT AVAILABLE'
      });
      
      try {
        addRoomToCanvas(room);
        successfullyAdded++;
        console.log(`✅ Successfully added room ${room.roomType} (${room.id}) to canvas`);
        // Clear the "being updated" flag after successfully adding the room
        // The flag was set earlier to prevent removal during the sync
        setTimeout(() => {
          roomsBeingUpdatedRef.current.delete(room.id);
        }, 100);
      } catch (error) {
        failedToAdd++;
        console.error(`❌ Failed to add room ${room.roomType} (${room.id}):`, error);
        // Clear the flag even on error to allow retry
        roomsBeingUpdatedRef.current.delete(room.id);
      }
    });
    
    if (roomsToAdd.length > 0) {
      console.log(`📊 Room addition summary: ${successfullyAdded} succeeded, ${failedToAdd} failed out of ${roomsToAdd.length} total`);
      if (failedToAdd > 0) {
        console.error(`⚠️ ${failedToAdd} rooms failed to add! Check console for details.`);
      }
    }

    // Only render if we actually added or removed rooms (not just coordinate updates)
    const roomsRemoved = existingRoomObjects.some(obj => !stateRoomIds.has((obj as any).data?.roomId));
    if (roomsToAdd.length > 0 || roomsRemoved) {
      console.log(`🎨 Rendering canvas: ${roomsToAdd.length} added, ${roomsRemoved ? 'some' : 'none'} removed`);
      fabricCanvas.renderAll();
      
      // Force a re-render after a short delay to ensure all rooms are visible
      if (roomsToAdd.length > 0) {
        setTimeout(() => {
          console.log('🔄 Force re-rendering canvas after room additions to ensure visibility');
          if (fabricCanvas) {
            const allObjects = fabricCanvas.getObjects();
            const roomObjects = allObjects.filter(obj => (obj as any).data?.roomId);
            console.log(`📊 Canvas state: ${allObjects.length} total objects, ${roomObjects.length} room objects`);
            fabricCanvas.renderAll();
          }
        }, 200);
      }
    } else {
      console.log('No rooms added/removed, skipping render (likely just coordinate update)');
    }
  }, [fabricCanvas, safeTaggedRooms, toolMode, imageBoundsReady]);

  // Handle tool mode changes
  useEffect(() => {
    if (!fabricCanvas) return;

    fabricCanvas.selection = toolMode === 'select';
    fabricCanvas.forEachObject((obj) => {
      if (obj.type !== 'image') {
        obj.selectable = toolMode === 'select';
        obj.evented = toolMode === 'select';
      }
    });
    fabricCanvas.renderAll();

    // Clear current drawing state when switching modes
    if (toolMode === 'select') {
      clearCurrentDrawing();
    }
  }, [toolMode, fabricCanvas]);

  // Drawing handlers for polygon corner mapping
  useEffect(() => {
    if (!fabricCanvas) return;

    const handleClick = (opt: TPointerEventInfo<TPointerEvent>) => {
      if (toolMode !== 'draw') return;
      
      const pointer = fabricCanvas.getPointer(opt.e);
      const newPoint: Point = { x: pointer.x, y: pointer.y };
      
      // Add corner marker
      const marker = new Circle({
        left: pointer.x - 6,
        top: pointer.y - 6,
        radius: 6,
        fill: 'hsl(var(--primary))',
        stroke: 'white',
        strokeWidth: 2,
        selectable: false,
        evented: false,
      });
      fabricCanvas.add(marker);
      cornerMarkersRef.current.push(marker);
      
      setCurrentPoints(prev => [...prev, newPoint]);
      setIsDrawing(true);
      fabricCanvas.renderAll();
    };

    fabricCanvas.on('mouse:down', handleClick);

    return () => {
      fabricCanvas.off('mouse:down', handleClick);
    };
  }, [fabricCanvas, toolMode, currentPoints]);

  const clearCurrentDrawing = () => {
    if (!fabricCanvas) return;
    
    // Remove corner markers
    cornerMarkersRef.current.forEach(marker => {
      fabricCanvas.remove(marker);
    });
    cornerMarkersRef.current = [];
    setCurrentPoints([]);
    setIsDrawing(false);
    fabricCanvas.renderAll();
  };

  const undoLastPoint = () => {
    if (!fabricCanvas || currentPoints.length === 0) return;
    
    const lastMarker = cornerMarkersRef.current.pop();
    if (lastMarker) {
      fabricCanvas.remove(lastMarker);
    }
    
    setCurrentPoints(prev => prev.slice(0, -1));
    if (currentPoints.length <= 1) {
      setIsDrawing(false);
    }
    fabricCanvas.renderAll();
  };

  // Get display name with number for duplicate room types
  const getRoomDisplayName = (roomType: string, existingRooms: TaggedRoom[]) => {
    const sameTypeRooms = existingRooms.filter(r => r.roomType === roomType);
    if (sameTypeRooms.length === 0) {
      return roomType;
    }
    return `${roomType} ${sameTypeRooms.length + 1}`;
  };

  const completeRoom = () => {
    if (!fabricCanvas || currentPoints.length < 3) {
      toast.error('A room needs at least 3 corners');
      return;
    }

    // Remove corner markers
    cornerMarkersRef.current.forEach(marker => {
      fabricCanvas.remove(marker);
    });
    cornerMarkersRef.current = [];

    const displayName = getRoomDisplayName(selectedRoomType, safeTaggedRooms);

    // CRITICAL: Convert canvas coordinates to original image pixel coordinates
    // Manual tagging uses canvas coordinates, but we need to store in original image coordinates
    // to match AI-detected rooms and ensure correct direction calculations
    const bounds = imageBoundsRef.current;
    if (!bounds || !bounds.originalWidth || !bounds.originalHeight) {
      console.error('⚠️ CRITICAL: Cannot convert manual room coordinates - image bounds not available');
      toast.error('Image not fully loaded. Please wait and try again.');
      return;
    }

    // Convert canvas coordinates to original image pixel coordinates
    // Reverse of: canvasCoord = (imageCoord / originalDimension) * scaledDimension + offset
    // So: imageCoord = (canvasCoord - offset) / scale
    const scaleX = bounds.width / bounds.originalWidth;
    const scaleY = bounds.height / bounds.originalHeight;
    
    const imageCoordinates = currentPoints.map((canvasPoint) => {
      // Remove offset first, then scale back to original dimensions
      const imageX = (canvasPoint.x - bounds.left) / scaleX;
      const imageY = (canvasPoint.y - bounds.top) / scaleY;
      
      // Validate converted coordinates
      if (isNaN(imageX) || isNaN(imageY) || !isFinite(imageX) || !isFinite(imageY)) {
        console.error('⚠️ Invalid coordinate conversion:', {
          canvas: canvasPoint,
          image: { x: imageX, y: imageY },
          bounds
        });
        return { x: 0, y: 0 }; // Fallback
      }
      
      return {
        x: Math.round(imageX),
        y: Math.round(imageY)
      };
    });

    console.log('🔄 Manual room coordinate conversion:', {
      roomType: displayName,
      canvasPoints: currentPoints.slice(0, 2), // Log first 2 points
      imagePoints: imageCoordinates.slice(0, 2),
      bounds: {
        canvas: { left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height },
        original: { width: bounds.originalWidth, height: bounds.originalHeight },
        scale: { x: scaleX, y: scaleY }
      }
    });

    const newRoom: TaggedRoom = {
      id: `room-${Date.now()}`,
      roomType: displayName,
      points: imageCoordinates, // Store in original image pixel coordinates
      color: ROOM_COLORS[selectedRoomType] || 'rgba(100, 100, 100, 0.3)',
    };

    addRoomToCanvas(newRoom);
    onRoomsChange([...safeTaggedRooms, newRoom]);
    
    setCurrentPoints([]);
    setIsDrawing(false);
    toast.success(`${displayName} added!`);
  };

  const handleDeleteSelected = () => {
    if (!fabricCanvas) return;
    
    const activeObjects = fabricCanvas.getActiveObjects();
    if (activeObjects.length === 0) {
      toast.error('No room selected');
      return;
    }

    const roomIdsToDelete: string[] = [];
    
    // First collect all room IDs and labels
    activeObjects.forEach((obj) => {
      const roomId = (obj as any).data?.roomId;
      if (roomId) {
        roomIdsToDelete.push(roomId);
      }
    });

    // Then remove objects from canvas
    activeObjects.forEach((obj) => {
      const label = (obj as any).data?.label;
      if (label) {
        fabricCanvas.remove(label);
      }
      fabricCanvas.remove(obj);
    });

    // Clear selection and update state immediately
    fabricCanvas.discardActiveObject();
    fabricCanvas.requestRenderAll();

    // Update rooms state synchronously
    if (roomIdsToDelete.length > 0) {
      const updatedRooms = safeTaggedRooms.filter(r => !roomIdsToDelete.includes(r.id));
      onRoomsChange(updatedRooms);
      toast.success('Room(s) deleted');
    }
  };

  const handleClearAll = () => {
    if (!fabricCanvas) return;
    
    const objectsToRemove = fabricCanvas.getObjects().filter(obj => obj.type !== 'image');
    objectsToRemove.forEach(obj => fabricCanvas.remove(obj));
    fabricCanvas.renderAll();
    
    clearCurrentDrawing();
    onRoomsChange([]);
    toast.success('All rooms cleared');
  };

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-muted/30">
        <div className="flex items-center gap-3">
          <Button
            variant={toolMode === 'select' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setToolMode('select')}
            className="gap-2"
          >
            <MousePointer2 className="w-4 h-4" />
            Select
          </Button>
          
          <Button
            variant={toolMode === 'draw' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setToolMode('draw')}
            className="gap-2"
          >
            <PenTool className="w-4 h-4" />
            Map Corners
          </Button>

          {toolMode === 'draw' && (
            <>
              <Select value={selectedRoomType} onValueChange={setSelectedRoomType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select room type" />
                </SelectTrigger>
                <SelectContent>
                  {ROOM_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-sm border" 
                          style={{ backgroundColor: ROOM_COLORS[type] }}
                        />
                        {type}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {currentPoints.length > 0 && (
                <div className="flex items-center gap-2 ml-2">
                  <span className="text-sm text-muted-foreground">
                    {currentPoints.length} corner{currentPoints.length !== 1 ? 's' : ''}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={undoLastPoint}
                    className="gap-1"
                  >
                    <Undo2 className="w-3 h-3" />
                    Undo
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={completeRoom}
                    disabled={currentPoints.length < 3}
                    className="gap-1"
                  >
                    <Check className="w-3 h-3" />
                    Complete Room
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (fabricCanvas) {
                onAIDetect(
                  imageBoundsRef.current?.originalWidth || 800, 
                  imageBoundsRef.current?.originalHeight || 600,
                  imageBoundsRef.current
                );
              }
            }}
            disabled={isAIDetecting}
            className="gap-2"
          >
            {isAIDetecting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {isAIDetecting ? 'Detecting...' : 'AI Detect Rooms'}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleDeleteSelected}
            className="gap-2 text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
          >
            Clear All
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div 
        ref={containerRef} 
        className={cn(
          "flex-1 relative overflow-hidden",
          toolMode === 'draw' && "cursor-crosshair"
        )}
      >
        <canvas ref={canvasRef} />
        
        {/* Room count badge */}
        <div className="absolute bottom-4 left-4 bg-card px-3 py-2 rounded-lg shadow-md border border-border">
          <span className="text-sm font-medium">
            {safeTaggedRooms.length} room{safeTaggedRooms.length !== 1 ? 's' : ''} tagged
          </span>
        </div>

        {/* AI Detecting overlay */}
        {isAIDetecting && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-background/80 flex items-center justify-center"
          >
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-lg font-medium">AI is analyzing your floor plan...</p>
              <p className="text-sm text-muted-foreground">This may take a few moments</p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Help text */}
      <div className="px-6 py-2 bg-muted/30 border-t border-border">
        <p className="text-sm text-muted-foreground">
          {toolMode === 'draw' 
            ? 'Click on each corner of a room to map its boundary. Complete with at least 3 corners.' 
            : 'Click on a room to select it. Use Delete to remove selected rooms.'}
        </p>
      </div>

      {/* Footer */}
      <div className="flex justify-between p-6 border-t border-border">
        <Button variant="outline" size="lg" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <Button 
          size="lg" 
          onClick={onNext} 
          disabled={safeTaggedRooms.length === 0}
          className="gap-2"
        >
          Next
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
