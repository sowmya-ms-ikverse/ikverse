import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, History, CheckCircle, Loader2 } from 'lucide-react';
import { ConsultationType, Booking } from '@/types/bookings';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ConsultationTypeSelector } from './ConsultationTypeSelector';
import { BookingsList } from './BookingsList';
import { ProfessionalSelector, Professional } from './ProfessionalSelector';
import { EmbeddedCalendarBooking } from './EmbeddedCalendarBooking';
import { useToast } from '@/hooks/use-toast';
import { BookingAPI, Token } from '@/lib/api';

type BookingStep = 'select-type' | 'select-designer' | 'select-datetime' | 'confirmed';

type RescheduleSlot = {
  time: string;
  isBooked: boolean;
};

const getLocalTodayISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const mapCalcomItemsToBookings = (items: any[]): Booking[] => {
  return items.map((b: any) => {
    const startDate = b.start_time ? new Date(b.start_time) : null;
    const endDate = b.end_time ? new Date(b.end_time) : null;
    const now = Date.now();
    const startMs = startDate && !Number.isNaN(startDate.getTime()) ? startDate.getTime() : null;
    const endMs = endDate && !Number.isNaN(endDate.getTime()) ? endDate.getTime() : null;
    const inferredDurationMinutes = Number(b?.package?.duration) || 30;
    const inferredEndMs = startMs !== null ? startMs + inferredDurationMinutes * 60 * 1000 : null;
    const effectiveEndMs = endMs ?? inferredEndMs;
    const isPastByTime = effectiveEndMs !== null && effectiveEndMs < now;
    const rawStatus = String(b.status || '').toLowerCase();
    const derivedStatus =
      rawStatus === 'cancelled'
        ? 'cancelled'
        : rawStatus === 'completed'
          ? 'completed'
          : isPastByTime
            ? 'completed'
          : 'upcoming';

    return {
      id: String(b.cal_booking_uid),
      expertId: b.expert_id ?? undefined,
      expertType: b.expert_type ?? undefined,
      consultationType: b.event_type_slug?.toLowerCase().includes('vastu') ? 'vastu' : 'design',
      packageId: 'calcom-consultation',
      date: startDate || new Date(),
      time: startDate ? startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-',
      status: derivedStatus,
      notes: b.booker_name ? `Booked by ${b.booker_name}` : undefined,
      createdAt: startDate || new Date(),
      meetingType: 'online',
      package: b.package ? {
        id: b.package.id,
        type: b.package.type,
        duration: b.package.duration,
        price: Number(b.package.price),
        label: b.package.label,
        description: b.package.description,
      } : {
        id: 0,
        type: 'calcom',
        duration: 30,
        price: 0,
        label: 'Cal.com Consultation',
        description: 'Consultation scheduled via Cal.com',
      },
    };
  });
};

