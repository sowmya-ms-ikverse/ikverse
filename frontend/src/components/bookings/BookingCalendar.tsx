import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format, addDays, isWeekend, isBefore, startOfDay } from 'date-fns';
import { ArrowLeft, Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { BookingAPI, Token } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface ConsultationPackage {
  id: number;
  type: string;
  duration: number;
  price: number;
  label: string;
  description: string;
}

interface BookingCalendarProps {
  designerId: number;
  selectedPackage: ConsultationPackage;
  selectedDate: Date | null;
  selectedTime: string | null;
  onDateSelect: (date: Date) => void;
  onTimeSelect: (time: string) => void;
  onBack: () => void;
  onConfirm: () => void;
  loading?: boolean;
}

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isRecurring: boolean;
  isBooked?: boolean;
  displayTime?: string;
}

export function BookingCalendar({
  designerId,
  selectedPackage,
  selectedDate,
  selectedTime,
  onDateSelect,
  onTimeSelect,
  onBack,
  onConfirm,
  loading: confirmLoading = false,
}: BookingCalendarProps) {
  const { toast } = useToast();
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const today = startOfDay(new Date());
  const maxDate = addDays(today, 30);

  const disabledDays = (date: Date) => {
    return isBefore(date, today) || isWeekend(date) || isBefore(maxDate, date);
  };

  // Fetch available slots when date is selected
  useEffect(() => {
    if (selectedDate && designerId) {
      fetchAvailableSlots(selectedDate);
    } else {
      setAvailableSlots([]);
    }
  }, [selectedDate, designerId]);

  const fetchAvailableSlots = async (date: Date) => {
    const token = Token.get();
    if (!token) return;

    try {
      setLoadingSlots(true);
      const dateStr = format(date, 'yyyy-MM-dd');
      const response = await BookingAPI.getAvailableSlots(token, designerId.toString(), dateStr);
      
      if (response?.success && response?.slots) {
        // Convert 24-hour format to 12-hour format for display
        const formattedSlots = response.slots.map((slot: any) => ({
          ...slot,
          displayTime: formatTime(slot.startTime),
        }));
        setAvailableSlots(formattedSlots);
      } else {
        setAvailableSlots([]);
      }
    } catch (err: any) {
      console.error('Error fetching available slots:', err);
      toast({
        title: 'Error',
        description: 'Failed to load available time slots',
        variant: 'destructive',
      });
      setAvailableSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const formatTime = (time24: string): string => {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${period}`;
  };

  const convertTo24Hour = (time12: string): string => {
    const [time, period] = time12.split(' ');
    const [hours, minutes] = time.split(':');
    let hour = parseInt(hours, 10);
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
    return `${hour.toString().padStart(2, '0')}:${minutes}`;
  };

  const handleTimeSelect = (slot: TimeSlot) => {
    if (slot.isBooked) return;
    onTimeSelect(slot.startTime);
  };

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

      {/* Selected Package Summary */}
      <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Selected Package</p>
            <p className="font-semibold text-foreground">{selectedPackage.label}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              {selectedPackage.duration} min
            </div>
            <p className="font-bold text-primary">
              {Number(selectedPackage.price) === 0 ? 'Free' : `₹${Number(selectedPackage.price).toLocaleString()}`}
            </p>
          </div>
        </div>
      </div>

      <div className="text-center mb-6">
        <h2 className="text-xl font-semibold text-foreground mb-1">
          Select Date & Time
        </h2>
        <p className="text-sm text-muted-foreground">
          Choose your preferred date and time slot
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Calendar */}
        <div className="flex justify-center">
          <div className="bg-card rounded-xl border border-border p-4">
            <Calendar
              mode="single"
              selected={selectedDate || undefined}
              onSelect={(date) => date && onDateSelect(date)}
              disabled={disabledDays}
              className="pointer-events-auto"
            />
          </div>
        </div>

        {/* Time Slots */}
        <div>
          <div className="mb-4">
            <h3 className="text-sm font-medium text-foreground mb-1">
              {selectedDate ? format(selectedDate, 'EEEE, MMMM d') : 'Select a date first'}
            </h3>
            {selectedTime && (
              <p className="text-xs text-muted-foreground">
                Selected: {selectedTime.includes(':') && !selectedTime.includes(' ') 
                  ? formatTime(selectedTime) 
                  : selectedTime}
              </p>
            )}
          </div>
          
          {selectedDate ? (
            loadingSlots ? (
              <div className="h-48 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
              </div>
            ) : availableSlots.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                No available time slots for this date
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                {availableSlots.map((slot) => {
                  const displayTime = slot.displayTime || formatTime(slot.startTime);
                  const isSelected = !slot.isBooked && selectedTime === slot.startTime;
                  
                  return (
                    <button
                      key={slot.id}
                      onClick={() => handleTimeSelect(slot)}
                      disabled={Boolean(slot.isBooked)}
                      className={cn(
                        "py-2.5 px-3 rounded-lg text-sm font-medium transition-all",
                        "focus:outline-none focus:ring-2 focus:ring-primary/50",
                        slot.isBooked
                          ? "bg-amber-50 border border-amber-300 text-amber-700 cursor-not-allowed"
                          : isSelected
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "bg-card border border-border hover:border-primary/50 text-foreground"
                      )}
                    >
                      {displayTime}
                      {slot.isBooked && <span className="ml-1 text-[10px] font-semibold uppercase">Booked</span>}
                    </button>
                  );
                })}
              </div>
            )
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
              Please select a date to view available time slots
            </div>
          )}
        </div>
      </div>

      {/* Confirm Button */}
      <div className="flex justify-center pt-6">
        <Button
          size="lg"
          disabled={!selectedDate || !selectedTime || confirmLoading}
          onClick={onConfirm}
          className="px-12"
        >
          {confirmLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            Number(selectedPackage.price) === 0 
              ? 'Confirm Booking' 
              : `Pay ₹${Number(selectedPackage.price).toLocaleString()} & Book`
          )}
        </Button>
      </div>
    </div>
  );
}
