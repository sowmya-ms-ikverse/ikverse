import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { type ProjectStatus } from '@/types/designerProjects';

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

const getStagesForStatus = (projectStatus: ProjectStatus, progress: number): RoadmapStage[] => {
  const statusOrder = ['design', 'production', 'execution', 'handover', 'completed'];
  const currentIndex = statusOrder.indexOf(projectStatus);
  
  return ROADMAP_TEMPLATE.map((stage, index) => {
    let stageStatus: 'completed' | 'current' | 'upcoming' = 'upcoming';
    
    if (projectStatus === 'completed') {
      stageStatus = 'completed';
    } else if (index < currentIndex) {
      stageStatus = 'completed';
    } else if (index === currentIndex) {
      stageStatus = 'current';
    }
    
    // Calculate sub-stage statuses based on progress within current stage
    const subStages: SubStage[] = stage.subStages.map((sub, subIndex) => {
      let subStatus: 'completed' | 'current' | 'pending' = 'pending';
      
      if (stageStatus === 'completed') {
        subStatus = 'completed';
      } else if (stageStatus === 'current') {
        // Simulate progress within current stage based on overall progress
        const stageProgress = progress % 25; // Progress within current stage (0-25%)
        const subStageThreshold = (subIndex / stage.subStages.length) * 25;
        const currentSubThreshold = ((subIndex + 1) / stage.subStages.length) * 25;
        
        if (stageProgress >= currentSubThreshold) {
          subStatus = 'completed';
        } else if (stageProgress >= subStageThreshold) {
          subStatus = 'current';
        }
      }
      
      return { ...sub, status: subStatus };
    });
    
    return { ...stage, status: stageStatus, subStages };
  });
};

interface ProjectRoadmapProps {
  projectStatus: ProjectStatus;
  progress?: number;
}

export const ProjectRoadmap = ({ projectStatus, progress = 0 }: ProjectRoadmapProps) => {
  const stages = getStagesForStatus(projectStatus, progress);

  return (
    <div className="mt-6 pt-4 border-t border-border/50">
      <h4 className="text-sm font-semibold text-foreground mb-5">Project Roadmap</h4>
      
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
                    className={`
                      text-xs px-2.5 py-1 rounded-full border
                      ${subStage.status === 'completed' ? 'bg-green-500/10 text-green-600 border-green-500/20' : ''}
                      ${subStage.status === 'current' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' : ''}
                      ${subStage.status === 'pending' ? 'bg-background text-muted-foreground/60 border-border' : ''}
                    `}
                  >
                    {subStage.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

