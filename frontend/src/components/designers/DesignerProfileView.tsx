import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Calendar, Star, MessageCircle, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { DesignerProfileStats } from './DesignerProfileStats';
import { DesignerProfileExpertise } from './DesignerProfileExpertise';
import { DesignerProfileLibrary } from './DesignerProfileLibrary';
import { DesignerProfileReviews } from './DesignerProfileReviews';
import { useToast } from '@/hooks/use-toast';
import { DesignerAPI, Token } from '@/lib/api';

export interface DesignerProfile {
  id: string;
  userId?: string;
  name: string;
  avatar?: string;
  location: string;
  joinedDate: Date;
  completedProjects: number;
  activeProjects: number;
  yearsOfExperience: number;
  designScore: number;
  totalReviews: number;
  expertise: string[];
  executedProjects: { id: string; thumbnail: string; title: string }[];
  renders: { id: string; thumbnail: string; title: string }[];
}

// Mock designer data for profile view
export const MOCK_DESIGNER_PROFILE: DesignerProfile = {
  id: '1',
  name: 'Rahul Mehra',
  avatar: '',
  location: 'Mumbai, Maharashtra',
  joinedDate: new Date('2019-03-15'),
  completedProjects: 85,
  activeProjects: 12,
  yearsOfExperience: 6,
  designScore: 4.7,
  totalReviews: 24,
  expertise: ['Modern', 'Minimalist', 'Contemporary', 'Scandinavian'],
  executedProjects: [
    { id: '1', thumbnail: '', title: 'Modern Living Room' },
    { id: '2', thumbnail: '', title: 'Minimalist Kitchen' },
    { id: '3', thumbnail: '', title: 'Contemporary Bedroom' },
    { id: '4', thumbnail: '', title: 'Scandinavian Office' },
    { id: '5', thumbnail: '', title: 'Industrial Loft' },
    { id: '6', thumbnail: '', title: 'Bohemian Study' },
  ],
  renders: [
    { id: '1', thumbnail: '', title: 'AI Render - Living Room' },
    { id: '2', thumbnail: '', title: 'AI Render - Bedroom' },
    { id: '3', thumbnail: '', title: 'AI Render - Kitchen' },
    { id: '4', thumbnail: '', title: 'AI Render - Bathroom' },
    { id: '5', thumbnail: '', title: 'AI Render - Office' },
    { id: '6', thumbnail: '', title: 'AI Render - Dining' },
  ],
};

interface DesignerProfileViewProps {
  designerId: string;
  onBack: () => void;
  onBook?: () => void;
}

export function DesignerProfileView({ designerId, onBack, onBook }: DesignerProfileViewProps) {
  const { toast } = useToast();
  const [designer, setDesigner] = useState<DesignerProfile | null>(null);
  const [executedProjects, setExecutedProjects] = useState<{ id: string; thumbnail: string; title: string }[]>([]);
  const [renders, setRenders] = useState<{ id: string; thumbnail: string; title: string }[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDesignerData = async () => {
      const token = Token.get();
      if (!token) {
        setError('Not authenticated');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch all data in parallel
        const [profileRes, projectsRes, rendersRes] = await Promise.all([
          DesignerAPI.getProfile(designerId, token).catch(() => null),
          DesignerAPI.getProjects(designerId, token).catch(() => null),
          DesignerAPI.getRenders(designerId, token).catch(() => null),
        ]);

        if (profileRes?.success && profileRes?.profile) {
          const profile = profileRes.profile;
          setDesigner({
            id: profile.id,
            userId: profile.userId || profile.id,
            name: profile.name,
            avatar: profile.avatar || undefined,
            location: profile.location,
            joinedDate: new Date(profile.joinedDate),
            completedProjects: profile.completedProjects,
            activeProjects: profile.activeProjects,
            yearsOfExperience: profile.yearsOfExperience,
            designScore: profile.designScore,
            totalReviews: profile.totalReviews,
            expertise: profile.expertise || [],
            executedProjects: [],
            renders: [],
          });
        } else {
          setError('Failed to load designer profile');
        }

        if (projectsRes?.success && projectsRes?.projects) {
          setExecutedProjects(projectsRes.projects);
        }

        if (rendersRes?.success && rendersRes?.renders) {
          setRenders(rendersRes.renders);
        }
      } catch (err: any) {
        console.error('Error fetching designer data:', err);
        setError(err.message || 'Failed to load designer data');
        toast({
          title: 'Error',
          description: 'Failed to load designer profile',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDesignerData();
  }, [designerId, toast]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleStartChat = () => {
    const targetId = (designerWithData as any)?.userId || designerWithData.id;
    if (!targetId) return;
    window.location.href = `/dashboard/messages?tab=chat&designerId=${targetId}`;
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error || !designer) {
    return (
      <div className="p-6 lg:p-8">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onBack}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back 
        </Button>
        <div className="text-center py-12">
          <p className="text-destructive">{error || 'Designer not found'}</p>
        </div>
      </div>
    );
  }

  // Update designer with fetched projects and renders
  const designerWithData: DesignerProfile = {
    ...designer,
    executedProjects,
    renders,
  };

  return (
    <div className="p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-7xl mx-auto"
      >
        {/* Back Button */}
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onBack}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-4 xl:col-span-3">
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm sticky top-6">
              <CardContent className="p-6">
                {/* Avatar */}
                <div className="flex flex-col items-center text-center mb-6">
                  <Avatar className="w-24 h-24 border-4 border-primary/20 mb-4">
                    <AvatarImage src={designerWithData.avatar} alt={designerWithData.name} />
                    <AvatarFallback className="bg-primary/10 text-primary text-2xl font-semibold">
                      {getInitials(designerWithData.name)}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="text-xl font-bold text-foreground">{designerWithData.name}</h2>
                  <Badge className="mt-2 bg-purple-500/10 text-purple-600 border-purple-500/20">
                    Interior Designer
                  </Badge>
                </div>

                {/* Location */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{designerWithData.location}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      Member since {designerWithData.joinedDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="mt-6 pt-6 border-t border-border/50">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Star className="w-5 h-5 text-warning fill-warning" />
                    <span className="text-2xl font-bold">{designerWithData.designScore.toFixed(1)}</span>
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    Based on {designerWithData.totalReviews} reviews
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3 mt-6">
                  <Button 
                    className="w-full"
                    onClick={onBook}
                  >
                    Book Consultation
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={handleStartChat}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Chat with Designer
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Main Content */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-6">
            {/* Stats Cards */}
            <DesignerProfileStats
              completedProjects={designerWithData.completedProjects}
              activeProjects={designerWithData.activeProjects}
              yearsOfExperience={designerWithData.yearsOfExperience}
              designScore={designerWithData.designScore}
            />

            {/* Design Expertise */}
            <DesignerProfileExpertise expertise={designerWithData.expertise} />

            {/* Design Library - Executed Projects */}
            <DesignerProfileLibrary
              title="My Executed Projects"
              items={designerWithData.executedProjects}
              type="executed"
            />

            {/* Design Library - Renders */}
            <DesignerProfileLibrary
              title="My Renders"
              items={designerWithData.renders}
              type="renders"
            />

            {/* Customer Reviews */}
            <DesignerProfileReviews 
              designerId={designerWithData.id}
              overallRating={designerWithData.designScore}
              totalReviews={designerWithData.totalReviews}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
