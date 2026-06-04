// Factory Dashboard Types

export interface FactoryStats {
  activeProjects: number;
  completedProjects: number;
  totalProjects: number;
}

export interface ContactPerson {
  name: string;
  mobile: string;
  email: string;
}

export interface FactoryDetails {
  factoryName: string;
  gstNumber: string;
  gstCertificateUrl?: string;
  address: string;
  stakeholder: ContactPerson;
  projectManager: ContactPerson;
  procurementManager: ContactPerson;
}

export interface BoardCapacity {
  daily: number;
  monthly: number;
}

export type MachineryType = 
  | 'Beam Saw'
  | 'Panel Saw'
  | 'Edge Bander'
  | 'CNC Router'
  | 'Multi Boring'
  | 'Hot Press'
  | 'Cold Press'
  | 'Spindle Moulder';

export interface MachineryItem {
  type: MachineryType;
  available: boolean;
  quantity?: number;
}

export interface SiteCapabilities {
  hasSiteValidationTeam: boolean;
  hasInstallationTeam: boolean;
}

export interface FactoryRatingData {
  overallScore: number;
  totalReviews: number;
  categoryBreakdown: Record<string, number>;
}

// Factory Project Types

export interface FactoryProjectSiteDetails {
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export type ManufacturingUnit = 
  | 'Wardrobes'
  | 'Kitchen'
  | 'Vanity'
  | 'Entertainment Unit'
  | 'Wall Panels'
  | 'Crockery Unit'
  | 'Puja Unit'
  | 'Shoe Racks'
  | 'Study Table'
  | 'Book Shelves'
  | 'Partitions'
  | 'False Ceilings'
  | 'Storage Units'
  | 'Console Units'
  | 'Beds'
  | 'Sofa'
  | 'Dining Table'
  | 'Furniture';

export interface FactoryDocument {
  id: string;
  name: string;
  type: 'render' | 'production_drawing' | 'cut_list' | 'floorplan_validation' | 'project_validation' | 'final_validation_report';
  fileUrl?: string;
  uploadedAt?: string;
  uploadedBy?: string;
  canUpload: boolean;
}

export type FinisherMaterialType = 'Laminate' | 'Acrylic' | 'Veneer' | 'Wall Panel' | 'Ply';

export interface FinisherMaterial {
  id: string;
  type: FinisherMaterialType;
  brand: string;
  productCode: string;
  isProcured: boolean;
}

export type FactoryRoadmapStage = 
  | 'production_drawing_analysis'
  | 'site_validation'
  | 'cut_list'
  | 'procurement'
  | 'production'
  | 'delivery'
  | 'post_delivery'
  | 'installation'
  | 'post_installation';

export interface FactoryRoadmapSubstage {
  id: string;
  name: string;
  status: 'pending' | 'current' | 'completed';
}

export interface FactoryRoadmapStageData {
  id: FactoryRoadmapStage;
  name: string;
  substages: FactoryRoadmapSubstage[];
  status: 'pending' | 'in_progress' | 'completed';
}

export type FactoryPaymentMilestone = 
  | 'Order Booking'
  | 'Pre Production'
  | 'Production Advance'
  | 'Pre Delivery'
  | 'Full and Final';

export interface FactoryPaymentItem {
  id: string;
  milestone: FactoryPaymentMilestone;
  amount: number;
  status: 'pending' | 'invoiced' | 'paid';
  invoiceUrl?: string;
  invoiceDate?: string;
}

export interface FactoryOrder {
  id: string;
  projectId: string;
  projectName: string;
  totalValue: number;
  totalReceived: number;
  totalPending: number;
  payments: FactoryPaymentItem[];
}

export interface FactoryProject {
  id: string;
  projectId: string;
  projectName: string;
  designerName: string;
  designerId: string;
  siteLocation: string;
  siteDetails: FactoryProjectSiteDetails;
  units: ManufacturingUnit[];
  documents: FactoryDocument[];
  finisherMaterials: FinisherMaterial[];
  roadmap: FactoryRoadmapStageData[];
  payments: FactoryPaymentItem[];
  totalValue: number;
  status: 'active' | 'completed';
}

// Factory Order Types
export interface FactoryOrder {
  id: string;
  projectId: string;
  projectName: string;
  totalCost: number;
  payments: FactoryPaymentItem[];
}

// Mock Data
export const MOCK_FACTORY_STATS: FactoryStats = {
  activeProjects: 8,
  completedProjects: 24,
  totalProjects: 32,
};

export const MOCK_FACTORY_DETAILS: FactoryDetails = {
  factoryName: 'ModuCraft Industries',
  gstNumber: '09AABCU9603R1ZM',
  gstCertificateUrl: undefined,
  address: '123 Industrial Area, Phase 2, Sector 58, Noida, UP - 201301',
  stakeholder: {
    name: 'Rajesh Kumar',
    mobile: '+91 98765 43210',
    email: 'rajesh@factory.com',
  },
  projectManager: {
    name: 'Amit Sharma',
    mobile: '+91 98765 43211',
    email: 'amit@factory.com',
  },
  procurementManager: {
    name: 'Priya Singh',
    mobile: '+91 98765 43212',
    email: 'priya@factory.com',
  },
};

export const MOCK_BOARD_CAPACITY: BoardCapacity = {
  daily: 50,
  monthly: 1200,
};

export const MOCK_MACHINERY: MachineryItem[] = [
  { type: 'Beam Saw', available: true, quantity: 2 },
  { type: 'Panel Saw', available: true, quantity: 1 },
  { type: 'Edge Bander', available: true, quantity: 3 },
  { type: 'CNC Router', available: true, quantity: 2 },
  { type: 'Multi Boring', available: false },
  { type: 'Hot Press', available: true, quantity: 1 },
  { type: 'Cold Press', available: false },
  { type: 'Spindle Moulder', available: true, quantity: 1 },
];

export const MOCK_SITE_CAPABILITIES: SiteCapabilities = {
  hasSiteValidationTeam: true,
  hasInstallationTeam: true,
};

export const MOCK_FACTORY_RATING: FactoryRatingData = {
  overallScore: 4.2,
  totalReviews: 18,
  categoryBreakdown: {
    manufacturing_quality: 4.5,
    dimensional_accuracy: 4.3,
    installation_quality: 4.1,
    team_effectiveness: 4.0,
    snags_avoided: 3.8,
    time_adherence: 4.4,
  },
};

export const MOCK_FACTORY_PROJECTS: FactoryProject[] = [
  {
    id: '1',
    projectId: 'FAC-2024-001',
    projectName: 'Prestige Lakeside Habitat',
    designerName: 'Anita Designs',
    designerId: 'designer-1',
    siteLocation: 'Whitefield, Bangalore',
    siteDetails: {
      address: '123 Prestige Lakeside, Tower A, Flat 1201',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560066',
    },
    units: ['Kitchen', 'Wardrobes', 'Entertainment Unit', 'Shoe Racks'],
    documents: [
      { id: '1', name: 'Renders', type: 'render', fileUrl: '#', uploadedAt: '2024-01-15', uploadedBy: 'Anita Designs', canUpload: false },
      { id: '2', name: 'Production Drawings', type: 'production_drawing', fileUrl: '#', uploadedAt: '2024-01-18', uploadedBy: 'Anita Designs', canUpload: false },
      { id: '3', name: 'Cut List', type: 'cut_list', canUpload: true },
      { id: '4', name: 'Floorplan Site Validation', type: 'floorplan_validation', fileUrl: '#', uploadedAt: '2024-01-10', uploadedBy: 'Anita Designs', canUpload: true },
      { id: '5', name: 'Project Site Validation', type: 'project_validation', fileUrl: '#', uploadedAt: '2024-01-12', uploadedBy: 'Anita Designs', canUpload: true },
      { id: '6', name: 'Final Site Validation Report', type: 'final_validation_report', canUpload: true },
    ],
    finisherMaterials: [
      { id: '1', type: 'Laminate', brand: 'Merino', productCode: 'MER-2045', isProcured: true },
      { id: '2', type: 'Acrylic', brand: 'Royal Touche', productCode: 'RT-WHITE-001', isProcured: false },
    ],
    roadmap: [
      { id: 'production_drawing_analysis', name: 'Production Drawing Analysis', status: 'completed', substages: [{ id: '1', name: 'Analysis', status: 'completed' }] },
      { id: 'site_validation', name: 'Site Validation', status: 'completed', substages: [
        { id: '1', name: 'Check', status: 'completed' },
        { id: '2', name: 'Good to Proceed', status: 'completed' },
        { id: '3', name: 'Change Request', status: 'completed' },
        { id: '4', name: 'Validated', status: 'completed' },
      ]},
      { id: 'cut_list', name: 'Cut List', status: 'in_progress', substages: [
        { id: '1', name: 'Cut List Generation', status: 'completed' },
        { id: '2', name: 'Review', status: 'current' },
        { id: '3', name: 'Uploaded', status: 'pending' },
      ]},
      { id: 'procurement', name: 'Procurement', status: 'pending', substages: [
        { id: '1', name: 'In Procurement', status: 'pending' },
        { id: '2', name: 'Material In Transit', status: 'pending' },
        { id: '3', name: 'Material Received', status: 'pending' },
      ]},
      { id: 'production', name: 'Production', status: 'pending', substages: [
        { id: '1', name: 'In Production', status: 'pending' },
        { id: '2', name: 'Assembly & Quality Check', status: 'pending' },
        { id: '3', name: 'Packing', status: 'pending' },
        { id: '4', name: 'Ready for Dispatch', status: 'pending' },
      ]},
      { id: 'delivery', name: 'Delivery', status: 'pending', substages: [
        { id: '1', name: 'Shipping Partner Aligned', status: 'pending' },
        { id: '2', name: 'In Transit', status: 'pending' },
        { id: '3', name: 'Delivered', status: 'pending' },
      ]},
      { id: 'post_delivery', name: 'Post Delivery', status: 'pending', substages: [
        { id: '1', name: 'Material QC', status: 'pending' },
        { id: '2', name: 'Snags Raised', status: 'pending' },
        { id: '3', name: 'Pushed to Installation', status: 'pending' },
      ]},
      { id: 'installation', name: 'Installation', status: 'pending', substages: [
        { id: '1', name: 'Carcass Installation in Progress', status: 'pending' },
        { id: '2', name: 'Carcass Installed', status: 'pending' },
        { id: '3', name: 'Shutter Installation in Progress', status: 'pending' },
        { id: '4', name: 'Shutters Installed', status: 'pending' },
        { id: '5', name: 'Snags Raised', status: 'pending' },
      ]},
      { id: 'post_installation', name: 'Post Installation', status: 'pending', substages: [
        { id: '1', name: 'Site Quality Check', status: 'pending' },
        { id: '2', name: 'Snags Closed', status: 'pending' },
        { id: '3', name: 'Handover Checklist', status: 'pending' },
      ]},
    ],
    payments: [
      { id: '1', milestone: 'Order Booking', amount: 50000, status: 'paid', invoiceUrl: '#', invoiceDate: '2024-01-10' },
      { id: '2', milestone: 'Pre Production', amount: 100000, status: 'invoiced', invoiceUrl: '#', invoiceDate: '2024-01-20' },
      { id: '3', milestone: 'Production Advance', amount: 150000, status: 'pending' },
      { id: '4', milestone: 'Pre Delivery', amount: 100000, status: 'pending' },
      { id: '5', milestone: 'Full and Final', amount: 50000, status: 'pending' },
    ],
    totalValue: 450000,
    status: 'active',
  },
  {
    id: '2',
    projectId: 'FAC-2024-002',
    projectName: 'DLF The Crest',
    designerName: 'Modern Interiors',
    designerId: 'designer-2',
    siteLocation: 'Golf Course Road, Gurgaon',
    siteDetails: {
      address: 'DLF The Crest, Tower B, Flat 2301',
      city: 'Gurgaon',
      state: 'Haryana',
      pincode: '122018',
    },
    units: ['Kitchen', 'Wardrobes', 'Vanity', 'Crockery Unit', 'Puja Unit'],
    documents: [
      { id: '1', name: 'Renders', type: 'render', fileUrl: '#', uploadedAt: '2024-02-01', uploadedBy: 'Modern Interiors', canUpload: false },
      { id: '2', name: 'Production Drawings', type: 'production_drawing', canUpload: false },
      { id: '3', name: 'Cut List', type: 'cut_list', canUpload: true },
      { id: '4', name: 'Floorplan Site Validation', type: 'floorplan_validation', canUpload: true },
      { id: '5', name: 'Project Site Validation', type: 'project_validation', canUpload: true },
      { id: '6', name: 'Final Site Validation Report', type: 'final_validation_report', canUpload: true },
    ],
    finisherMaterials: [],
    roadmap: [
      { id: 'production_drawing_analysis', name: 'Production Drawing Analysis', status: 'in_progress', substages: [{ id: '1', name: 'Analysis', status: 'current' }] },
      { id: 'site_validation', name: 'Site Validation', status: 'pending', substages: [
        { id: '1', name: 'Check', status: 'pending' },
        { id: '2', name: 'Good to Proceed', status: 'pending' },
        { id: '3', name: 'Change Request', status: 'pending' },
        { id: '4', name: 'Validated', status: 'pending' },
      ]},
      { id: 'cut_list', name: 'Cut List', status: 'pending', substages: [
        { id: '1', name: 'Cut List Generation', status: 'pending' },
        { id: '2', name: 'Review', status: 'pending' },
        { id: '3', name: 'Uploaded', status: 'pending' },
      ]},
      { id: 'procurement', name: 'Procurement', status: 'pending', substages: [
        { id: '1', name: 'In Procurement', status: 'pending' },
        { id: '2', name: 'Material In Transit', status: 'pending' },
        { id: '3', name: 'Material Received', status: 'pending' },
      ]},
      { id: 'production', name: 'Production', status: 'pending', substages: [
        { id: '1', name: 'In Production', status: 'pending' },
        { id: '2', name: 'Assembly & Quality Check', status: 'pending' },
        { id: '3', name: 'Packing', status: 'pending' },
        { id: '4', name: 'Ready for Dispatch', status: 'pending' },
      ]},
      { id: 'delivery', name: 'Delivery', status: 'pending', substages: [
        { id: '1', name: 'Shipping Partner Aligned', status: 'pending' },
        { id: '2', name: 'In Transit', status: 'pending' },
        { id: '3', name: 'Delivered', status: 'pending' },
      ]},
      { id: 'post_delivery', name: 'Post Delivery', status: 'pending', substages: [
        { id: '1', name: 'Material QC', status: 'pending' },
        { id: '2', name: 'Snags Raised', status: 'pending' },
        { id: '3', name: 'Pushed to Installation', status: 'pending' },
      ]},
      { id: 'installation', name: 'Installation', status: 'pending', substages: [
        { id: '1', name: 'Carcass Installation in Progress', status: 'pending' },
        { id: '2', name: 'Carcass Installed', status: 'pending' },
        { id: '3', name: 'Shutter Installation in Progress', status: 'pending' },
        { id: '4', name: 'Shutters Installed', status: 'pending' },
        { id: '5', name: 'Snags Raised', status: 'pending' },
      ]},
      { id: 'post_installation', name: 'Post Installation', status: 'pending', substages: [
        { id: '1', name: 'Site Quality Check', status: 'pending' },
        { id: '2', name: 'Snags Closed', status: 'pending' },
        { id: '3', name: 'Handover Checklist', status: 'pending' },
      ]},
    ],
    payments: [
      { id: '1', milestone: 'Order Booking', amount: 75000, status: 'paid', invoiceUrl: '#', invoiceDate: '2024-02-05' },
      { id: '2', milestone: 'Pre Production', amount: 150000, status: 'pending' },
      { id: '3', milestone: 'Production Advance', amount: 200000, status: 'pending' },
      { id: '4', milestone: 'Pre Delivery', amount: 150000, status: 'pending' },
      { id: '5', milestone: 'Full and Final', amount: 75000, status: 'pending' },
    ],
    totalValue: 650000,
    status: 'active',
  },
];

export const ALL_MACHINERY_TYPES: MachineryType[] = [
  'Beam Saw',
  'Panel Saw',
  'Edge Bander',
  'CNC Router',
  'Multi Boring',
  'Hot Press',
  'Cold Press',
  'Spindle Moulder',
];

export const ALL_MANUFACTURING_UNITS: ManufacturingUnit[] = [
  'Wardrobes',
  'Kitchen',
  'Vanity',
  'Entertainment Unit',
  'Wall Panels',
  'Crockery Unit',
  'Puja Unit',
  'Shoe Racks',
  'Study Table',
  'Book Shelves',
  'Partitions',
  'False Ceilings',
  'Storage Units',
  'Console Units',
  'Beds',
  'Sofa',
  'Dining Table',
  'Furniture',
];

export const ALL_FINISHER_MATERIALS: FinisherMaterialType[] = [
  'Laminate',
  'Acrylic',
  'Veneer',
  'Wall Panel',
  'Ply',
];
