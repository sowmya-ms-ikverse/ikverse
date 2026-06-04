import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  Calendar, 
  User, 
  Building2,
  FileText,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  Upload,
  XCircle,
  Eye,
  Download,
  FolderOpen,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { 
  type DesignerProject, 
  type ProjectDocument, 
  type PaymentMilestone,
  type DocumentStatus,
  type PaymentStatus,
  type ValidationStatus,
  type ProjectStatus,
} from '@/types/designerProjects';
import { HomeownerDocumentDialog } from './HomeownerDocumentDialog';
import { ProjectRoadmap } from './ProjectRoadmap';
import { ContractSection } from './ContractSection';
import { DocumentVersionModal } from './DocumentVersionModal';
import { SiteValidationDialog } from './SiteValidationDialog';
import { CreateProjectDialog } from './CreateProjectDialog';
import { ProjectAPI, Token, AuthAPI } from '@/lib/api';

const getStatusBadge = (status: ProjectStatus) => {
  const styles: Record<ProjectStatus, string> = {
    design: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    production: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    execution: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    handover: 'bg-primary/10 text-primary border-primary/20',
    completed: 'bg-green-500/10 text-green-600 border-green-500/20',
  };
  return <Badge className={styles[status]}>{status}</Badge>;
};

const getDocumentStatusIcon = (status: DocumentStatus) => {
  switch (status) {
    case 'approved':
      return <CheckCircle2 className="w-4 h-4 text-green-600" />;
    case 'uploaded':
      return <Upload className="w-4 h-4 text-blue-600" />;
    case 'pending':
      return <Clock className="w-4 h-4 text-muted-foreground" />;
    case 'rejected':
      return <XCircle className="w-4 h-4 text-destructive" />;
  }
};

const getDocumentStatusBadge = (status: DocumentStatus) => {
  const styles: Record<DocumentStatus, string> = {
    approved: 'bg-green-500/10 text-green-600 border-green-500/20',
    uploaded: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    pending: 'bg-muted text-muted-foreground border-border',
    rejected: 'bg-destructive/10 text-destructive border-destructive/20',
  };
  return <Badge variant="outline" className={styles[status]}>{status}</Badge>;
};

const getPaymentStatusBadge = (status: PaymentStatus) => {
  const styles: Record<PaymentStatus, string> = {
    paid: 'bg-green-500 text-white hover:bg-green-600',
    pending: 'bg-muted text-muted-foreground',
    overdue: 'bg-destructive text-destructive-foreground',
  };
  return <Badge className={styles[status]}>{status}</Badge>;
};

const getValidationStatusBadge = (status: ValidationStatus) => {
  const styles: Record<ValidationStatus, string> = {
    completed: 'bg-green-500/10 text-green-600 border-green-500/20',
    scheduled: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    pending: 'bg-muted text-muted-foreground border-border',
    failed: 'bg-destructive/10 text-destructive border-destructive/20',
  };
  return <Badge variant="outline" className={styles[status]}>{status}</Badge>;
};

interface DocumentItemProps {
  document: ProjectDocument;
  documentType: string;
  onClick: () => void;
}

// Document types that homeowners can upload
const HOMEOWNER_UPLOADABLE_DOCUMENTS = [
  'electricalDrawing',
  'plumbingDrawing',
  'changeRequestDocument',
];

// Site Validation Item Component - Shows scheduled date
interface SiteValidationItemProps {
  document: ProjectDocument;
  validationType: 'floorplan' | 'project' | 'final';
  documentType: string;
  onClick: () => void;
}

