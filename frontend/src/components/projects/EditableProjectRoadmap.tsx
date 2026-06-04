import { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Clock, Edit2, Users, Factory } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ProjectAPI, Token } from '@/lib/api';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface SubStage {
  id: string;
  name: string;
  status: 'completed' | 'current' | 'pending';
}

interface RoadmapStage {
  id: string;
  name: string;
  status: 'completed' | 'current' | 'upcoming';
  subStages: SubStage[];
}

interface FactorySubStage {
  id: string;
  name: string;
  status: 'pending' | 'current' | 'completed';
}

interface FactoryStage {
  id: string;
  name: string;
  status: 'pending' | 'in_progress' | 'completed';
  substages: FactorySubStage[];
}

const ROADMAP_TEMPLATE: { id: string; name: string; subStages: { id: string; name: string }[] }[] = [
  { 
    id: 'design', 
    name: 'Design & Planning',
    subStages: [
      { id: 'site-visit', name: 'Site Visit' },
      { id: 'measurements', name: 'Measurements' },
      { id: '3d-design', name: '3D Design' },
      { id: 'boq-approval', name: 'BOQ Approval' },
      { id: 'design-finalization', name: 'Design Finalization' },
    ]
  },
  { 
    id: 'production', 
    name: 'Production',
    subStages: [
      { id: 'material-procurement', name: 'Material Procurement' },
      { id: 'factory-assignment', name: 'Factory Assignment' },
      { id: 'manufacturing', name: 'Manufacturing' },
      { id: 'quality-check', name: 'Quality Check' },
      { id: 'dispatch', name: 'Dispatch' },
    ]
  },
  { 
    id: 'execution', 
    name: 'Execution',
    subStages: [
      { id: 'site-preparation', name: 'Site Preparation' },
      { id: 'installation', name: 'Installation' },
      { id: 'electrical-work', name: 'Electrical Work' },
      { id: 'finishing', name: 'Finishing' },
    ]
  },
  { 
    id: 'handover', 
    name: 'Handover',
    subStages: [
      { id: 'final-inspection', name: 'Final Inspection' },
      { id: 'snag-list', name: 'Snag List Resolution' },
      { id: 'handover-sign-off', name: 'Handover Sign-off' },
    ]
  },
  { 
    id: 'post-handover', 
    name: 'Post-Handover',
    subStages: [
      { id: 'warranty-activation', name: 'Warranty Activation' },
      { id: 'feedback', name: 'Customer Feedback' },
      { id: 'support', name: 'Ongoing Support' },
    ]
  },
];

interface EditableProjectRoadmapProps {
  projectId: string;
  isEditable?: boolean;
  initialProgress?: number;
}

