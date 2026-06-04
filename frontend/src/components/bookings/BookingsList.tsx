import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Calendar, Clock, Video, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { Booking, DESIGN_PACKAGES, VASTU_PACKAGES, BookingStatus, ConsultationType } from '@/types/bookings';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ZoomJoinButton } from './ZoomMeeting';

interface BookingsListProps {
  bookings: Booking[];
  type: 'upcoming' | 'past';
  onViewDetails?: (booking: Booking) => void;
  onModify?: (booking: Booking) => void;
  onCancel?: (booking: Booking) => void;
}

export function BookingsList({ bookings, type, onViewDetails, onModify, onCancel }: BookingsListProps) {

  const getPackageDetails = (booking: Booking) => {
    // Use package data from backend if available
    if (booking.package) {
      return {
        id: booking.package.id.toString(),
        type: booking.package.type as ConsultationType,
        duration: booking.package.duration,
        price: booking.package.price,
        label: booking.package.label,
        description: booking.package.description,
      };
    }
    // Fallback to hardcoded packages if backend package not available
    const packages = booking.consultationType === 'design' ? DESIGN_PACKAGES : VASTU_PACKAGES;
    return packages.find(p => p.id === booking.packageId);
  };

  const getStatusIcon = (status: BookingStatus) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-destructive" />;
      default:
        return <Video className="w-4 h-4 text-primary" />;
    }
  };

  const getStatusLabel = (status: BookingStatus) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return 'Scheduled';
    }
  };

  if (bookings.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">
          No {type} bookings
        </h3>
        <p className="text-sm text-muted-foreground">
          {type === 'upcoming' 
            ? "You don't have any upcoming consultations scheduled."
            : "You haven't completed any consultations yet."
          }
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking, index) => {
        const pkg = getPackageDetails(booking);
        if (!pkg) return null;

        return (
          <motion.div
            key={booking.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className={cn(
              "p-5 rounded-xl border bg-card",
              type === 'upcoming' ? "border-primary/20" : "border-border"
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={cn(
                    "px-2.5 py-1 rounded-full text-xs font-medium",
                    booking.consultationType === 'design'
                      ? "bg-primary/10 text-primary"
                      : "bg-accent/10 text-accent-foreground"
                  )}>
                    {booking.consultationType === 'design' ? 'Design' : 'Vastu'}
                  </span>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    {getStatusIcon(booking.status)}
                    <span>{getStatusLabel(booking.status)}</span>
                  </div>
                </div>

                <h3 className="font-semibold text-foreground mb-2">{pkg.label}</h3>

                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(booking.date), 'EEE, MMM d, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>{booking.time}</span>
                  </div>
                </div>

                {booking.notes && (
                  <p className="mt-3 text-sm text-muted-foreground italic">
                    "{booking.notes}"
                  </p>
                )}
              </div>

              <div className="text-right">
                <p className="font-bold text-foreground mb-2">
                  {pkg.price === 0 ? 'Free' : `₹${pkg.price.toLocaleString()}`}
                </p>
                {type === 'upcoming' && booking.meetingType === 'online' && (
                  <ZoomJoinButton
                    joinUrl={booking.zoomJoinUrl}
                    startUrl={booking.zoomStartUrl}
                    className="w-full"
                    isHost={false}
                  />
                )}
                {type === 'upcoming' && onModify && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 w-full"
                    onClick={() => onModify(booking)}
                  >
                    Modify
                  </Button>
                )}
                {type === 'upcoming' && onCancel && (
                  <Button
                    variant="destructive"
                    size="sm"
                    className="mt-2 w-full"
                    onClick={() => onCancel(booking)}
                  >
                    Cancel Booking
                  </Button>
                )}
                {type === 'past' && onViewDetails && (
                  <Button variant="ghost" size="sm" onClick={() => onViewDetails(booking)}>
                    View Details
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}

    </div>
  );
}