const SiteValidationItem = ({ document, validationType, documentType, onClick }: SiteValidationItemProps) => {
  const hasFile = document.status === 'approved' || document.status === 'uploaded' || document.status === 'rejected';
  const scheduledAt = document.scheduledAt;
  const canHomeownerUpload = HOMEOWNER_UPLOADABLE_DOCUMENTS.includes(documentType);
  const showUploadIcon = !hasFile && canHomeownerUpload;
  
  return (
    <div 
      className="w-full flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all cursor-pointer"
      onClick={onClick}
      title="Click to view details"
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {getDocumentStatusIcon(document.status)}
        <div className="flex-1 min-w-0">
          <span className="text-sm font-medium text-foreground truncate block">{document.name}</span>
          {scheduledAt && (
            <div className="flex items-center gap-1 mt-0.5">
              <Calendar className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                Scheduled: {new Date(scheduledAt).toLocaleDateString('en-GB', { 
                  day: '2-digit', 
                  month: 'short', 
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {document.uploadedAt && (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {new Date(document.uploadedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
          </span>
        )}
        <div className="w-8 flex justify-center">
          {hasFile ? (
            <Eye className="w-4 h-4 text-primary" />
          ) : showUploadIcon ? (
            <Upload className="w-4 h-4 text-muted-foreground" />
          ) : (
            <span className="w-4" />
          )}
        </div>
        {getDocumentStatusBadge(document.status)}
      </div>
    </div>
  );
};

const DocumentItem = ({ document, documentType, onClick }: DocumentItemProps) => {
  const hasFile = document.status === 'approved' || document.status === 'uploaded' || document.status === 'rejected';
  
  // Check if this document type can be uploaded by homeowners
  // We'll show upload icon only for homeowner-uploadable documents when status is pending
  const canHomeownerUpload = HOMEOWNER_UPLOADABLE_DOCUMENTS.includes(documentType);
  const showUploadIcon = !hasFile && canHomeownerUpload;
  
  return (
    <div 
      className="w-full flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all cursor-pointer"
      onClick={onClick}
      title="Click to view versions and upload"
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {getDocumentStatusIcon(document.status)}
        <span className="text-sm font-medium text-foreground truncate">{document.name}</span>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {document.uploadedAt && (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {new Date(document.uploadedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
          </span>
        )}
        <div className="w-8 flex justify-center">
          {hasFile ? (
            <Eye className="w-4 h-4 text-primary" />
          ) : showUploadIcon ? (
            <Upload className="w-4 h-4 text-muted-foreground" />
          ) : (
            <span className="w-4" />
          )}
        </div>
        {getDocumentStatusBadge(document.status)}
      </div>
    </div>
  );
};

const BOOKING_AMOUNT = 50000;

interface PaymentMilestoneItemProps {
  milestone: PaymentMilestone;
  contractValue?: number | null;
  bookingAmount?: number;
}

const PaymentMilestoneItem = ({ milestone, contractValue, bookingAmount }: PaymentMilestoneItemProps) => {
  const handleViewInvoice = () => {
    if (!milestone.invoiceUrl) {
      toast.error('Invoice not available yet');
      return;
    }
    window.open(milestone.invoiceUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDownloadInvoice = () => {
    if (!milestone.invoiceUrl) {
      toast.error('Invoice not available yet');
      return;
    }
    window.open(milestone.invoiceUrl, '_blank', 'noopener,noreferrer');
  };

  const effectiveBookingAmount = bookingAmount ?? BOOKING_AMOUNT;
  const remainingValue =
    contractValue && contractValue > 0
      ? Math.max(contractValue - effectiveBookingAmount, 0)
      : 0;
  const displayAmount =
    milestone.amount === 0 && remainingValue > 0 && (milestone.percentage ?? 0) > 0
      ? Math.round((remainingValue * milestone.percentage) / 100)
      : milestone.amount;

  return (
    <div className="flex items-center justify-between py-3 px-4 rounded-lg border border-border/50 bg-card">
      <div className="flex-1">
        <p className="font-medium text-foreground">{milestone.name}</p>
        <p className="text-sm text-muted-foreground">
          {milestone.percentage}% of remaining - {'\u20B9'}
          {displayAmount.toLocaleString('en-IN')}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Due:{' '}
          {new Date(milestone.dueDate).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
          {milestone.paidAt && (
            <span className="ml-2 text-green-600">
              {'\u2022'} Paid on{' '}
              {new Date(milestone.paidAt).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
              })}
            </span>
          )}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {milestone.status === 'paid' && (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleViewInvoice}
              className="h-8 px-2 text-primary hover:text-primary hover:bg-primary/10"
            >
              <Eye className="w-4 h-4 mr-1" />
              View
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDownloadInvoice}
              className="h-8 px-2 text-primary hover:text-primary hover:bg-primary/10"
            >
              <Download className="w-4 h-4 mr-1" />
              Download
            </Button>
          </>
        )}
        {getPaymentStatusBadge(milestone.status)}
      </div>
    </div>
  );
};

interface ProjectDetailViewProps {
  project: DesignerProject;
  onDocumentClick: (document: ProjectDocument, documentType: string) => void;
}

const ProjectDetailView = ({ project, onDocumentClick }: ProjectDetailViewProps) => (
  <div className="mt-4 pt-4 border-t border-border/50 space-y-6">
    {/* Design Documents & Technical Drawings - Side by Side in Cards */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Design Documents Tile */}
      <Card className="border border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-primary" />
            <h4 className="font-semibold text-foreground">Design Documents</h4>
          </div>
          <div className="space-y-2">
            <DocumentItem document={project.boq} documentType="boq" onClick={() => onDocumentClick(project.boq, 'boq')} />
            <DocumentItem document={project.approvalDocument} documentType="approvalDocument" onClick={() => onDocumentClick(project.approvalDocument, 'approvalDocument')} />
            <DocumentItem document={project.productionDrawing} documentType="productionDrawing" onClick={() => onDocumentClick(project.productionDrawing, 'productionDrawing')} />
            <DocumentItem document={project.productionDrawingApproval} documentType="productionDrawingApproval" onClick={() => onDocumentClick(project.productionDrawingApproval, 'productionDrawingApproval')} />
          </div>
        </CardContent>
      </Card>

      {/* Technical Drawings Tile */}
      <Card className="border border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-primary" />
            <h4 className="font-semibold text-foreground">Technical Drawings</h4>
          </div>
          <div className="space-y-2">
            <DocumentItem document={project.electricalDrawing} documentType="electricalDrawing" onClick={() => onDocumentClick(project.electricalDrawing, 'electricalDrawing')} />
            <DocumentItem document={project.plumbingDrawing} documentType="plumbingDrawing" onClick={() => onDocumentClick(project.plumbingDrawing, 'plumbingDrawing')} />
            <DocumentItem document={project.changeRequestDocument} documentType="changeRequestDocument" onClick={() => onDocumentClick(project.changeRequestDocument, 'changeRequestDocument')} />
            <DocumentItem document={project.warrantyDocument} documentType="warrantyDocument" onClick={() => onDocumentClick(project.warrantyDocument, 'warrantyDocument')} />
          </div>
        </CardContent>
      </Card>
    </div>

    {/* Design Docket & Site Validation - Side by Side in Cards */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Design Docket Tile */}
      <Card className="border border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <FolderOpen className="w-4 h-4 text-primary" />
            <h4 className="font-semibold text-foreground">Design Docket</h4>
          </div>
          <div className="space-y-2">
            <DocumentItem document={project.designDocket.renders} documentType="renders" onClick={() => onDocumentClick(project.designDocket.renders, 'renders')} />
            <DocumentItem document={project.designDocket.productionDrawings} documentType="productionDrawings" onClick={() => onDocumentClick(project.designDocket.productionDrawings, 'productionDrawings')} />
            <DocumentItem document={project.designDocket.cutList} documentType="cutList" onClick={() => onDocumentClick(project.designDocket.cutList, 'cutList')} />
          </div>
        </CardContent>
      </Card>

      {/* Site Validation Tile */}
      <Card className="border border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-primary" />
              <h4 className="font-semibold text-foreground">Site Validation</h4>
            </div>
            {getValidationStatusBadge(project.siteValidationStatus)}
          </div>
          <div className="space-y-2">
            <SiteValidationItem 
              document={project.floorplanSiteValidation} 
              validationType="floorplan"
              documentType="floorplanSiteValidation"
              onClick={() => onDocumentClick(project.floorplanSiteValidation, 'floorplanSiteValidation')} 
            />
            <SiteValidationItem 
              document={project.projectSiteValidation} 
              validationType="project"
              documentType="projectSiteValidation"
              onClick={() => onDocumentClick(project.projectSiteValidation, 'projectSiteValidation')} 
            />
            <SiteValidationItem 
              document={project.finalSiteValidationReport} 
              validationType="final"
              documentType="finalSiteValidationReport"
              onClick={() => onDocumentClick(project.finalSiteValidationReport, 'finalSiteValidationReport')} 
            />
          </div>
        </CardContent>
      </Card>
    </div>

    {/* Contract Section */}
    <ContractSection 
      contractStatus={project.contractStatus}
      contractUrl={project.contractUrl}
      signedAt={project.contractSignedAt}
      projectId={String(project.id)}
    />

    {/* Payment Structure */}
    <div>
      <div className="flex items-center gap-2 mb-4">
        <CreditCard className="w-4 h-4 text-primary" />
        <h4 className="font-semibold text-foreground">Payment Structure & Timelines</h4>
      </div>
      {project.paymentMilestones.length === 0 ? (
        <div className="p-4 rounded-lg border border-dashed border-border/60 text-sm text-muted-foreground">
          No payment milestones yet. Upload the contract to generate the payment structure.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {project.paymentMilestones.map((milestone) => {
            const bookingMilestone =
              project.paymentMilestones.find(
                (m) => m.isFixed || m.name.toLowerCase().includes('booking')
              ) || null;
            const bookingAmount =
              bookingMilestone?.amount !== undefined && bookingMilestone?.amount !== null
                ? Number(bookingMilestone.amount)
                : BOOKING_AMOUNT;

            return (
              <PaymentMilestoneItem
                key={milestone.id}
                milestone={milestone}
                contractValue={project.contractValue ?? null}
                bookingAmount={bookingAmount}
              />
            );
          })}
        </div>
      )}
    </div>
  </div>
);

const ProjectTile = ({ project }: { project: DesignerProject }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<ProjectDocument | null>(null);
  const [versionModalOpen, setVersionModalOpen] = useState(false);
  const [selectedDocumentType, setSelectedDocumentType] = useState<string | null>(null);
  const [selectedSiteValidation, setSelectedSiteValidation] = useState<{ document: ProjectDocument; type: 'floorplan' | 'project' | 'final' } | null>(null);

  const handleDocumentClick = (document: ProjectDocument, documentType: string) => {
    // Check if this is a site validation document
    const siteValidationTypes = ['floorplanSiteValidation', 'projectSiteValidation', 'finalSiteValidationReport'];
    if (siteValidationTypes.includes(documentType)) {
      const validationTypeMap: Record<string, 'floorplan' | 'project' | 'final'> = {
        'floorplanSiteValidation': 'floorplan',
        'projectSiteValidation': 'project',
        'finalSiteValidationReport': 'final',
      };
      setSelectedSiteValidation({ document, type: validationTypeMap[documentType] });
    } else {
      setSelectedDocument(document);
      setSelectedDocumentType(documentType);
      setVersionModalOpen(true);
    }
  };

  return (
    <>
      <Card 
        className={`border border-border/50 transition-all duration-200 ${isExpanded ? 'ring-1 ring-primary/20' : 'hover:border-primary/30'}`}
      >
        <CardContent className="p-5">
          {/* Project Header - Always Visible */}
          <div 
            className="flex items-start justify-between cursor-pointer"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-foreground">
                  {project.configuration}, {project.propertyName}
                </h3>
                {getStatusBadge(project.status)}
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-4 h-4" />
                  <span>Designer: {project.designerName || 'Not Assigned'}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{project.city}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="w-4 h-4" />
                  <span>{project.projectId}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(project.startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 ml-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm text-muted-foreground mb-1">Progress</p>
                <div className="flex items-center gap-2">
                  <Progress value={project.progress} className="w-20 h-2" />
                  <span className="text-sm font-semibold text-foreground">{project.progress}%</span>
                </div>
              </div>
              <div className="p-2 rounded-full hover:bg-muted/50 transition-colors">
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </div>

          {/* Mobile Progress */}
          <div className="sm:hidden mt-3 flex items-center gap-2">
            <Progress value={project.progress} className="flex-1 h-2" />
            <span className="text-sm font-semibold text-foreground">{project.progress}%</span>
          </div>

          {/* Expandable Details */}
          {isExpanded && (
            <>
              <ProjectDetailView 
                project={project} 
                onDocumentClick={(doc, docType) => handleDocumentClick(doc, docType)}
              />
              {/* Project Roadmap - Minimalist */}
              <ProjectRoadmap projectStatus={project.status} progress={project.progress} />
            </>
          )}
        </CardContent>
      </Card>

      {/* Document Version Modal */}
      {versionModalOpen && selectedDocument && selectedDocumentType && (
        <DocumentVersionModal
          projectId={String(project.id)}
          documentType={selectedDocumentType}
          documentName={selectedDocument.name}
          isOpen={versionModalOpen}
          onClose={() => {
            setVersionModalOpen(false);
            setSelectedDocument(null);
            setSelectedDocumentType(null);
          }}
          onUploadSuccess={() => {
            // Refresh project data if needed
            window.location.reload();
          }}
        />
      )}

      {/* Site Validation Dialog - For homeowners to view scheduled dates */}
      {selectedSiteValidation && (
        <SiteValidationDialog
          document={selectedSiteValidation.document}
          validationType={selectedSiteValidation.type}
          projectId={String(project.id)}
          isOpen={!!selectedSiteValidation}
          onClose={() => setSelectedSiteValidation(null)}
          isDesigner={false}
          isFactory={false}
          onUploadSuccess={() => {
            window.location.reload();
          }}
        />
      )}
    </>
  );
};

export const MyProjectsModule = () => {
  const [projects, setProjects] = useState<DesignerProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<number | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  useEffect(() => {
    fetchProjects();
    checkUserRole();
  }, []);

  const checkUserRole = async () => {
    try {
      const token = Token.get();
      if (!token) return;

      const userResponse = await AuthAPI.me(token);
      if (userResponse?.success && userResponse?.user) {
        setUserRole(userResponse.user.role);
      } else if (userResponse?.user) {
        setUserRole(userResponse.user.role);
      }
    } catch (err) {
      console.error('Error checking user role:', err);
    }
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = Token.get();
      if (!token) {
        setError('Please login to view projects');
        setLoading(false);
        return;
      }

      const response = await ProjectAPI.getAll(token);
      if (response.success && response.projects) {
        // Transform backend response to match DesignerProject type
        const transformedProjects: DesignerProject[] = response.projects.map((p: any) => ({
          id: String(p.id),
          projectId: p.projectId,
          customerName: p.customerName,
          city: p.city,
          configuration: p.configuration,
          propertyName: p.propertyName,
          startDate: p.startDate,
          eta: p.eta,
          status: p.status,
          progress: p.progress,
          boq: p.boq,
          approvalDocument: p.approvalDocument,
          productionDrawing: p.productionDrawing,
          productionDrawingApproval: p.productionDrawingApproval,
          warrantyDocument: p.warrantyDocument,
          electricalDrawing: p.electricalDrawing,
          plumbingDrawing: p.plumbingDrawing,
          changeRequestDocument: p.changeRequestDocument,
          contractStatus: p.contractStatus,
          contractUrl: p.contractUrl,
          contractSignedAt: p.contractSignedAt,
          contractValue: p.contractValue ?? p.contract_value ?? null,
          contractCurrency: p.contractCurrency ?? p.contract_currency ?? p.currency ?? null,
          designDocket: p.designDocket,
          siteValidationStatus: p.siteValidationStatus,
          floorplanSiteValidation: p.floorplanSiteValidation,
          projectSiteValidation: p.projectSiteValidation,
          finalSiteValidationReport: p.finalSiteValidationReport,
          finisherMaterials: [], // Not implemented yet
          paymentMilestones: p.paymentMilestones || [],
        }));
        setProjects(transformedProjects);
      }
    } catch (err: any) {
      console.error('Error fetching projects:', err);
      setError(err.message || 'Failed to load projects');
      toast.error(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading projects...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={fetchProjects} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isDesigner = userRole === 2; // Role 2 is designer

  return (
    <>
      <div className="p-6 lg:p-8 space-y-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground">My Projects</h2>
            <p className="text-muted-foreground">
              {isDesigner ? 'Manage projects for homeowners' : 'Track your interior design projects'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-sm">
              {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
            </Badge>
            {isDesigner && (
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Project
              </Button>
            )}
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No projects found</p>
            {isDesigner ? (
              <>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first project for a homeowner to get started
                </p>
                <Button onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Project
                </Button>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Your designer will create projects for you once you have added at least one property.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((project) => (
              <ProjectTile key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>

      {isDesigner && (
        <CreateProjectDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onProjectCreated={() => {
            fetchProjects();
          }}
        />
      )}
    </>
  );
};

