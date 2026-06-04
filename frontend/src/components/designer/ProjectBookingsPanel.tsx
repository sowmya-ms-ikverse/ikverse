import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  Calendar, 
  Clock, 
  User, 
  FileText, 
  CreditCard, 
  ChevronRight,
  Video,
  MapPin,
  Phone,
  CheckCircle,
  Timer
} from 'lucide-react';
import { ZoomJoinButton } from '@/components/bookings/ZoomMeeting';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { format, getDay } from 'date-fns';
import { 
  DesignerProject, 
  ConsultationBooking, 
  AvailabilitySlot,
} from '@/types/designer';
import { AvailabilityCalendar, DateAvailabilitySlot } from './AvailabilityCalendar';
import { useEffect } from 'react';

interface ProjectBookingsPanelProps {
  projects: DesignerProject[];
  consultations: ConsultationBooking[];
  availabilitySlots: AvailabilitySlot[];
  onManageAvailability?: () => void;
  fullWidth?: boolean;
  onRefresh?: () => void;
}

const BOQ_STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20', icon: Timer },
  sent: { label: 'Sent', color: 'bg-blue-500/10 text-blue-600 border-blue-500/20', icon: FileText },
  approved: { label: 'Approved', color: 'bg-green-500/10 text-green-600 border-green-500/20', icon: CheckCircle },
};

const PAYMENT_STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' },
  partial: { label: 'Partial', color: 'bg-blue-500/10 text-blue-600 border-blue-500/20' },
  completed: { label: 'Completed', color: 'bg-green-500/10 text-green-600 border-green-500/20' },
};