export const EditableProjectRoadmap = ({ 
  projectId, 
  isEditable = false,
  initialProgress = 0 
}: EditableProjectRoadmapProps) => {
  const [stages, setStages] = useState<RoadmapStage[]>([]);
  const [activeTab, setActiveTab] = useState<'homeowner' | 'factory'>('homeowner');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStages, setEditingStages] = useState<RoadmapStage[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [factoryStages, setFactoryStages] = useState<FactoryStage[]>([]);
  const [factoryLoading, setFactoryLoading] = useState(false);
  const [factoryFetched, setFactoryFetched] = useState(false);
  const [factoryError, setFactoryError] = useState<string | null>(null);

  const extractFactoryRoadmap = (data: any): any[] => {
    if (!data) return [];
    if (Array.isArray(data.roadmap)) return data.roadmap;
    if (Array.isArray(data.factoryRoadmap)) return data.factoryRoadmap;
    if (Array.isArray(data.factory_roadmap)) return data.factory_roadmap;
    if (Array.isArray(data.roadmapStages)) return data.roadmapStages;
    if (Array.isArray(data.factory?.roadmap)) return data.factory.roadmap;
    return [];
  };

  // Fetch roadmap from backend
  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        setLoading(true);
        const token = Token.get();
        if (!token) {
          setLoading(false);
          return;
        }

        const response = await ProjectAPI.getProjectRoadmap(projectId, token);
        if (response.success && response.roadmap) {
          // Transform backend data to frontend format
          const transformedStages: RoadmapStage[] = response.roadmap.map((stage: any) => ({
            id: stage.id,
            name: stage.name,
            status: stage.status as 'completed' | 'current' | 'upcoming',
            subStages: stage.subStages.map((sub: any) => ({
              id: sub.id,
              name: sub.name,
              status: sub.status as 'completed' | 'current' | 'pending',
            })),
          }));
          setStages(transformedStages);
        } else {
          // Fallback to template if no roadmap exists
          initializeFromTemplate();
        }
      } catch (error: any) {
        console.error('Error fetching roadmap:', error);
        // Fallback to template on error
        initializeFromTemplate();
      } finally {
        setLoading(false);
      }
    };

    const initializeFromTemplate = () => {
      // Calculate completed sub-stages based on progress
      const totalSubStages = ROADMAP_TEMPLATE.reduce((acc, stage) => acc + stage.subStages.length, 0);
      const completedCount = Math.floor((initialProgress / 100) * totalSubStages);
      
      let counter = 0;
      const initialStages: RoadmapStage[] = ROADMAP_TEMPLATE.map((stage) => {
        const subStages = stage.subStages.map(sub => {
          let status: 'completed' | 'current' | 'pending' = 'pending';
          if (counter < completedCount) {
            status = 'completed';
          } else if (counter === completedCount) {
            status = 'current';
          }
          counter++;
          return { id: sub.id, name: sub.name, status };
        });
        
        // Determine stage status
        const allCompleted = subStages.every(s => s.status === 'completed');
        const hasProgress = subStages.some(s => s.status === 'completed' || s.status === 'current');
        
        return {
          id: stage.id,
          name: stage.name,
          status: allCompleted ? 'completed' : hasProgress ? 'current' : 'upcoming' as const,
          subStages,
        };
      });
      
      setStages(initialStages);
    };

    fetchRoadmap();
  }, [projectId, initialProgress]);

  useEffect(() => {
    setFactoryStages([]);
    setFactoryFetched(false);
    setFactoryError(null);
  }, [projectId]);

  const handleOpenEditor = () => {
    setEditingStages(JSON.parse(JSON.stringify(stages)));
    setIsDialogOpen(true);
  };

  const toggleSubStageStatus = (stageIndex: number, subStageIndex: number) => {
    setEditingStages(prev => {
      const updated = JSON.parse(JSON.stringify(prev));
      const subStage = updated[stageIndex].subStages[subStageIndex];
      
      // Cycle through statuses: pending -> current -> completed -> pending
      if (subStage.status === 'pending') {
        subStage.status = 'current';
      } else if (subStage.status === 'current') {
        subStage.status = 'completed';
      } else {
        subStage.status = 'pending';
      }
      
      // Update parent stage status based on sub-stages
      updateStageStatus(updated);
      
      return updated;
    });
  };

  const updateStageStatus = (stagesToUpdate: RoadmapStage[]) => {
    stagesToUpdate.forEach((stage, index) => {
      const allCompleted = stage.subStages.every(s => s.status === 'completed');
      const hasAnyProgress = stage.subStages.some(s => s.status === 'completed' || s.status === 'current');
      
      if (allCompleted) {
        stage.status = 'completed';
      } else if (hasAnyProgress) {
        stage.status = 'current';
      } else {
        // Check if previous stage is completed
        if (index > 0 && stagesToUpdate[index - 1].status === 'completed') {
          stage.status = 'current';
        } else if (index === 0) {
          stage.status = 'current';
        } else {
          stage.status = 'upcoming';
        }
      }
    });
  };

  useEffect(() => {
    const fetchFactoryRoadmap = async () => {
      if (factoryFetched || factoryLoading) return;
      try {
        setFactoryLoading(true);
        setFactoryError(null);
        const token = Token.get();
        if (!token) {
          setFactoryLoading(false);
          setFactoryFetched(true);
          return;
        }

        const response = await ProjectAPI.getById(projectId, token);
        let roadmap = extractFactoryRoadmap(response?.project ?? response?.data ?? response);

        // Fallback: fetch all projects and try to match
        if (!roadmap?.length) {
          const listRes = await ProjectAPI.getAll(token);
          const projects = listRes?.projects || [];
          const match = projects.find((p: any) => String(p.id) === String(projectId) || p.projectId === (response?.project?.projectId || response?.projectId));
          roadmap = extractFactoryRoadmap(match);
        }

        const transformed = transformFactoryRoadmap(roadmap);
        setFactoryStages(transformed);
      } catch (error: any) {
        console.error('Error fetching factory roadmap:', error);
        setFactoryError(error?.message || 'Unable to load factory roadmap');
      } finally {
        setFactoryFetched(true);
        setFactoryLoading(false);
      }
    };

    if (activeTab === 'factory' && !factoryFetched) {
      fetchFactoryRoadmap();
    }
  }, [activeTab, factoryFetched, factoryLoading, projectId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = Token.get();
      if (!token) {
        toast.error('Please login to continue');
        setSaving(false);
        return;
      }

      // Transform to backend format
      const roadmapData = editingStages.map(stage => ({
        id: stage.id,
        name: stage.name,
        status: stage.status,
        subStages: stage.subStages.map(sub => ({
          id: sub.id,
          name: sub.name,
          status: sub.status,
        })),
      }));

      const response = await ProjectAPI.updateRoadmap(projectId, roadmapData, token);
      
      if (response.success) {
        setStages(editingStages);
        setIsDialogOpen(false);
        toast.success('Project roadmap updated successfully. Changes visible to homeowner.');
        // Refresh the page to show updated progress
        window.location.reload();
      } else {
        toast.error('Failed to save roadmap changes');
      }
    } catch (error: any) {
      console.error('Error saving roadmap:', error);
      toast.error(error.message || 'Failed to save roadmap changes');
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status: 'completed' | 'current' | 'pending' | 'upcoming') => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'current':
        return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      default:
        return 'bg-background text-muted-foreground/60 border-border';
    }
  };

  const mapFactoryStageStatus = (status: any): FactoryStage['status'] => {
    if (status === 'completed') return 'completed';
    if (status === 'in_progress' || status === 'current' || status === 'active') return 'in_progress';
    return 'pending';
  };

  const mapFactorySubStatus = (status: any): FactorySubStage['status'] => {
    if (status === 'completed') return 'completed';
    if (status === 'in_progress' || status === 'current' || status === 'active') return 'current';
    return 'pending';
  };

  const transformFactoryRoadmap = (roadmap: any): FactoryStage[] => {
    if (!Array.isArray(roadmap)) return [];
    return roadmap.map((stage: any, stageIndex: number) => {
      const rawSubstages = stage.substages || stage.subStages || stage.steps || stage.items || [];
      const substages: FactorySubStage[] = Array.isArray(rawSubstages)
        ? rawSubstages.map((sub: any, subIndex: number) => ({
            id: String(sub.id ?? sub.key ?? sub.subStageId ?? `${stageIndex}-${subIndex}`),
            name: sub.name || sub.label || sub.title || `Step ${subIndex + 1}`,
            status: mapFactorySubStatus(sub.status ?? sub.state),
          }))
        : [];

      return {
        id: String(stage.id ?? stage.stageKey ?? stage.key ?? stage.name ?? stageIndex),
        name: stage.name || stage.label || stage.stageName || `Stage ${stageIndex + 1}`,
        status: mapFactoryStageStatus(stage.status ?? stage.state),
        substages,
      };
    });
  };

  const getFactoryStageIconStyles = (status: FactoryStage['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 border-green-500 text-green-600';
      case 'in_progress':
        return 'bg-amber-500/10 border-amber-500 text-amber-600';
      default:
        return 'bg-muted border-border text-muted-foreground/50';
    }
  };

  const getFactoryStageTextStyles = (status: FactoryStage['status']) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'in_progress':
        return 'text-amber-600';
      default:
        return 'text-muted-foreground/60';
    }
  };

  const getFactoryBorderStyles = (status: FactoryStage['status']) => {
    switch (status) {
      case 'completed':
        return 'border-green-500/30';
      case 'in_progress':
        return 'border-amber-500/30';
      default:
        return 'border-border/50';
    }
  };

  const getFactoryBadgeStyles = (status: FactorySubStage['status']) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'current':
        return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      default:
        return 'bg-background text-muted-foreground/60 border-border';
    }
  };

  if (loading) {
    return <div className="animate-pulse h-40 bg-muted/30 rounded-lg" />;
  }

  return (
    <div className="mt-6 pt-4 border-t border-border/50">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-foreground">Project Roadmap</h4>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'homeowner' | 'factory')}>
          <TabsList className="h-8">
            <TabsTrigger value="homeowner" className="text-xs px-3 h-7 gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Homeowner
            </TabsTrigger>
            <TabsTrigger value="factory" className="text-xs px-3 h-7 gap-1.5">
              <Factory className="w-3.5 h-3.5" />
              Factory
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isEditable && activeTab === 'homeowner' && (
        <div className="flex justify-end mb-5">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleOpenEditor}
            className="text-primary hover:text-primary hover:bg-primary/10"
          >
            <Edit2 className="w-4 h-4 mr-1" />
            Edit Status
          </Button>
        </div>
      )}
      
      {activeTab === 'factory' ? (
        <div className="space-y-4">
          {factoryLoading ? (
            <div className="animate-pulse h-40 bg-muted/30 rounded-lg" />
          ) : factoryError ? (
            <p className="text-sm text-destructive">{factoryError}</p>
          ) : factoryStages.length === 0 ? (
            <p className="text-sm text-muted-foreground">No factory roadmap available.</p>
          ) : (
            factoryStages.map((stage, stageIndex) => (
              <div key={stage.id} className="relative">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`
                    w-7 h-7 rounded-full flex items-center justify-center border-2
                    ${getFactoryStageIconStyles(stage.status)}
                  `}>
                    {stage.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : stage.status === 'in_progress' ? (
                      <Clock className="w-4 h-4" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </div>
                  <span className={`text-sm font-semibold ${getFactoryStageTextStyles(stage.status)}`}>
                    {stage.name}
                  </span>
                </div>
                
                <div className={`
                  ml-3.5 pl-6 border-l-2 pb-2
                  ${getFactoryBorderStyles(stage.status)}
                  ${stageIndex === factoryStages.length - 1 ? 'border-transparent' : ''}
                `}>
                  <div className="flex flex-wrap gap-2">
                    {stage.substages.map((subStage) => (
                      <span
                        key={subStage.id}
                        className={`text-xs px-2.5 py-1 rounded-full border ${getFactoryBadgeStyles(subStage.status)}`}
                      >
                        {subStage.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {stages.map((stage, stageIndex) => (
            <div key={stage.id} className="relative">
              {/* Stage Header */}
              <div className="flex items-center gap-3 mb-2">
                <div className={`
                  w-7 h-7 rounded-full flex items-center justify-center border-2
                  ${stage.status === 'completed' ? 'bg-green-500/10 border-green-500 text-green-600' : ''}
                  ${stage.status === 'current' ? 'bg-amber-500/10 border-amber-500 text-amber-600' : ''}
                  ${stage.status === 'upcoming' ? 'bg-muted border-border text-muted-foreground/50' : ''}
                `}>
                  {stage.status === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : stage.status === 'current' ? (
                    <Clock className="w-4 h-4" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                </div>
                <span className={`
                  text-sm font-semibold
                  ${stage.status === 'completed' ? 'text-green-600' : ''}
                  ${stage.status === 'current' ? 'text-amber-600' : ''}
                  ${stage.status === 'upcoming' ? 'text-muted-foreground/60' : ''}
                `}>
                  {stage.name}
                </span>
              </div>
              
              {/* Sub-stages */}
              <div className={`
                ml-3.5 pl-6 border-l-2 pb-2
                ${stage.status === 'completed' ? 'border-green-500/30' : ''}
                ${stage.status === 'current' ? 'border-amber-500/30' : ''}
                ${stage.status === 'upcoming' ? 'border-border/50' : ''}
                ${stageIndex === stages.length - 1 ? 'border-transparent' : ''}
              `}>
                <div className="flex flex-wrap gap-2">
                  {stage.subStages.map((subStage) => (
                    <span
                      key={subStage.id}
                      className={`text-xs px-2.5 py-1 rounded-full border ${getStatusColor(subStage.status)}`}
                    >
                      {subStage.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Project Roadmap Status</DialogTitle>
          </DialogHeader>
          
          <div className="py-4 space-y-6">
            <p className="text-sm text-muted-foreground">
              Click on any sub-stage to cycle through its status: Pending → In Progress → Completed
            </p>
            
            {editingStages.map((stage, stageIndex) => (
              <div key={stage.id} className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={getStatusColor(stage.status)}>
                    {stage.status}
                  </Badge>
                  <h5 className="font-semibold text-foreground">{stage.name}</h5>
                </div>
                
                <div className="flex flex-wrap gap-2 pl-4">
                  {stage.subStages.map((subStage, subIndex) => (
                    <button
                      key={subStage.id}
                      onClick={() => toggleSubStageStatus(stageIndex, subIndex)}
                      className={`
                        text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer
                        hover:ring-2 hover:ring-primary/30
                        ${getStatusColor(subStage.status)}
                      `}
                    >
                      {subStage.status === 'completed' && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                      {subStage.status === 'current' && <Clock className="w-3 h-3 inline mr-1" />}
                      {subStage.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
