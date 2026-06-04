export type DocumentStatus = 'pending' | 'uploaded' | 'approved' | 'rejected';
export type PaymentStatus = 'paid' | 'pending' | 'overdue';
export type ProjectStatus = 'design' | 'production' | 'execution' | 'handover' | 'completed';
export type ValidationStatus = 'pending' | 'scheduled' | 'completed' | 'failed';

export type FinisherMaterialType = 
  | 'Laminate' 
  | 'Veneer' 
  | 'Acrylic' 
  | 'PU Paint' 
  | 'Membrane' 
  | 'Glass' 
  | 'Hardware' 
  | 'Edge Banding';

export const ALL_FINISHER_MATERIAL_TYPES: FinisherMaterialType[] = [
  'Laminate', 'Veneer', 'Acrylic', 'PU Paint', 'Membrane', 'Glass', 'Hardware', 'Edge Banding'
];

export interface FinisherMaterial {
  id: string;
  type: FinisherMaterialType;
  brand: string;
  productCode: string;
  isProcured: boolean;
}

export interface ProjectDocument {
  id: string;
  name: string;
  status: DocumentStatus;
  uploadedAt?: string;
  fileUrl?: string;
  // For site validation documents
  scheduledAt?: string | null;
  validationStatus?: ValidationStatus;
}

export interface PaymentMilestone {
  id: string;
  name: string;
  percentage: number;
  amount: number;
  dueDate: string;
  status: PaymentStatus;
  paidAt?: string;
  invoiceUrl?: string;
  sequence?: number;
  isFixed?: boolean;
}

export interface FactoryDetails {
  name: string;
  location: string;
  contactPerson: string;
  phone: string;
  assignedDate: string;
}

export interface DesignerProject {
  id: string;
  projectId: string;
  customerId?: string;
  customerName: string;
  designerName?: string;
  projectManagerName?: string;
  projectManagerId?: string;
  projectManagerMapped?: boolean;
  siteSupervisorName?: string;
  siteSupervisorId?: string;
  siteSupervisorMapped?: boolean;
  city: string;
  configuration: string;
  propertyName: string;
  startDate: string;
  eta: string;
  status: ProjectStatus;
  progress: number;
  
  // Detailed information
  boq: ProjectDocument;
  approvalDocument: ProjectDocument;
  productionDrawing: ProjectDocument;
  productionDrawingApproval: ProjectDocument;
  warrantyDocument: ProjectDocument;
  electricalDrawing: ProjectDocument;
  plumbingDrawing: ProjectDocument;
  changeRequestDocument: ProjectDocument;
  
  // Contract
  contractStatus: 'pending' | 'signed';
  contractUrl?: string;
  contractSignedAt?: string;
  contractValue?: number;
  contractCurrency?: string;
  
  // Design Docket (separate tile)
  designDocket: {
    renders: ProjectDocument;
    productionDrawings: ProjectDocument;
    cutList: ProjectDocument;
  };
  
  // Site validation (separate tile)
  siteValidationStatus: ValidationStatus;
  floorplanSiteValidation: ProjectDocument;
  projectSiteValidation: ProjectDocument;
  finalSiteValidationReport: ProjectDocument;
  
  // Finisher Materials
  finisherMaterials: FinisherMaterial[];
  
  // Factory
  factoryDetails?: FactoryDetails;
  
  // Payment structure
  paymentMilestones: PaymentMilestone[];
}

