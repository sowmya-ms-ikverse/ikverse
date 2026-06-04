export type TaskStatus = 'completed' | 'overdue' | 'upcoming' | 'in-progress';
export type StageStatus = 'completed' | 'in-progress' | 'upcoming';
export type MilestoneStatus = 'paid' | 'pending';

export interface ProjectTask {
  id: string;
  name: string;
  assignedTo: string;
  dueDate: string;
  status: TaskStatus;
}

export interface RoadmapStage {
  id: string;
  name: string;
  dateRange: string;
  status: StageStatus;
  tasks: ProjectTask[];
}

export interface Milestone {
  id: string;
  name: string;
  percentage: number;
  amount: number;
  status: MilestoneStatus;
}

export interface ProjectDetail {
  id: string;
  title: string;
  configuration: string;
  propertyName: string;
  startDate: string;
  eta: string;
  designer: string;
  category: string;
  progress: number;
  stages: RoadmapStage[];
  milestones: Milestone[];
}

export const MOCK_PROJECT_DETAIL: ProjectDetail = {
  id: '1',
  title: '3BHK Modular Kitchen & Wardrobes',
  configuration: '3BHK',
  propertyName: 'Rajapushpa Provincia',
  startDate: '2025-10-01',
  eta: '2026-01-15',
  designer: 'Sayed K',
  category: 'design',
  progress: 35,
  stages: [
    {
      id: 'design-planning',
      name: 'Design & Planning',
      dateRange: '2025-10-01 - 2025-10-31',
      status: 'in-progress',
      tasks: [
        { id: 't1', name: 'Initial consultation', assignedTo: 'Arjun Malhotra', dueDate: '2025-10-05', status: 'completed' },
        { id: 't2', name: 'Floorplan analysis', assignedTo: 'Arjun Malhotra', dueDate: '2025-10-08', status: 'completed' },
        { id: 't3', name: 'Moodboard creation', assignedTo: 'Arjun Malhotra', dueDate: '2025-10-15', status: 'completed' },
        { id: 't4', name: '3D renders approval', assignedTo: 'Priya Sharma', dueDate: '2025-10-25', status: 'overdue' },
        { id: 't5', name: 'Final design sign-off', assignedTo: 'Priya Sharma', dueDate: '2025-10-31', status: 'overdue' },
      ],
    },
    {
      id: 'production',
      name: 'Production',
      dateRange: '2025-11-01 - 2025-11-30',
      status: 'upcoming',
      tasks: [
        { id: 't6', name: 'BOQ finalization', assignedTo: 'Arjun Malhotra', dueDate: '2025-11-05', status: 'overdue' },
        { id: 't7', name: 'Factory assignment', assignedTo: 'Admin', dueDate: '2025-11-08', status: 'overdue' },
        { id: 't8', name: 'Cutlist approval', assignedTo: 'ModSpace', dueDate: '2025-11-15', status: 'overdue' },
        { id: 't9', name: 'Material procurement', assignedTo: 'ModSpace', dueDate: '2025-11-20', status: 'overdue' },
      ],
    },
    {
      id: 'execution',
      name: 'Execution',
      dateRange: '2025-12-01 - 2025-12-20',
      status: 'upcoming',
      tasks: [
        { id: 't10', name: 'Site preparation', assignedTo: 'Site Team', dueDate: '2025-12-01', status: 'overdue' },
        { id: 't11', name: 'Installation', assignedTo: 'Site Team', dueDate: '2025-12-20', status: 'upcoming' },
      ],
    },
    {
      id: 'handover',
      name: 'Handover',
      dateRange: '2025-12-21 - 2026-01-12',
      status: 'upcoming',
      tasks: [
        { id: 't12', name: 'QC inspection', assignedTo: 'QC Team', dueDate: '2026-01-05', status: 'upcoming' },
        { id: 't13', name: 'Snag list closeout', assignedTo: 'Site Team', dueDate: '2026-01-12', status: 'upcoming' },
      ],
    },
    {
      id: 'post-handover',
      name: 'Post-Handover',
      dateRange: '2026-01-13 - 2026-01-20',
      status: 'upcoming',
      tasks: [
        { id: 't14', name: 'Warranty documentation', assignedTo: 'Admin', dueDate: '2026-01-15', status: 'upcoming' },
        { id: 't15', name: 'Feedback collection', assignedTo: 'Admin', dueDate: '2026-01-20', status: 'upcoming' },
      ],
    },
  ],
  milestones: [
    { id: 'm1', name: 'Design Approval', percentage: 20, amount: 97000, status: 'paid' },
    { id: 'm2', name: 'Production Start', percentage: 40, amount: 194000, status: 'pending' },
    { id: 'm3', name: 'Installation Complete', percentage: 30, amount: 145500, status: 'pending' },
    { id: 'm4', name: 'Final Handover', percentage: 10, amount: 48500, status: 'pending' },
  ],
};
