import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ProjectBookingsPanel } from '@/components/designer/ProjectBookingsPanel';
import { BookingAPI, DesignerAvailabilityAPI, Token } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import type { DesignerProject, ConsultationBooking, AvailabilitySlot } from '@/types/designer';

export function DesignerBookingsModule() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [designerProjects, setDesignerProjects] = useState<DesignerProject[]>([]);
  const [consultations, setConsultations] = useState<ConsultationBooking[]>([]);
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = Token.get();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      await Promise.all([
        fetchConsultations(token),
        fetchAvailability(token),
        // Projects would be fetched from ProjectAPI - keeping mock for now
      ]);
    } catch (err: any) {
      console.error('Error fetching data:', err);
      toast({
        title: 'Error',
        description: 'Failed to load booking data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchConsultations = async (token: string) => {
    try {
      const response = await BookingAPI.getDesignerBookings(token);
      if (response?.success && response?.bookings) {
        // Transform backend bookings to frontend format
        const transformedConsultations: ConsultationBooking[] = response.bookings.map((b: any) => ({
          id: b.id.toString(),
          customerName: b.user?.name || 'Unknown',
          customerPhone: b.user?.phone || undefined,
          date: new Date(b.date),
          time: b.time,
          duration: b.duration || 30,
          type: b.meetingType === 'in-person' ? 'in-person' : 'online',
          status: b.status === 'scheduled' ? 'upcoming' : b.status,
          notes: b.notes || undefined,
          zoomMeetingId: b.zoomMeetingId,
          zoomJoinUrl: b.zoomJoinUrl,
          zoomStartUrl: b.zoomStartUrl, // Host start URL for designer
          zoomPassword: b.zoomPassword,
        }));
        setConsultations(transformedConsultations);
      }
    } catch (err: any) {
      console.error('Error fetching consultations:', err);
      throw err;
    }
  };

  const fetchAvailability = async (token: string) => {
    try {
      const response = await DesignerAvailabilityAPI.getAll(token);
      if (response?.success && response?.slots) {
        // Transform backend slots to frontend format
        const transformedSlots: AvailabilitySlot[] = response.slots.map((s: any) => ({
          id: s.id.toString(),
          dayOfWeek: s.dayOfWeek !== null && s.dayOfWeek !== undefined 
            ? s.dayOfWeek 
            : (s.date ? new Date(s.date).getDay() : undefined),
          startTime: s.startTime,
          endTime: s.endTime,
          isRecurring: s.isRecurring || false,
          date: s.date ? new Date(s.date) : undefined,
        }));
        setAvailabilitySlots(transformedSlots);
      }
    } catch (err: any) {
      console.error('Error fetching availability:', err);
      throw err;
    }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-full flex items-center justify-center"
      >
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Loading booking data...</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full"
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">Project & Booking Management</h1>
        <p className="text-muted-foreground">
          Track your projects, manage consultations, and set your availability
        </p>
      </div>

      {/* Full-width Project Bookings Panel */}
      <ProjectBookingsPanel
        projects={designerProjects}
        consultations={consultations}
        availabilitySlots={availabilitySlots}
        fullWidth
        onRefresh={fetchData}
      />
    </motion.div>
  );
}
