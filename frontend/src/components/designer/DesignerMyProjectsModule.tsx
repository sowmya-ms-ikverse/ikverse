import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  Calendar, 
  User, 
  Building2,
  FileText,
  Factory,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  Upload,
  XCircle,
  Bell,
  FileUp,
  FolderOpen,
  Plus,
  Eye,
  UserPlus,
  Users,
  MessageSquare
} from 'lucide-react';
import { 
  type DesignerProject, 
  type ProjectDocument, 
  type PaymentMilestone,
  type DocumentStatus,
  type PaymentStatus,
  type ValidationStatus,
  type ProjectStatus
} from '@/types/designerProjects';
import { PaymentActionsDialog } from './PaymentActionsDialog';
import { EditableProjectRoadmap } from '@/components/projects/EditableProjectRoadmap';
import { ContractSection } from '@/components/projects/ContractSection';
import { SiteValidationDialog, type SiteValidationType } from '@/components/projects/SiteValidationDialog';
import { DocumentVersionModal } from '@/components/projects/DocumentVersionModal';
import { CreateProjectDialog } from '@/components/projects/CreateProjectDialog';
import { ProjectAPI, Token } from '@/lib/api';
import { toast } from 'sonner';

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
  onClick: () => void;
  /** If true, always show the eye action even when the document has no file yet (e.g. Site Validation). */
  forceAction?: boolean;
  /** If true, user is a designer and can always upload/view documents */
  isDesigner?: boolean;
}

// Site Validation Item Component - Shows scheduled date
interface SiteValidationItemProps {
  document: ProjectDocument;
  validationType: 'floorplan' | 'project' | 'final';
  onClick: () => void;
}

const SiteValidationItem = ({ document, validationType, onClick }: SiteValidationItemProps) => {
  const hasFile = document.status === 'approved' || document.status === 'uploaded' || document.status === 'rejected';
  const scheduledAt = document.scheduledAt;
  
  return (
    <div 
      className="w-full flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all cursor-pointer" 
      onClick={onClick}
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
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClick();
            }}
            className="p-1.5 rounded-md hover:bg-primary/10 text-primary transition-colors"
            title="View Details"
          >
            {hasFile ? <Eye className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
          </button>
        </div>
        {getDocumentStatusBadge(document.status)}
      </div>
    </div>
  );
};

const DocumentItem = ({ document, onClick, forceAction = false, isDesigner = true }: DocumentItemProps) => {
  const hasFile = document.status === 'approved' || document.status === 'uploaded' || document.status === 'rejected';
  // For designers, always show action button (upload for pending, view for uploaded)
  // For others, only show if file exists or forceAction is true
  const showAction = isDesigner || forceAction || hasFile;
  const showUploadIcon = isDesigner && !hasFile; // Show upload icon for pending documents when designer
  
  return (
    <div className="w-full flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all cursor-pointer" onClick={onClick}>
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
          {showAction ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClick();
              }}
              className="p-1.5 rounded-md hover:bg-primary/10 text-primary transition-colors"
              title={showUploadIcon ? "Upload Document" : "View Document"}
            >
              {showUploadIcon ? (
                <Upload className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          ) : (
            <span className="w-4" />
          )}
        </div>
        {getDocumentStatusBadge(document.status)}
      </div>
    </div>
  );
};

// Constants for payment calculation
const BOOKING_AMOUNT = 50000;

interface PaymentMilestoneItemProps {
  milestone: PaymentMilestone;
  onActionClick: () => void;
  isBookingAdvance?: boolean;
  showPercentage?: boolean;
  contractValue?: number;
  bookingAmount?: number;
}

