import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday, getDay, isBefore } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { DesignerAvailabilityAPI, Token } from '@/lib/api';

export interface DateAvailabilitySlot {
  id: string;
  date: Date;
  startTime: string;
  endTime: string;
  isRecurring: boolean;
  recurringDayOfWeek?: number;
}

interface AvailabilityCalendarProps {
  slots: DateAvailabilitySlot[];
  onSlotsChange: (slots: DateAvailabilitySlot[]) => void;
  onRefresh?: () => void;
}

const TIME_OPTIONS = [
  '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30',
  '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'
];

const DAY_NAMES = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function AvailabilityCalendar({ slots, onSlotsChange, onRefresh }: AvailabilityCalendarProps) {
  const { toast } = useToast();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newSlot, setNewSlot] = useState({
    startTime: '10:00',
    endTime: '18:00',
    isRecurring: false,
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // Pad the beginning with empty slots to align with day of week
  const startPadding = getDay(monthStart);

  const getSlotsForDate = (date: Date): DateAvailabilitySlot[] => {
    return slots.filter(slot => {
      if (slot.isRecurring && slot.recurringDayOfWeek !== undefined) {
        return getDay(date) === slot.recurringDayOfWeek;
      }
      return isSameDay(slot.date, date);
    });
  };

  const handlePreviousMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setDialogOpen(true);
  };

  const handleAddSlot = async () => {
    if (!selectedDate) return;
    
    if (newSlot.startTime >= newSlot.endTime) {
      toast({
        title: "Invalid Time Range",
        description: "End time must be after start time.",
        variant: "destructive",
      });
      return;
    }

    const token = Token.get();
    if (!token) {
      toast({
        title: "Error",
        description: "Please login to manage availability",
        variant: "destructive",
      });
      return;
    }

    try {
      const payload: any = {
        startTime: newSlot.startTime,
        endTime: newSlot.endTime,
        isRecurring: newSlot.isRecurring,
      };

      if (newSlot.isRecurring) {
        payload.dayOfWeek = getDay(selectedDate);
      } else {
        payload.date = format(selectedDate, 'yyyy-MM-dd');
      }

      const response = await DesignerAvailabilityAPI.create(payload, token);
      
      if (response?.success) {
        const newAvailabilitySlot: DateAvailabilitySlot = {
          id: response.slot.id.toString(),
          date: selectedDate,
          startTime: newSlot.startTime,
          endTime: newSlot.endTime,
          isRecurring: newSlot.isRecurring,
          recurringDayOfWeek: newSlot.isRecurring ? getDay(selectedDate) : undefined,
        };

        onSlotsChange([...slots, newAvailabilitySlot]);
        
        toast({
          title: "Availability Added",
          description: newSlot.isRecurring 
            ? `Recurring availability set for every ${DAY_NAMES[getDay(selectedDate)]}`
            : `Availability set for ${format(selectedDate, 'MMM d, yyyy')}`,
        });

        setNewSlot({ startTime: '10:00', endTime: '18:00', isRecurring: false });
        setDialogOpen(false);
        onRefresh?.();
      }
    } catch (err: any) {
      console.error('Error adding availability:', err);
      toast({
        title: "Error",
        description: err.message || "Failed to add availability slot",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    const token = Token.get();
    if (!token) {
      toast({
        title: "Error",
        description: "Please login to manage availability",
        variant: "destructive",
      });
      return;
    }

    try {
      await DesignerAvailabilityAPI.delete(slotId, token);
      onSlotsChange(slots.filter(s => s.id !== slotId));
      toast({
        title: "Slot Removed",
        description: "Availability slot has been deleted.",
      });
      onRefresh?.();
    } catch (err: any) {
      console.error('Error deleting availability:', err);
      toast({
        title: "Error",
        description: err.message || "Failed to delete availability slot",
        variant: "destructive",
      });
    }
  };

  const selectedDateSlots = selectedDate ? getSlotsForDate(selectedDate) : [];

  return (
    <div className="space-y-3">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm text-foreground">
          {format(currentMonth, 'MMMM yyyy')}
        </h3>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handlePreviousMonth}>
            <ChevronLeft className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleNextMonth}>
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1">
        {DAY_NAMES.map((day, i) => (
          <div key={i} className="text-center text-[10px] font-medium text-muted-foreground py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {/* Empty cells for padding */}
        {Array.from({ length: startPadding }).map((_, i) => (
          <div key={`pad-${i}`} className="aspect-square" />
        ))}
        
        {/* Day cells */}
        {daysInMonth.map((day) => {
          const daySlots = getSlotsForDate(day);
          const hasSlots = daySlots.length > 0;
          const hasRecurring = daySlots.some(s => s.isRecurring);
          const isPast = isBefore(day, new Date()) && !isToday(day);
          
          return (
            <motion.button
              key={day.toISOString()}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleDateClick(day)}
              disabled={isPast}
              className={cn(
                "aspect-square rounded-lg border text-xs relative flex flex-col items-center justify-center gap-1 transition-all",
                "hover:border-primary/50 hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary/20",
                isToday(day) && "border-2 border-primary bg-primary/10 font-semibold shadow-sm",
                hasSlots && !isToday(day) && "bg-primary/5 border-primary/30 border-2",
                !hasSlots && !isToday(day) && "border-border bg-card hover:bg-muted/50",
                !isSameMonth(day, currentMonth) && "opacity-30",
                isPast && "opacity-40 cursor-not-allowed"
              )}
            >
              <span className={cn(
                "text-[12px] font-medium",
                isToday(day) && "text-primary",
                hasSlots && !isToday(day) && "text-primary",
                !hasSlots && !isToday(day) && "text-foreground",
                isPast && "text-muted-foreground"
              )}>
                {format(day, 'd')}
              </span>
              
              {hasSlots && (
                <div className="flex items-center gap-0.5">
                  {hasRecurring && (
                    <div className="w-1.5 h-1.5 rounded-full bg-accent border border-accent-foreground/20" title="Recurring" />
                  )}
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" title="Available" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 text-[10px] text-muted-foreground pt-1">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-accent" />
          <span>Recurring</span>
        </div>
      </div>

      {/* Slot Management Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              {selectedDate && format(selectedDate, 'EEEE, MMMM d, yyyy')}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Existing Slots */}
            {selectedDateSlots.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Current Availability</Label>
                <div className="space-y-2">
                  {selectedDateSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50 border border-border/50"
                    >
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">
                          {slot.startTime} - {slot.endTime}
                        </Badge>
                        {slot.isRecurring && (
                          <Badge variant="outline" className="text-xs bg-accent/10 text-accent border-accent/20">
                            Recurring
                          </Badge>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDeleteSlot(slot.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add New Slot */}
            <div className="space-y-4 pt-2">
              <Label className="text-sm font-medium">Add New Slot</Label>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Start Time</Label>
                  <Select value={newSlot.startTime} onValueChange={(v) => setNewSlot(s => ({ ...s, startTime: v }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_OPTIONS.map((time) => (
                        <SelectItem key={time} value={time}>{time}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">End Time</Label>
                  <Select value={newSlot.endTime} onValueChange={(v) => setNewSlot(s => ({ ...s, endTime: v }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_OPTIONS.map((time) => (
                        <SelectItem key={time} value={time}>{time}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border/50">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">Repeat Weekly</Label>
                  <p className="text-xs text-muted-foreground">
                    {selectedDate && `Every ${format(selectedDate, 'EEEE')}`}
                  </p>
                </div>
                <Switch
                  checked={newSlot.isRecurring}
                  onCheckedChange={(v) => setNewSlot(s => ({ ...s, isRecurring: v }))}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Close
            </Button>
            <Button onClick={handleAddSlot}>
              <Plus className="w-4 h-4 mr-1" />
              Add Slot
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