export function ProjectBookingsPanel({ 
  projects, 
  consultations, 
  availabilitySlots,
  onManageAvailability,
  fullWidth = false,
  onRefresh
}: ProjectBookingsPanelProps) {
  const [activeTab, setActiveTab] = useState('projects');
  
  // Convert backend availability slots to calendar format
  const [calendarSlots, setCalendarSlots] = useState<DateAvailabilitySlot[]>([]);

  // Update calendar slots when availabilitySlots prop changes
  useEffect(() => {
    const transformedSlots: DateAvailabilitySlot[] = availabilitySlots.map(slot => {
      // For recurring slots, use a placeholder date (will be matched by day of week)
      // For specific date slots, use the actual date from backend
      const slotDate = slot.isRecurring 
        ? new Date() // Placeholder for recurring - will match by dayOfWeek
        : (slot.date || new Date()); // Use actual date if available

      return {
        id: slot.id,
        date: slotDate,
        startTime: slot.startTime,
        endTime: slot.endTime,
        isRecurring: slot.isRecurring,
        recurringDayOfWeek: slot.dayOfWeek,
      };
    });
    setCalendarSlots(transformedSlots);
  }, [availabilitySlots]);

  const upcomingConsultations = consultations.filter(c => c.status === 'upcoming');

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary" />
          Project & Booking Management
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full grid grid-cols-3 h-10 mb-4">
            <TabsTrigger value="projects" className="text-xs gap-1">
              <Briefcase className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Projects</span>
            </TabsTrigger>
            <TabsTrigger value="consultations" className="text-xs gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Consultations</span>
            </TabsTrigger>
            <TabsTrigger value="availability" className="text-xs gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Availability</span>
            </TabsTrigger>
          </TabsList>

          {/* Projects Tab */}
          <TabsContent value="projects" className="mt-0 space-y-3">
            {projects.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No projects yet
              </div>
            ) : (
              projects.slice(0, 3).map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))
            )}
            {projects.length > 3 && (
              <Button variant="ghost" className="w-full" size="sm">
                View All Projects
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
          </TabsContent>

          {/* Consultations Tab */}
          <TabsContent value="consultations" className="mt-0 space-y-3">
            {upcomingConsultations.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No upcoming consultations
              </div>
            ) : (
              upcomingConsultations.map((consultation) => (
                <ConsultationCard key={consultation.id} consultation={consultation} />
              ))
            )}
          </TabsContent>

          {/* Availability Tab */}
          <TabsContent value="availability" className="mt-0">
            <AvailabilityCalendar 
              slots={calendarSlots}
              onSlotsChange={setCalendarSlots}
              onRefresh={onRefresh}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function ProjectCard({ project }: { project: DesignerProject }) {
  const boqConfig = BOQ_STATUS_CONFIG[project.boqStatus];
  const paymentConfig = PAYMENT_STATUS_CONFIG[project.paymentStatus];
  const paymentProgress = (project.amountPaid / project.totalAmount) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-xl border border-border/50 bg-muted/30 hover:border-primary/30 transition-colors"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-semibold text-foreground">{project.projectName}</h4>
          <p className="text-xs text-muted-foreground mt-0.5">{project.projectId}</p>
        </div>
        <Badge 
          variant="outline" 
          className={cn(
            "capitalize",
            project.status === 'active' && "bg-green-500/10 text-green-600 border-green-500/20",
            project.status === 'completed' && "bg-blue-500/10 text-blue-600 border-blue-500/20",
            project.status === 'on-hold' && "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
          )}
        >
          {project.status}
        </Badge>
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
        <User className="w-3.5 h-3.5" />
        <span>{project.customerName}</span>
        {project.customerPhone && (
          <>
            <span className="text-border">•</span>
            <Phone className="w-3.5 h-3.5" />
            <span>{project.customerPhone}</span>
          </>
        )}
      </div>

      {/* Progress */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-muted-foreground">Progress</span>
          <span className="text-foreground font-medium">{project.progress}%</span>
        </div>
        <Progress value={project.progress} className="h-1.5" />
      </div>

      <Separator className="my-3" />

      {/* Status Badges */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={cn("text-xs", boqConfig.color)}>
            <FileText className="w-3 h-3 mr-1" />
            BOQ: {boqConfig.label}
          </Badge>
          <Badge variant="outline" className={cn("text-xs", paymentConfig.color)}>
            <CreditCard className="w-3 h-3 mr-1" />
            {paymentConfig.label}
          </Badge>
        </div>
      </div>

      {/* Payment Progress */}
      {project.paymentStatus !== 'pending' && (
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">Payment</span>
            <span className="text-foreground">
              ₹{(project.amountPaid / 1000).toFixed(0)}K / ₹{(project.totalAmount / 1000).toFixed(0)}K
            </span>
          </div>
          <Progress value={paymentProgress} className="h-1.5" />
        </div>
      )}
    </motion.div>
  );
}

function ConsultationCard({ consultation }: { consultation: ConsultationBooking }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-xl border border-border/50 bg-muted/30 hover:border-primary/30 transition-colors"
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-semibold text-foreground">{consultation.customerName}</h4>
          {consultation.customerPhone && (
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
              <Phone className="w-3 h-3" />
              {consultation.customerPhone}
            </p>
          )}
        </div>
        <Badge 
          variant="outline" 
          className={cn(
            "capitalize",
            consultation.type === 'online' 
              ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
              : "bg-green-500/10 text-green-600 border-green-500/20"
          )}
        >
          {consultation.type === 'online' ? (
            <Video className="w-3 h-3 mr-1" />
          ) : (
            <MapPin className="w-3 h-3 mr-1" />
          )}
          {consultation.type}
        </Badge>
      </div>

      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
        <span className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {format(consultation.date, 'MMM d, yyyy')}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {consultation.time}
        </span>
        <span className="flex items-center gap-1">
          <Timer className="w-3.5 h-3.5" />
          {consultation.duration} min
        </span>
      </div>

      {consultation.notes && (
        <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg">
          {consultation.notes}
        </p>
      )}

      {/* Zoom Join Button for Designer (Host) */}
      {consultation.type === 'online' && consultation.status === 'upcoming' && (
        <div className="mt-3 pt-3 border-t border-border/50">
          <ZoomJoinButton
            joinUrl={consultation.zoomJoinUrl}
            startUrl={consultation.zoomStartUrl}
            className="w-full"
            isHost={true}
          />
        </div>
      )}
    </motion.div>
  );
}