const PaymentMilestoneItem = ({
  milestone,
  onActionClick,
  isBookingAdvance = false,
  showPercentage = true,
  contractValue = 0,
  bookingAmount,
}: PaymentMilestoneItemProps) => {
  const effectiveBookingAmount = bookingAmount ?? BOOKING_AMOUNT;
  const remainingValue = Math.max(contractValue - effectiveBookingAmount, 0);
  const displayPercentage =
    !isBookingAdvance && typeof milestone.percentage === 'number'
      ? milestone.percentage
      : 0;
  const displayAmount =
    !isBookingAdvance && milestone.amount === 0 && remainingValue > 0 && displayPercentage > 0
      ? Math.round((remainingValue * displayPercentage) / 100)
      : milestone.amount;

  return (
    <div
      className={`flex items-center justify-between py-3 px-4 rounded-lg border ${
        isBookingAdvance ? 'border-primary/30 bg-primary/5' : 'border-border/50 bg-card'
      }`}
    >
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <p className={`font-medium ${isBookingAdvance ? 'text-primary' : 'text-foreground'}`}>
            {milestone.name}
          </p>
          {isBookingAdvance && (
            <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">Fixed</Badge>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <p className="text-sm font-semibold text-foreground">
            {'\u20B9'}
            {displayAmount.toLocaleString('en-IN')}
          </p>
          {showPercentage && !isBookingAdvance && displayPercentage > 0 && (
            <Badge variant="outline" className="text-xs">
              {displayPercentage}% of remaining
            </Badge>
          )}
        </div>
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
        <Button
          variant={milestone.status === 'paid' ? 'ghost' : 'default'}
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onActionClick();
          }}
          className={
            milestone.status === 'paid' ? 'text-primary hover:text-primary hover:bg-primary/10' : ''
          }
        >
          {milestone.status === 'paid' ? (
            <>
              <Eye className="w-4 h-4 mr-1" />
              View Invoice
            </>
          ) : (
            <>
              <FileUp className="w-4 h-4 mr-1" />
              Actions
            </>
          )}
        </Button>
        {getPaymentStatusBadge(milestone.status)}
      </div>
    </div>
  );
};

interface PaymentStructureProps {
  milestones: PaymentMilestone[];
  onPaymentAction: (milestone: PaymentMilestone) => void;
  contractValue?: number;
}