// Mock data for designer projects
export const MOCK_DESIGNER_PROJECTS: DesignerProject[] = [
  {
    id: '1',
    projectId: 'IKV-2025-001',
    customerName: 'Priya Sharma',
    city: 'Hyderabad',
    configuration: '3BHK',
    propertyName: 'Rajapushpa Provincia',
    startDate: '2025-10-01',
    eta: '2026-01-15',
    status: 'design',
    progress: 35,
    boq: { id: 'boq1', name: 'BOQ Document', status: 'approved', uploadedAt: '2025-10-10' },
    approvalDocument: { id: 'ad1', name: 'Design Approval', status: 'pending' },
    productionDrawing: { id: 'pd1', name: 'Production Drawing', status: 'pending' },
    productionDrawingApproval: { id: 'pda1', name: 'Production Drawing Approval', status: 'pending' },
    warrantyDocument: { id: 'wd1', name: 'Warranty Document', status: 'pending' },
    electricalDrawing: { id: 'ed1', name: 'Electrical Drawing', status: 'uploaded', uploadedAt: '2025-10-12' },
    plumbingDrawing: { id: 'pld1', name: 'Plumbing Drawing', status: 'pending' },
    changeRequestDocument: { id: 'cr1', name: 'Change Request', status: 'pending' },
    contractStatus: 'pending',
    contractUrl: '/contract-sample.pdf',
    designDocket: {
      renders: { id: 'dd1-r', name: 'Renders', status: 'uploaded', uploadedAt: '2025-10-15' },
      productionDrawings: { id: 'dd1-pd', name: 'Production Drawings', status: 'pending' },
      cutList: { id: 'dd1-cl', name: 'Cut List', status: 'pending' },
    },
    siteValidationStatus: 'completed',
    floorplanSiteValidation: { id: 'fsv1', name: 'Floorplan Site Validation', status: 'approved', uploadedAt: '2025-10-05' },
    projectSiteValidation: { id: 'psv1', name: 'Project Site Validation', status: 'approved', uploadedAt: '2025-10-08' },
    finalSiteValidationReport: { id: 'fsvr1', name: 'Final Site Validation Report', status: 'pending' },
    finisherMaterials: [
      { id: 'fm1', type: 'Laminate', brand: 'Merino', productCode: 'ML-2045', isProcured: true },
      { id: 'fm2', type: 'Hardware', brand: 'Hettich', productCode: 'HT-SOFT-50', isProcured: false },
    ],
    factoryDetails: {
      name: 'ModSpace Industries',
      location: 'Jeedimetla, Hyderabad',
      contactPerson: 'Ramesh Kumar',
      phone: '+91 98765 43210',
      assignedDate: '2025-10-20'
    },
    paymentMilestones: [
      { id: 'pm1', name: 'Design Approval', percentage: 20, amount: 97000, dueDate: '2025-10-15', status: 'paid', paidAt: '2025-10-14' },
      { id: 'pm2', name: 'Production Start', percentage: 40, amount: 194000, dueDate: '2025-11-15', status: 'pending' },
      { id: 'pm3', name: 'Installation Complete', percentage: 30, amount: 145500, dueDate: '2025-12-20', status: 'pending' },
      { id: 'pm4', name: 'Final Handover', percentage: 10, amount: 48500, dueDate: '2026-01-15', status: 'pending' },
    ]
  },
  {
    id: '2',
    projectId: 'IKV-2025-002',
    customerName: 'Arjun Reddy',
    city: 'Bangalore',
    configuration: '2BHK',
    propertyName: 'Prestige Lakeside',
    startDate: '2025-09-15',
    eta: '2025-12-30',
    status: 'production',
    progress: 55,
    boq: { id: 'boq2', name: 'BOQ Document', status: 'approved', uploadedAt: '2025-09-20' },
    approvalDocument: { id: 'ad2', name: 'Design Approval', status: 'approved', uploadedAt: '2025-09-28' },
    productionDrawing: { id: 'pd2', name: 'Production Drawing', status: 'approved', uploadedAt: '2025-10-05' },
    productionDrawingApproval: { id: 'pda2', name: 'Production Drawing Approval', status: 'approved', uploadedAt: '2025-10-06' },
    warrantyDocument: { id: 'wd2', name: 'Warranty Document', status: 'pending' },
    electricalDrawing: { id: 'ed2', name: 'Electrical Drawing', status: 'approved', uploadedAt: '2025-09-22' },
    plumbingDrawing: { id: 'pld2', name: 'Plumbing Drawing', status: 'approved', uploadedAt: '2025-09-22' },
    changeRequestDocument: { id: 'cr2', name: 'Change Request', status: 'uploaded', uploadedAt: '2025-10-10' },
    contractStatus: 'signed',
    contractUrl: '/contract-sample.pdf',
    contractSignedAt: '2025-09-15T10:30:00Z',
    designDocket: {
      renders: { id: 'dd2-r', name: 'Renders', status: 'approved', uploadedAt: '2025-09-25' },
      productionDrawings: { id: 'dd2-pd', name: 'Production Drawings', status: 'approved', uploadedAt: '2025-10-01' },
      cutList: { id: 'dd2-cl', name: 'Cut List', status: 'uploaded', uploadedAt: '2025-10-02' },
    },
    siteValidationStatus: 'completed',
    floorplanSiteValidation: { id: 'fsv2', name: 'Floorplan Site Validation', status: 'approved', uploadedAt: '2025-09-18' },
    projectSiteValidation: { id: 'psv2', name: 'Project Site Validation', status: 'approved', uploadedAt: '2025-09-20' },
    finalSiteValidationReport: { id: 'fsvr2', name: 'Final Site Validation Report', status: 'approved', uploadedAt: '2025-09-25' },
    finisherMaterials: [
      { id: 'fm3', type: 'Veneer', brand: 'Century', productCode: 'CV-TEAK-01', isProcured: true },
      { id: 'fm4', type: 'Glass', brand: 'Saint Gobain', productCode: 'SG-CLEAR-8', isProcured: true },
      { id: 'fm5', type: 'Hardware', brand: 'Blum', productCode: 'BL-TANDEM-30', isProcured: false },
    ],
    factoryDetails: {
      name: 'Premium Modular Works',
      location: 'Electronic City, Bangalore',
      contactPerson: 'Suresh Babu',
      phone: '+91 99887 76655',
      assignedDate: '2025-10-08'
    },
    paymentMilestones: [
      { id: 'pm5', name: 'Design Approval', percentage: 20, amount: 72000, dueDate: '2025-09-28', status: 'paid', paidAt: '2025-09-27' },
      { id: 'pm6', name: 'Production Start', percentage: 40, amount: 144000, dueDate: '2025-10-15', status: 'paid', paidAt: '2025-10-14' },
      { id: 'pm7', name: 'Installation Complete', percentage: 30, amount: 108000, dueDate: '2025-12-15', status: 'pending' },
      { id: 'pm8', name: 'Final Handover', percentage: 10, amount: 36000, dueDate: '2025-12-30', status: 'pending' },
    ]
  },
  {
    id: '3',
    projectId: 'IKV-2025-003',
    customerName: 'Meera Krishnan',
    city: 'Chennai',
    configuration: '4BHK',
    propertyName: 'DLF Garden City',
    startDate: '2025-11-01',
    eta: '2026-02-28',
    status: 'design',
    progress: 15,
    boq: { id: 'boq3', name: 'BOQ Document', status: 'pending' },
    approvalDocument: { id: 'ad3', name: 'Design Approval', status: 'pending' },
    productionDrawing: { id: 'pd3', name: 'Production Drawing', status: 'pending' },
    productionDrawingApproval: { id: 'pda3', name: 'Production Drawing Approval', status: 'pending' },
    warrantyDocument: { id: 'wd3', name: 'Warranty Document', status: 'pending' },
    electricalDrawing: { id: 'ed3', name: 'Electrical Drawing', status: 'pending' },
    plumbingDrawing: { id: 'pld3', name: 'Plumbing Drawing', status: 'pending' },
    changeRequestDocument: { id: 'cr3', name: 'Change Request', status: 'pending' },
    contractStatus: 'pending',
    contractUrl: '/contract-sample.pdf',
    designDocket: {
      renders: { id: 'dd3-r', name: 'Renders', status: 'pending' },
      productionDrawings: { id: 'dd3-pd', name: 'Production Drawings', status: 'pending' },
      cutList: { id: 'dd3-cl', name: 'Cut List', status: 'pending' },
    },
    siteValidationStatus: 'scheduled',
    floorplanSiteValidation: { id: 'fsv3', name: 'Floorplan Site Validation', status: 'pending' },
    projectSiteValidation: { id: 'psv3', name: 'Project Site Validation', status: 'pending' },
    finalSiteValidationReport: { id: 'fsvr3', name: 'Final Site Validation Report', status: 'pending' },
    finisherMaterials: [],
    paymentMilestones: [
      { id: 'pm9', name: 'Design Approval', percentage: 20, amount: 156000, dueDate: '2025-11-20', status: 'pending' },
      { id: 'pm10', name: 'Production Start', percentage: 40, amount: 312000, dueDate: '2025-12-20', status: 'pending' },
      { id: 'pm11', name: 'Installation Complete', percentage: 30, amount: 234000, dueDate: '2026-02-15', status: 'pending' },
      { id: 'pm12', name: 'Final Handover', percentage: 10, amount: 78000, dueDate: '2026-02-28', status: 'pending' },
    ]
  }
];