export function BookingsModule() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('new');
  const [bookingStep, setBookingStep] = useState<BookingStep>('select-type');
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleBooking, setRescheduleBooking] = useState<Booking | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState<string | null>(null);
  const [rescheduleSlots, setRescheduleSlots] = useState<RescheduleSlot[]>([]);
  const [loadingRescheduleSlots, setLoadingRescheduleSlots] = useState(false);
  const [slotValidationUnavailable, setSlotValidationUnavailable] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const closeRescheduleDialog = () => {
    setRescheduleOpen(false);
    setRescheduleBooking(null);
    setRescheduleSlots([]);
    setSlotValidationUnavailable(false);
  };

  const closeCancelDialog = () => {
    setCancelOpen(false);
    setBookingToCancel(null);
  };
  
  // Booking flow state
  const [selectedType, setSelectedType] = useState<ConsultationType | null>(null);
  const [selectedDesigner, setSelectedDesigner] = useState<Professional | null>(null);
  
  // Data state
  const [bookings, setBookings] = useState<Booking[]>([]);
  const upcomingBookings = bookings.filter(b => b.status === 'upcoming');
  const pastBookings = bookings.filter(b => b.status === 'completed' || b.status === 'cancelled');

  // Fetch bookings on mount
  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    const token = Token.get();
    if (!token) {
      setLoadingBookings(false);
      return;
    }

    try {
      setLoadingBookings(true);
      const response = await BookingAPI.getMyCalcomBookings(token);
      if (response?.success && Array.isArray(response?.items)) {
        const transformedBookings: Booking[] = mapCalcomItemsToBookings(response.items);
        setBookings(transformedBookings);
      }
    } catch (err: any) {
      console.error('Error fetching bookings:', err);
      toast({
        title: 'Error',
        description: 'Failed to load bookings',
        variant: 'destructive',
      });
    } finally {
      setLoadingBookings(false);
    }
  };

  const resetBookingFlow = () => {
    closeRescheduleDialog();
    closeCancelDialog();
    setBookingStep('select-type');
    setSelectedType(null);
    setSelectedDesigner(null);
  };

  const handleTypeSelect = (type: ConsultationType) => {
    setSelectedType(type);
    setBookingStep('select-designer');
  };

  const handleDesignerSelect = (designer: Professional) => {
    setSelectedDesigner(designer);
    setBookingStep('select-datetime');
  };

  const handleBookingSuccess = async () => {
    // Refresh bookings list
    await fetchBookings();
    setBookingStep('confirmed');
  };


  const handleStartNewBooking = () => {
    resetBookingFlow();
    setActiveTab('new');
  };

  const handleOpenReschedule = (booking: Booking) => {
    setRescheduleBooking(booking);
    setRescheduleDate(booking.date.toISOString().slice(0, 10));

    const hh = booking.date.getHours().toString().padStart(2, '0');
    const mm = booking.date.getMinutes().toString().padStart(2, '0');
    setRescheduleTime(`${hh}:${mm}`);
    setRescheduleSlots([]);
    setSlotValidationUnavailable(false);
    setRescheduleOpen(true);
  };

  const fetchRescheduleSlots = async (booking: Booking, date: string) => {
    const token = Token.get();
    if (!token) return;

    try {
      setLoadingRescheduleSlots(true);
      const response = booking.expertId
        ? await BookingAPI.getAvailableSlots(token, String(booking.expertId), date)
        : await BookingAPI.getAvailableSlotsByBooking(token, booking.id, date);
      const now = new Date();
      const isToday = date === getLocalTodayISO();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      const slots: RescheduleSlot[] = Array.isArray(response?.slots)
        ? response.slots
            .map((slot: any) => ({
              time: String(slot.startTime || '').slice(0, 5),
              isBooked: Boolean(slot?.isBooked),
            }))
            .filter((slot: RescheduleSlot) => /^\d{2}:\d{2}$/.test(slot.time))
            .filter((slot: RescheduleSlot) => {
              if (!isToday) return true;
              const [hh, mm] = slot.time.split(':').map((n) => Number(n));
              if (Number.isNaN(hh) || Number.isNaN(mm)) return false;
              return hh * 60 + mm > currentMinutes;
            })
        : [];
      setRescheduleSlots(slots);
      setSlotValidationUnavailable(false);

      if (!slots.some((slot) => slot.time === String(rescheduleTime || '') && !slot.isBooked)) {
        const firstAvailable = slots.find((slot) => !slot.isBooked);
        setRescheduleTime(firstAvailable?.time || null);
      }
    } catch (err) {
      setRescheduleSlots([]);
      setSlotValidationUnavailable(true);
      toast({
        title: 'Slot validation unavailable',
        description: 'Proceeding with manual time input for this booking.',
      });
    } finally {
      setLoadingRescheduleSlots(false);
    }
  };

  useEffect(() => {
    if (!rescheduleOpen || !rescheduleBooking || !rescheduleDate) return;
    fetchRescheduleSlots(rescheduleBooking, rescheduleDate);
  }, [rescheduleOpen, rescheduleBooking, rescheduleDate]);

  const handleConfirmReschedule = async () => {
        const todayIso = getLocalTodayISO();
        if (rescheduleDate < todayIso) {
          toast({
            title: 'Invalid date',
            description: 'Past dates are not allowed',
            variant: 'destructive',
          });
          return;
        }

    if (!rescheduleBooking || !rescheduleDate || !rescheduleTime) {
      toast({
        title: 'Missing details',
        description: 'Please select a new date and time',
        variant: 'destructive',
      });
      return;
    }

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
      setRescheduling(true);
      const response = await BookingAPI.reschedule(
        rescheduleBooking.id,
        {
          date: rescheduleDate,
          time: rescheduleTime,
          reason: 'User requested reschedule',
        },
        token,
      );

      if (!response?.success) {
        throw new Error(response?.message || 'Failed to reschedule booking');
      }

      await fetchBookings();
      closeRescheduleDialog();
      toast({
        title: 'Booking updated',
        description: 'Your booking has been rescheduled successfully.',
      });
    } catch (err: any) {
      toast({
        title: 'Reschedule failed',
        description: err?.message || 'Could not reschedule booking',
        variant: 'destructive',
      });
    } finally {
      setRescheduling(false);
    }
  };

  const handleCancelBooking = (booking: Booking) => {
    setBookingToCancel(booking);
    setCancelOpen(true);
  };

  const confirmCancelBooking = async () => {
    if (!bookingToCancel) return;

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
      setCancelling(true);
      await BookingAPI.cancel(bookingToCancel.id, token);
      await fetchBookings();
      closeCancelDialog();
      toast({ title: 'Booking cancelled', description: 'Your booking has been cancelled successfully.' });
    } catch (err: any) {
      toast({
        title: 'Cancel failed',
        description: err?.message || 'Could not cancel booking',
        variant: 'destructive',
      });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full"
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">Bookings</h1>
        <p className="text-muted-foreground">
          Schedule consultations with our design and Vastu experts
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => {
        closeRescheduleDialog();
        closeCancelDialog();
        setActiveTab(v);
        if (v === 'new') resetBookingFlow();
      }}>
        <TabsList className="grid w-full max-w-md grid-cols-3 mb-8">
          <TabsTrigger value="new" className="gap-2">
            <Plus className="w-4 h-4" />
            New Booking
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="gap-2">
            <Calendar className="w-4 h-4" />
            Upcoming
            {upcomingBookings.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-primary text-primary-foreground">
                {upcomingBookings.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="past" className="gap-2">
            <History className="w-4 h-4" />
            Past
          </TabsTrigger>
        </TabsList>

        {/* New Booking Tab */}
        <TabsContent value="new" className="mt-0">
          <AnimatePresence mode="wait">
            {bookingStep === 'select-type' && (
              <motion.div
                key="select-type"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <ConsultationTypeSelector onSelect={handleTypeSelect} />
              </motion.div>
            )}

            {bookingStep === 'select-designer' && selectedType && (
              <motion.div
                key="select-designer"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <ProfessionalSelector
                  consultationType={selectedType}
                  selectedProfessional={selectedDesigner as Professional | null}
                  onSelect={handleDesignerSelect}
                  onBack={() => setBookingStep('select-type')}
                />
              </motion.div>
            )}

            {bookingStep === 'select-datetime' && selectedType && selectedDesigner && (
              <motion.div
                key="select-datetime"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <EmbeddedCalendarBooking
                  designer={selectedDesigner as Professional}
                  consultationType={selectedType}
                  onSuccess={handleBookingSuccess}
                  onBack={() => setBookingStep('select-designer')}
                />
              </motion.div>
            )}

            {bookingStep === 'confirmed' && (
              <motion.div
                key="confirmed"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-16"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                  className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6"
                >
                  <CheckCircle className="w-10 h-10 text-green-500" />
                </motion.div>
                <h2 className="text-2xl font-semibold text-foreground mb-2">
                  Booking Confirmed!
                </h2>
                <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                  Your consultation has been successfully scheduled. Check your email for details.
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setActiveTab('upcoming')}
                    className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                  >
                    View My Bookings
                  </button>
                  <button
                    onClick={handleStartNewBooking}
                    className="px-6 py-2.5 rounded-lg border border-border text-foreground font-medium hover:bg-muted transition-colors"
                  >
                    Book Another
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </TabsContent>

        {/* Upcoming Bookings Tab */}
        <TabsContent value="upcoming" className="mt-0">
          {loadingBookings ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <BookingsList
              bookings={upcomingBookings}
              type="upcoming"
              onModify={handleOpenReschedule}
              onCancel={handleCancelBooking}
            />
          )}
        </TabsContent>

        {/* Past Bookings Tab */}
        <TabsContent value="past" className="mt-0">
          {loadingBookings ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <BookingsList bookings={pastBookings} type="past" />
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={rescheduleOpen} onOpenChange={(open) => {
        if (!open) {
          closeRescheduleDialog();
          return;
        }
        setRescheduleOpen(true);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modify Booking</DialogTitle>
            <DialogDescription>
              Choose a new date and time. Available slots are shown when expert mapping is present.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">Date</label>
              <input
                type="date"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={rescheduleDate}
                onChange={(e) => {
                  const value = e.target.value;
                  const todayIso = getLocalTodayISO();
                  setRescheduleDate(value < todayIso ? todayIso : value);
                }}
                min={getLocalTodayISO()}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">Available Slots</label>
              {loadingRescheduleSlots ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading slots...
                </div>
              ) : slotValidationUnavailable ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Slot validation is unavailable for this booking. Enter a time manually.</p>
                  <input
                    type="time"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={rescheduleTime || ''}
                    onChange={(e) => setRescheduleTime(e.target.value || null)}
                  />
                </div>
              ) : rescheduleSlots.length === 0 ? (
                <p className="text-sm text-muted-foreground">No available slots for selected date.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {rescheduleSlots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      onClick={() => {
                        if (slot.isBooked) return;
                        setRescheduleTime(slot.time);
                      }}
                      disabled={slot.isBooked}
                      className={`rounded-md border px-2 py-2 text-sm ${slot.isBooked ? 'border-amber-300 bg-amber-50 text-amber-700 cursor-not-allowed' : rescheduleTime === slot.time ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:bg-muted'}`}
                    >
                      {slot.time}
                      {slot.isBooked && <span className="ml-1 text-[10px] font-semibold uppercase">Booked</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeRescheduleDialog} disabled={rescheduling}>
              Cancel
            </Button>
            <Button onClick={handleConfirmReschedule} disabled={rescheduling || !rescheduleTime || (!slotValidationUnavailable && rescheduleSlots.length === 0)}>
              {rescheduling ? 'Updating...' : 'Update Booking'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Booking Confirmation Dialog */}
        <Dialog open={cancelOpen} onOpenChange={(open) => {
          if (!open) {
            closeCancelDialog();
            return;
          }
          setCancelOpen(true);
        }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Booking</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this booking? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-4">
            {bookingToCancel && (
              <div className="p-3 rounded-lg bg-muted/50 border border-border">
                <p className="text-sm font-medium text-foreground">
                  {bookingToCancel.consultationType === 'design' ? '🎨 Design' : '🔯 Vastu'} Consultation
                </p>
                <p className="text-xs text-muted-foreground">
                  {bookingToCancel.date.toLocaleDateString()} at {bookingToCancel.time}
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="outline" 
              onClick={closeCancelDialog} 
              disabled={cancelling}
            >
              Keep Booking
            </Button>
            <Button 
              variant="destructive" 
              onClick={confirmCancelBooking} 
              disabled={cancelling}
            >
              {cancelling ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Cancelling...
                </>
              ) : (
                'Cancel Booking'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