const PaymentStructureSection = ({
  milestones,
  onPaymentAction,
  contractValue,
}: PaymentStructureProps) => {
  const sortedMilestones = [...(milestones || [])].sort((a, b) => {
    const seqA = a.sequence ?? 0;
    const seqB = b.sequence ?? 0;
    if (seqA !== seqB) return seqA - seqB;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  const bookingAdvance =
    sortedMilestones.find(
      (m) => m.isFixed || m.name.toLowerCase().includes('booking')
    ) || null;

  const otherMilestones = sortedMilestones.filter((m) => m !== bookingAdvance);

  const fallbackContractValue =
    sortedMilestones.length > 0
      ? sortedMilestones.reduce((sum, m) => sum + (Number(m.amount) || 0), 0)
      : 0;

  const effectiveContractValue =
    contractValue !== undefined && contractValue !== null && contractValue > 0
      ? contractValue
      : fallbackContractValue;

  const bookingAmount =
    bookingAdvance?.amount !== undefined && bookingAdvance?.amount !== null
      ? Number(bookingAdvance.amount)
      : BOOKING_AMOUNT;

  const bookingMilestone: PaymentMilestone = bookingAdvance || {
    id: 'booking-advance',
    name: 'Booking Advance',
    percentage: 0,
    amount: bookingAmount,
    dueDate: new Date().toISOString(),
    status: 'pending',
  };

  if (sortedMilestones.length === 0) {
    return (
      <div>
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="w-4 h-4 text-primary" />
          <h4 className="font-semibold text-foreground">Payment Structure & Timelines</h4>
        </div>
        <div className="p-4 rounded-lg border border-dashed border-border/60 text-sm text-muted-foreground">
          No payment milestones yet. Upload the contract to generate the payment structure.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-primary" />
          <h4 className="font-semibold text-foreground">Payment Structure & Timelines</h4>
        </div>
        <div className="text-sm text-muted-foreground">
          Contract Value:{' '}
          <span className="font-semibold text-foreground">
            {'\u20B9'}
            {effectiveContractValue.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <PaymentMilestoneItem
          milestone={bookingMilestone}
          onActionClick={() => onPaymentAction(bookingMilestone)}
          isBookingAdvance={true}
          contractValue={effectiveContractValue}
          bookingAmount={bookingAmount}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {otherMilestones.map((milestone) => (
            <PaymentMilestoneItem
              key={milestone.id}
              milestone={milestone}
              onActionClick={() => onPaymentAction(milestone)}
              contractValue={effectiveContractValue}
              bookingAmount={bookingAmount}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
interface ProjectDetailViewProps {
  project: DesignerProject;
  onDocumentClick: (document: ProjectDocument, documentType: string) => void;
  onPaymentAction: (milestone: PaymentMilestone) => void;
  onSiteValidationClick: (document: ProjectDocument, type: SiteValidationType) => void;
}

const ProjectDetailView = ({ project, onDocumentClick, onPaymentAction, onSiteValidationClick }: ProjectDetailViewProps) => {
  const pmAssigned = project.projectManagerMapped ?? !!(project.projectManagerName || project.projectManagerId);
  const ssName = project.siteSupervisorName;
  const ssAssigned = project.siteSupervisorMapped ?? !!(project.siteSupervisorId || ssName);
  const factoryAssigned = !!project.factoryDetails;

  return (
    <div className="mt-4 pt-4 border-t border-border/50 space-y-6">
      {/* Project Team */}
      <Card className="border border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-primary" />
            <h4 className="font-semibold text-foreground">Project Team</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Homeowner */}
            <div className="p-3 rounded-lg bg-background/80 border border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground mb-1">Homeowner</p>
                  <span className="text-sm font-medium text-primary truncate block">
                    {project.customerName}
                  </span>
                </div>
                <button
                  className="p-1.5 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
                  title="Chat with Homeowner"
                  onClick={() => {
                    const openChat = (window as any).__ikFrontendOpenChat as undefined | ((id: string) => void);
                    if (!openChat || !project.customerId) {
                      toast.error('Unable to open chat right now');
                      return;
                    }
                    openChat(String(project.customerId));
                  }}
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              </div>
            </div>
            {/* Project Manager */}
            <div className="p-3 rounded-lg bg-background/80 border border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground mb-1">Project Manager</p>
                  {pmAssigned ? (
                    <span className="text-sm font-medium text-foreground truncate block">
                      {project.projectManagerName || 'Assigned PM'}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground italic">Not mapped</span>
                  )}
                </div>
                {pmAssigned && (
                  <button
                    className="p-1.5 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
                    title="Chat with Project Manager"
                    onClick={() => {
                      const openChat = (window as any).__ikFrontendOpenChat as undefined | ((id: string) => void);
                      if (!openChat || !project.projectManagerId) {
                        toast.error('Unable to open chat right now');
                        return;
                      }
                      openChat(String(project.projectManagerId));
                    }}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            {/* Site Supervisor */}
            <div className="p-3 rounded-lg bg-background/80 border border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground mb-1">Site Supervisor</p>
                  {ssAssigned ? (
                    <span className="text-sm font-medium text-foreground truncate block">
                      {ssName || 'Assigned SS'}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground italic">Not mapped</span>
                  )}
                </div>
                {ssAssigned && (
                  <button
                    className="p-1.5 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
                    title="Chat with Site Supervisor"
                    onClick={() => {
                      const openChat = (window as any).__ikFrontendOpenChat as undefined | ((id: string) => void);
                      if (!openChat || !project.siteSupervisorId) {
                        toast.error('Unable to open chat right now');
                        return;
                      }
                      openChat(String(project.siteSupervisorId));
                    }}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            {/* Factory */}
            <div className="p-3 rounded-lg bg-background/80 border border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground mb-1">Factory</p>
                  {factoryAssigned ? (
                    <span className="text-sm font-medium text-foreground truncate block">
                      {project.factoryDetails?.name}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground italic">Not mapped</span>
                  )}
                </div>
                {factoryAssigned && (
                  <button
                    className="p-1.5 rounded-md hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
                    title="Chat with Factory"
                    onClick={() => {
                      const openChat = (window as any).__ikFrontendOpenChat as undefined | ((id: string) => void);
                      const factoryId =
                        (project.factoryDetails as any)?.user?.id ||
                        (project.factoryDetails as any)?.userId ||
                        (project.factoryDetails as any)?.id;
                      if (!openChat || !factoryId) {
                        toast.error('Unable to open chat right now');
                        return;
                      }
                      openChat(String(factoryId));
                    }}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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
            <DocumentItem document={project.boq} isDesigner={true} onClick={() => onDocumentClick(project.boq, 'boq')} />
            <DocumentItem document={project.approvalDocument} isDesigner={true} onClick={() => onDocumentClick(project.approvalDocument, 'approvalDocument')} />
            <DocumentItem document={project.productionDrawing} isDesigner={true} onClick={() => onDocumentClick(project.productionDrawing, 'productionDrawing')} />
            <DocumentItem document={project.productionDrawingApproval} isDesigner={true} onClick={() => onDocumentClick(project.productionDrawingApproval, 'productionDrawingApproval')} />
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
            <DocumentItem document={project.electricalDrawing} isDesigner={true} onClick={() => onDocumentClick(project.electricalDrawing, 'electricalDrawing')} />
            <DocumentItem document={project.plumbingDrawing} isDesigner={true} onClick={() => onDocumentClick(project.plumbingDrawing, 'plumbingDrawing')} />
            <DocumentItem document={project.changeRequestDocument} isDesigner={true} onClick={() => onDocumentClick(project.changeRequestDocument, 'changeRequestDocument')} />
            <DocumentItem document={project.warrantyDocument} isDesigner={true} onClick={() => onDocumentClick(project.warrantyDocument, 'warrantyDocument')} />
          </div>
        </CardContent>
      </Card>
    </div>

    {/* Design Docket & Site Validation - Side by Side */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Design Docket Tile */}
      <Card className="border border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <FolderOpen className="w-4 h-4 text-primary" />
            <h4 className="font-semibold text-foreground">Design Docket</h4>
          </div>
          <div className="space-y-2">
            <DocumentItem document={project.designDocket.renders} isDesigner={true} onClick={() => onDocumentClick(project.designDocket.renders, 'renders')} />
            <DocumentItem document={project.designDocket.productionDrawings} isDesigner={true} onClick={() => onDocumentClick(project.designDocket.productionDrawings, 'productionDrawings')} />
            <DocumentItem document={project.designDocket.cutList} isDesigner={true} onClick={() => onDocumentClick(project.designDocket.cutList, 'cutList')} />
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
              onClick={() => onSiteValidationClick(project.floorplanSiteValidation, 'floorplan')} 
            />
            <SiteValidationItem 
              document={project.projectSiteValidation} 
              validationType="project"
              onClick={() => onSiteValidationClick(project.projectSiteValidation, 'project')} 
            />
            <SiteValidationItem 
              document={project.finalSiteValidationReport} 
              validationType="final"
              onClick={() => onSiteValidationClick(project.finalSiteValidationReport, 'final')} 
            />
          </div>
        </CardContent>
      </Card>
    </div>

    {/* Factory Details */}
    {project.factoryDetails && (
      <Card className="border border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Factory className="w-4 h-4 text-primary" />
            <h4 className="font-semibold text-foreground">Factory Details</h4>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name:</span>
              <span className="font-medium text-foreground">{project.factoryDetails.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Location:</span>
              <span className="font-medium text-foreground">{project.factoryDetails.location}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Contact:</span>
              <span className="font-medium text-foreground">{project.factoryDetails.contactPerson}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Phone:</span>
              <span className="font-medium text-foreground">{project.factoryDetails.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Assigned:</span>
              <span className="font-medium text-foreground">
                {new Date(project.factoryDetails.assignedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    )}

    {/* Contract Section - Designer can upload */}
    <ContractSection 
      contractStatus={project.contractStatus}
      contractUrl={project.contractUrl}
      signedAt={project.contractSignedAt}
      isDesigner={true}
      projectId={String(project.id)}
    />

    {/* Payment Structure */}
    <PaymentStructureSection
      milestones={project.paymentMilestones}
      onPaymentAction={onPaymentAction}
      contractValue={project.contractValue ?? 485000}
    />

    {/* Project Roadmap - Editable for Designers */}
    <EditableProjectRoadmap projectId={project.id} isEditable={true} initialProgress={project.progress} />
  </div>
  );
};

const ProjectTile = ({ project }: { project: DesignerProject }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [pmRequested, setPmRequested] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<ProjectDocument | null>(null);
  const [selectedDocumentType, setSelectedDocumentType] = useState<string | null>(null);
  const [selectedMilestone, setSelectedMilestone] = useState<PaymentMilestone | null>(null);
  const [selectedSiteValidation, setSelectedSiteValidation] = useState<{ document: ProjectDocument; type: SiteValidationType } | null>(null);
  const [versionModalOpen, setVersionModalOpen] = useState(false);
  const pmAssigned = project.projectManagerMapped ?? !!(project.projectManagerName || project.projectManagerId);

  const handleDocumentClick = (document: ProjectDocument, documentType: string) => {
    setSelectedDocument(document);
    setSelectedDocumentType(documentType);
    setVersionModalOpen(true);
  };

  const handleSendReminder = (message: string) => {
    // In a real app, this would send to the messages system
    console.log('Sending reminder:', message);
    toast.success(`Payment reminder sent to ${project.customerName}`);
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
                  <span>Homeowner: {project.customerName}</span>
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

          {/* Project Manager Mapping (collapsed state only) */}
          {!isExpanded && (
            <div className={`mt-3 flex items-center justify-between p-3 rounded-lg ${pmAssigned ? 'bg-green-500/5 border border-green-500/20' : 'bg-amber-500/5 border border-amber-500/20'}`}>
              <div className="flex items-center gap-2">
                <UserPlus className={`w-4 h-4 ${pmAssigned ? 'text-green-600' : 'text-amber-600'}`} />
                <span className="text-sm text-muted-foreground">
                  {pmAssigned
                    ? `Project Manager: ${project.projectManagerName || 'Assigned'}`
                    : pmRequested
                      ? 'PM mapping request sent'
                      : 'Project Manager not assigned'}
                </span>
              </div>
              {pmAssigned ? (
                <Badge variant="outline" className="gap-1 border-green-500/30 text-green-600 bg-green-500/10">
                  <CheckCircle2 className="w-3 h-3" />
                  PM Assigned
                </Badge>
              ) : pmRequested ? (
                <Badge variant="outline" className="gap-1 border-green-500/30 text-green-600 bg-green-500/10">
                  <CheckCircle2 className="w-3 h-3" />
                  PM Mapping Requested
                </Badge>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1 h-7 border-amber-500/30 text-amber-600 hover:bg-amber-500/10 hover:text-foreground"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPmRequested(true);
                    toast.success('PM mapping request sent to Project Admin');
                  }}
                >
                  <UserPlus className="w-3 h-3" />
                  Request PM Mapping
                </Button>
              )}
            </div>
          )}

          {/* Expandable Details */}
          {isExpanded && (
            <ProjectDetailView 
              project={project} 
              onDocumentClick={handleDocumentClick}
              onPaymentAction={setSelectedMilestone}
              onSiteValidationClick={(doc, type) => setSelectedSiteValidation({ document: doc, type })}
            />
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
            // Refresh project data
            window.location.reload();
          }}
        />
      )}

      {/* Payment Actions Dialog */}
      {selectedMilestone && (
        <PaymentActionsDialog
          milestone={selectedMilestone}
          project={project}
          isOpen={!!selectedMilestone}
          onClose={() => setSelectedMilestone(null)}
          onSendReminder={handleSendReminder}
        />
      )}

      {/* Site Validation Dialog */}
      {selectedSiteValidation && (
        <SiteValidationDialog
          document={selectedSiteValidation.document}
          validationType={selectedSiteValidation.type}
          projectId={String(project.id)}
          isOpen={!!selectedSiteValidation}
          onClose={() => setSelectedSiteValidation(null)}
          isDesigner={true}
          isFactory={false}
          onUploadSuccess={() => {
            // Refresh project data
            window.location.reload();
          }}
        />
      )}
    </>
  );
};

export const DesignerMyProjectsModule = () => {
  const [projects, setProjects] = useState<DesignerProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const fetchProjects = async () => {
    const token = Token.get();
    if (!token) {
      setError('Not authenticated');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const projectsRes = await ProjectAPI.getAll(token);
      
      if (projectsRes?.success && projectsRes?.projects) {
        // Transform backend response to match DesignerProject type
        const transformedProjects: DesignerProject[] = projectsRes.projects.map((p: any) => ({
          id: String(p.id),
          projectId: p.projectId,
          customerId:
            p.customerId ||
            p.customer_id ||
            p.homeownerId ||
            p.homeowner_id ||
            p.homeowner?.id ||
            p.homeowner?.userId ||
            p.homeowner?.user?.id ||
            p.customer?.id ||
            p.customer?.userId ||
            p.customer?.user?.id ||
            p.ownerId ||
            p.owner?.id ||
            p.owner?.userId ||
            p.userId ||
            p.user?.id ||
            null,
          customerName: p.customerName,
          city: p.city,
          configuration: p.configuration,
          propertyName: p.propertyName,
          startDate: p.startDate,
          eta: p.eta || '',
          status: p.status,
          progress: p.progress || 0,
          boq: p.boq || { id: `boq-${p.id}`, name: 'BOQ Document', status: 'pending' },
          approvalDocument: p.approvalDocument || { id: `ad-${p.id}`, name: 'Design Approval', status: 'pending' },
          productionDrawing: p.productionDrawing || { id: `pd-${p.id}`, name: 'Production Drawing', status: 'pending' },
          productionDrawingApproval: p.productionDrawingApproval || { id: `pda-${p.id}`, name: 'Production Drawing Approval', status: 'pending' },
          warrantyDocument: p.warrantyDocument || { id: `wd-${p.id}`, name: 'Warranty Document', status: 'pending' },
          electricalDrawing: p.electricalDrawing || { id: `ed-${p.id}`, name: 'Electrical Drawing', status: 'pending' },
          plumbingDrawing: p.plumbingDrawing || { id: `pld-${p.id}`, name: 'Plumbing Drawing', status: 'pending' },
          changeRequestDocument: p.changeRequestDocument || { id: `cr-${p.id}`, name: 'Change Request', status: 'pending' },
          contractStatus: p.contractStatus || 'pending',
          contractUrl: p.contractUrl,
          contractSignedAt: p.contractSignedAt,
          contractValue: p.contractValue ?? p.contract_value ?? null,
          contractCurrency: p.contractCurrency ?? p.contract_currency ?? p.currency ?? null,
          designDocket: p.designDocket || {
            renders: { id: `dd-r-${p.id}`, name: 'Renders', status: 'pending' },
            productionDrawings: { id: `dd-pd-${p.id}`, name: 'Production Drawings', status: 'pending' },
            cutList: { id: `dd-cl-${p.id}`, name: 'Cut List', status: 'pending' },
          },
          siteValidationStatus: p.siteValidationStatus || 'pending',
          floorplanSiteValidation: p.floorplanSiteValidation || { id: `fsv-${p.id}`, name: 'Floorplan Site Validation', status: 'pending' },
          projectSiteValidation: p.projectSiteValidation || { id: `psv-${p.id}`, name: 'Project Site Validation', status: 'pending' },
          finalSiteValidationReport: p.finalSiteValidationReport || { id: `fsvr-${p.id}`, name: 'Final Site Validation Report', status: 'pending' },
          finisherMaterials: p.finisherMaterials || [],
          factoryDetails: p.factoryDetails,
          projectManagerName:
            p.projectManagerName || p.projectManager?.name || p.projectManager?.user?.name || null,
          projectManagerId:
            p.projectManagerId ||
            p.projectManager?.id ||
            p.projectManager?.userId ||
            p.projectManager?.user?.id ||
            p.pmUserId ||
            null,
          projectManagerMapped: p.projectManagerMapped ?? p.pmMapped ?? undefined,
          siteSupervisorName:
            p.siteSupervisorName || p.siteSupervisor?.name || p.siteSupervisor?.user?.name || null,
          siteSupervisorId:
            p.siteSupervisorId ||
            p.siteSupervisor?.id ||
            p.siteSupervisor?.userId ||
            p.siteSupervisor?.user?.id ||
            p.ssUserId ||
            null,
          siteSupervisorMapped: p.siteSupervisorMapped ?? p.ssMapped ?? undefined,
          paymentMilestones: p.paymentMilestones || [],
        }));
        setProjects(transformedProjects);
      } else if (projectsRes?.projects) {
        // Same transformation for non-success responses
        const transformedProjects: DesignerProject[] = projectsRes.projects.map((p: any) => ({
          id: String(p.id),
          projectId: p.projectId,
          customerId:
            p.customerId ||
            p.customer_id ||
            p.homeownerId ||
            p.homeowner_id ||
            p.homeowner?.id ||
            p.homeowner?.userId ||
            p.homeowner?.user?.id ||
            p.customer?.id ||
            p.customer?.userId ||
            p.customer?.user?.id ||
            p.ownerId ||
            p.owner?.id ||
            p.owner?.userId ||
            p.userId ||
            p.user?.id ||
            null,
          customerName: p.customerName,
          city: p.city,
          configuration: p.configuration,
          propertyName: p.propertyName,
          startDate: p.startDate,
          eta: p.eta || '',
          status: p.status,
          progress: p.progress || 0,
          boq: p.boq || { id: `boq-${p.id}`, name: 'BOQ Document', status: 'pending' },
          approvalDocument: p.approvalDocument || { id: `ad-${p.id}`, name: 'Design Approval', status: 'pending' },
          productionDrawing: p.productionDrawing || { id: `pd-${p.id}`, name: 'Production Drawing', status: 'pending' },
          productionDrawingApproval: p.productionDrawingApproval || { id: `pda-${p.id}`, name: 'Production Drawing Approval', status: 'pending' },
          warrantyDocument: p.warrantyDocument || { id: `wd-${p.id}`, name: 'Warranty Document', status: 'pending' },
          electricalDrawing: p.electricalDrawing || { id: `ed-${p.id}`, name: 'Electrical Drawing', status: 'pending' },
          plumbingDrawing: p.plumbingDrawing || { id: `pld-${p.id}`, name: 'Plumbing Drawing', status: 'pending' },
          changeRequestDocument: p.changeRequestDocument || { id: `cr-${p.id}`, name: 'Change Request', status: 'pending' },
          contractStatus: p.contractStatus || 'pending',
          contractUrl: p.contractUrl,
          contractSignedAt: p.contractSignedAt,
          contractValue: p.contractValue ?? p.contract_value ?? null,
          contractCurrency: p.contractCurrency ?? p.contract_currency ?? p.currency ?? null,
          designDocket: p.designDocket || {
            renders: { id: `dd-r-${p.id}`, name: 'Renders', status: 'pending' },
            productionDrawings: { id: `dd-pd-${p.id}`, name: 'Production Drawings', status: 'pending' },
            cutList: { id: `dd-cl-${p.id}`, name: 'Cut List', status: 'pending' },
          },
          siteValidationStatus: p.siteValidationStatus || 'pending',
          floorplanSiteValidation: p.floorplanSiteValidation || { id: `fsv-${p.id}`, name: 'Floorplan Site Validation', status: 'pending' },
          projectSiteValidation: p.projectSiteValidation || { id: `psv-${p.id}`, name: 'Project Site Validation', status: 'pending' },
          finalSiteValidationReport: p.finalSiteValidationReport || { id: `fsvr-${p.id}`, name: 'Final Site Validation Report', status: 'pending' },
          finisherMaterials: p.finisherMaterials || [],
          factoryDetails: p.factoryDetails,
          projectManagerName:
            p.projectManagerName || p.projectManager?.name || p.projectManager?.user?.name || null,
          projectManagerId:
            p.projectManagerId ||
            p.projectManager?.id ||
            p.projectManager?.userId ||
            p.projectManager?.user?.id ||
            p.pmUserId ||
            null,
          projectManagerMapped: p.projectManagerMapped ?? p.pmMapped ?? undefined,
          siteSupervisorName:
            p.siteSupervisorName || p.siteSupervisor?.name || p.siteSupervisor?.user?.name || null,
          siteSupervisorId:
            p.siteSupervisorId ||
            p.siteSupervisor?.id ||
            p.siteSupervisor?.userId ||
            p.siteSupervisor?.user?.id ||
            p.ssUserId ||
            null,
          siteSupervisorMapped: p.siteSupervisorMapped ?? p.ssMapped ?? undefined,
          paymentMilestones: p.paymentMilestones || [],
        }));
        setProjects(transformedProjects);
      }
    } catch (err: any) {
      console.error('Error fetching projects:', err);
      setError(err?.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading projects...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground mb-2">Error Loading Projects</h2>
            <p className="text-muted-foreground">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 lg:p-8 space-y-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground">My Projects</h2>
            <p className="text-muted-foreground">Manage and track all your assigned projects</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="text-sm">
              {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
            </Badge>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Project
            </Button>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No projects found</p>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first project for a homeowner to get started
            </p>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Project
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((project) => (
              <ProjectTile key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>

      <CreateProjectDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onProjectCreated={() => {
          fetchProjects();
        }}
      />
    </>
  );
};
