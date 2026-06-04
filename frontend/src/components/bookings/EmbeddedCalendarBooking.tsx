import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { format, addDays, isWeekend, isBefore, startOfDay } from 'date-fns';
import { ArrowLeft, Clock, Loader2, Calendar as CalendarIcon, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { BookingAPI, Token } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Professional } from './ProfessionalSelector';
import { ConsultationType } from '@/types/bookings';

interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isRecurring: boolean;
  isBooked?: boolean;
  displayTime?: string;
}

interface EmbeddedCalendarBookingProps {
  designer: Professional;
  consultationType: ConsultationType;
  onSuccess: () => void;
  onBack: () => void;
}

export function EmbeddedCalendarBooking({
  designer,
  consultationType,
  onSuccess,
  onBack,
}: EmbeddedCalendarBookingProps) {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const today = startOfDay(new Date());
  const maxDate = addDays(today, 30);

  const disabledDays = (date: Date) => {
    return isBefore(date, today) || isWeekend(date) || isBefore(maxDate, date);
  };

  // Memoized fetch function to prevent useEffect dependency issues
  const fetchAvailableSlots = useCallback(async (date: Date) => {
    const token = Token.get();
    if (!token) {
      toast({
        title: 'Error',
        description: 'Please login to continue',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoadingSlots(true);
      const dateStr = format(date, 'yyyy-MM-dd');
      const designerId = String(designer.expertId ?? designer.id);
      const response = await BookingAPI.getAvailableSlots(token, designerId, dateStr);

      if (response?.success && response?.slots && Array.isArray(response.slots)) {
        // Format slots with display time
        const now = new Date();
        const isToday = dateStr === format(now, 'yyyy-MM-dd');
        const currentMinutes = now.getHours() * 60 + now.getMinutes();

        const formattedSlots = response.slots
          .filter((slot: any) => {
            const timeText = String(slot.startTime || '').slice(0, 5);
            const [hh, mm] = timeText.split(':').map((n: string) => Number(n));
            if (Number.isNaN(hh) || Number.isNaN(mm)) return false;
            if (!isToday) return true;
            return hh * 60 + mm > currentMinutes;
          })
          .map((slot: any) => ({
            ...slot,
            displayTime: formatTime(slot.startTime),
          }));
        setAvailableSlots(formattedSlots);
        setSelectedTime(null);
      } else {
        setAvailableSlots([]);
        toast({
          title: 'No slots available',
          description: 'Please select a different date',
          variant: 'destructive',
        });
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
  }, [designer.expertId, designer.id, toast]);

  // Fetch available slots when date is selected
  useEffect(() => {
    if (selectedDate) {
      fetchAvailableSlots(selectedDate);
    } else {
      setAvailableSlots([]);
    }
  }, [selectedDate, fetchAvailableSlots]);

  const formatTime = (time24: string): string => {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${period}`;
  };

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime) {
      toast({
        title: 'Error',
        description: 'Please select both date and time',
        variant: 'destructive',
      });
      return;
    }

    const token = Token.get();
    if (!token) {
      toast({
        title: 'Error',
        description: 'Please login to complete booking',
        variant: 'destructive',
      });
      return;
    }

    try {
      setBookingInProgress(true);
      const dateStr = format(selectedDate, 'yyyy-MM-dd');

      const response = await BookingAPI.create(
        {
          designerId: designer.expertId ? parseInt(String(designer.expertId)) : parseInt(designer.id),
          consultationType,
          packageId: 1, // Default package - adjust as needed
          date: dateStr,
          time: selectedTime,
          meetingType: 'online',
        },
        token
      );

      if (response?.success) {
        setBookingSuccess(true);
        toast({
          title: 'Booking confirmed!',
          description: 'Your consultation has been scheduled successfully',
        });

        // Show success for 2 seconds, then callback
        setTimeout(() => {
          onSuccess();
        }, 2000);
      } else {
        toast({
          title: 'Booking failed',
          description: response?.message || 'Failed to create booking',
          variant: 'destructive',
        });
      }
    } catch (err: any) {
      console.error('Error creating booking:', err);
      const message = String(err?.message || '');
      if (message.toLowerCase().includes('already booked') && selectedDate) {
        setSelectedTime(null);
        await fetchAvailableSlots(selectedDate);
      }
      toast({
        title: 'Error',
        description: message || 'Failed to create booking',
        variant: 'destructive',
      });
    } finally {
      setBookingInProgress(false);
    }
  };

  if (bookingSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center justify-center py-20"
      >
        <div className="text-center max-w-md">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1 }}
            className="mb-4"
          >
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
          </motion.div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Booking Confirmed!</h2>
          <p className="text-muted-foreground">
            Your consultation with {designer.name} is scheduled for{' '}
            {selectedDate && format(selectedDate, 'EEEE, MMMM d')} at {selectedTime}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          disabled={bookingInProgress}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
      </div>

      {/* Designer Info Card */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
            <CalendarIcon className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Booking with</p>
            <h3 className="text-lg font-semibold text-foreground">{designer.name}</h3>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Select Date & Time</h2>
        <p className="text-muted-foreground">Choose your preferred date and time for the consultation</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Calendar Section */}
        <div className="flex justify-center">
          <div className="bg-card rounded-xl border border-border p-4 shadow-sm">
            <Calendar
              mode="single"
              selected={selectedDate || undefined}
              onSelect={(date) => date && setSelectedDate(date)}
              disabled={disabledDays}
              className="pointer-events-auto"
            />
            <div className="mt-4 p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground">
              <p>• Available weekdays only</p>
              <p>• Next 30 days</p>
            </div>
          </div>
        </div>

        {/* Time Slots Section */}
        <div>
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground mb-1">
              {selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : 'Select a date first'}
            </h3>
            {selectedTime && (
              <p className="text-xs text-muted-foreground">
                ✓ Selected: {selectedTime}
              </p>
            )}
          </div>

          {selectedDate ? (
            loadingSlots ? (
              <div className="h-48 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Loading available slots...</p>
                </div>
              </div>
            ) : availableSlots.length > 0 ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-2">
                  {availableSlots.map((slot) => (
                    <motion.button
                      key={slot.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        if (slot.isBooked) return;
                        setSelectedTime(slot.startTime);
                      }}
                      className={cn(
                        'p-3 rounded-lg border-2 transition-all text-sm font-medium',
                        slot.isBooked
                          ? 'border-amber-300 bg-amber-50 text-amber-700 cursor-not-allowed'
                          : selectedTime === slot.startTime
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border bg-card hover:border-primary/50 text-foreground'
                      )}
                      disabled={bookingInProgress || Boolean(slot.isBooked)}
                    >
                      <Clock className="w-3 h-3 inline mr-1" />
                      {slot.displayTime}
                      {slot.isBooked && <span className="ml-1 text-[10px] font-semibold uppercase">Booked</span>}
                    </motion.button>
                  ))}
                </div>

                {/* Booking Summary */}
                <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border">
                  <p className="text-xs text-muted-foreground mb-2">Booking Summary</p>
                  <div className="space-y-1 mb-4">
                    <p className="text-sm font-medium">
                      {selectedDate && format(selectedDate, 'EEEE, MMMM d')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Time: {selectedTime ? formatTime(selectedTime) : 'Not selected'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Duration: 30 minutes
                    </p>
                  </div>
                  <Button
                    onClick={handleBooking}
                    disabled={!selectedTime || bookingInProgress}
                    className="w-full"
                    size="lg"
                  >
                    {bookingInProgress ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Confirming...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Confirm Booking
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-center">
                <div>
                  <p className="text-muted-foreground mb-2">No slots available</p>
                  <p className="text-xs text-muted-foreground">
                    Please select a different date
                  </p>
                </div>
              </div>
            )
          ) : (
            <div className="h-48 flex items-center justify-center text-center bg-muted/30 rounded-lg border-2 border-dashed border-border">
              <p className="text-muted-foreground">Select a date to see available times</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
