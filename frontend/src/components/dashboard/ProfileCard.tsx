import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Home, Calendar, Clock, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { UserProfile, USER_ROLE_LABELS, USER_ROLE_COLORS, UpcomingMeeting } from '@/types/dashboard';
import { format } from 'date-fns';

interface ProfileCardProps {
  user?: UserProfile;
  upcomingMeetings?: UpcomingMeeting[];
  onEditProfile?: () => void;
}

// Mock data for fallback
const MOCK_USER: UserProfile = {
  id: '1',
  name: 'Priya Sharma',
  email: 'priya@example.com',
  phone: '+91 98765 43210',
  location: 'Mumbai, Maharashtra',
  avatar: '',
  role: 'homeowner',
  joinedDate: new Date('2024-01-15'),
};

const MOCK_MEETINGS: UpcomingMeeting[] = [
  {
    id: '1',
    title: 'Design Consultation',
    date: new Date(2024, 11, 22),
    time: '10:00 AM',
    with: 'Rahul Designer',
    type: 'consultation',
  },
  {
    id: '2',
    title: 'Site Visit',
    date: new Date(2024, 11, 24),
    time: '3:00 PM',
    with: 'Project Manager',
    type: 'site-visit',
  },
];

export function ProfileCard({ 
  user, 
  upcomingMeetings = MOCK_MEETINGS, 
  onEditProfile 
}: ProfileCardProps) {
  // Use the user data passed in, or fall back to mock
  const displayUser: UserProfile = user || MOCK_USER;
  const displayMeetings = upcomingMeetings && upcomingMeetings.length > 0 ? upcomingMeetings : MOCK_MEETINGS;
  
  const initials = displayUser.name.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardContent className="p-6">
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="relative group"
          >
            <Avatar className="w-28 h-28 border-4 border-primary/20 shadow-lg">
              <AvatarImage src={displayUser.avatar} alt={displayUser.name} />
              <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
          </motion.div>
          
          <h2 className="mt-4 text-xl font-bold text-foreground">{displayUser.name}</h2>
          
          {displayUser.location && (
            <div className="flex items-center gap-1.5 mt-2 text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">{displayUser.location}</span>
            </div>
          )}

          {/* User Role Badge */}
          <Badge 
            variant="outline" 
            className={cn("mt-3 flex items-center gap-1.5", USER_ROLE_COLORS[displayUser.role])}
          >
            <Home className="w-3 h-3" />
            {USER_ROLE_LABELS[displayUser.role]}
          </Badge>
        </div>

        {/* Contact Info */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-sm">
            <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="text-foreground truncate">{displayUser.phone}</span>
          </div>
          <div className="flex items-center gap-3 text-sm min-w-0">
            <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="text-foreground truncate min-w-0">{displayUser.email}</span>
          </div>
        </div>

        <Separator className="mb-6" />

        {/* Upcoming Meetings */}
        <div>
          <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-primary" />
            Upcoming Meetings
          </h3>
          {displayMeetings.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming meetings</p>
          ) : (
            <div className="space-y-3">
              {displayMeetings.slice(0, 2).map((meeting) => (
                <div 
                  key={meeting.id} 
                  className="p-3 rounded-lg bg-muted/50 border border-border/30"
                >
                  <p className="font-medium text-sm text-foreground">{meeting.title}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(meeting.date, 'MMM d')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {meeting.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {meeting.with}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Edit Profile Button */}
        {onEditProfile && (
          <Button 
            variant="ghost" 
            onClick={onEditProfile} 
            className="w-full mt-6"
          >
            Edit Profile
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
