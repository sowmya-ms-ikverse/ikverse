import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  User, 
  FileText, 
  Eye, 
  Download, 
  Upload,
  Package,
  CheckCircle2,
  Clock,
  Circle,
  Receipt,
  Edit2,
  FolderOpen,
  AlertCircle
} from 'lucide-react';
import { 
  type FactoryProject, 
  type FactoryDocument,
  type FactoryRoadmapStageData,
  type FactoryPaymentItem
} from '@/types/factory';
import { FactoryDocumentViewerDialog } from './FactoryDocumentViewerDialog';
import { SiteValidationDialog, type SiteValidationType } from '@/components/projects/SiteValidationDialog';
import { type ProjectDocument } from '@/types/designerProjects';
import { toast } from 'sonner';
import { FactoryAPI, ProjectAPI, Token } from '@/lib/api';

// Document Status helpers
const getDocumentStatusIcon = (hasFile: boolean) => {
  if (hasFile) {
    return <CheckCircle2 className="w-4 h-4 text-green-600" />;
  }
  return <Clock className="w-4 h-4 text-muted-foreground" />;
};

const getDocumentStatusBadge = (hasFile: boolean, canUpload: boolean) => {
  if (hasFile) {
    return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">uploaded</Badge>;
  }
  if (canUpload) {
    return <Badge variant="outline" className="bg-muted text-muted-foreground border-border">pending</Badge>;
  }
  return <Badge variant="outline" className="bg-muted text-muted-foreground border-border">pending</Badge>;
};

// Document Item Component - Designer style with dialog
interface DocumentItemProps {
  doc: FactoryDocument;
  onClick: () => void;
  /** If true, always show the eye action even when the document has no file yet (e.g. Site Validation). */
  forceAction?: boolean;
}

const DocumentItem = ({ doc, onClick, forceAction = false }: DocumentItemProps) => {
  const hasFile = !!doc.fileUrl;
  const showAction = forceAction || hasFile;

  return (
    <div className="w-full flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-all">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        {getDocumentStatusIcon(hasFile)}
        <span className="text-sm font-medium text-foreground truncate">{doc.name}</span>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {doc.uploadedAt && (
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {doc.uploadedAt}
          </span>
        )}
        <div className="w-8 flex justify-center">
          {showAction ? (
            <button
              onClick={onClick}
              className="p-1.5 rounded-md hover:bg-primary/10 text-primary transition-colors"
              title="Open"
            >
              <Eye className="w-4 h-4" />
            </button>
          ) : (
            <span className="w-4" />
          )}
        </div>
        {getDocumentStatusBadge(hasFile, doc.canUpload)}
      </div>
    </div>
  );
};

// Factory Roadmap Component - Editable Designer-style vertical layout
interface FactoryRoadmapProps {
  stages: FactoryRoadmapStageData[];
  onStagesUpdate?: (stages: FactoryRoadmapStageData[]) => void;
}

const FactoryRoadmap = ({ stages: initialStages, onStagesUpdate }: FactoryRoadmapProps) => {
  const [stages, setStages] = useState(initialStages);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStages, setEditingStages] = useState<FactoryRoadmapStageData[]>([]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'in_progress':
        return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      default:
        return 'bg-background text-muted-foreground/60 border-border';
    }
  };

  const getStageIconStyles = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 border-green-500 text-green-600';
      case 'in_progress':
        return 'bg-amber-500/10 border-amber-500 text-amber-600';
      default:
        return 'bg-muted border-border text-muted-foreground/50';
    }
  };

  const getStageTextStyles = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'in_progress':
        return 'text-amber-600';
      default:
        return 'text-muted-foreground/60';
    }
  };

  const getBorderStyles = (status: string) => {
    switch (status) {
      case 'completed':
        return 'border-green-500/30';
      case 'in_progress':
        return 'border-amber-500/30';
      default:
        return 'border-border/50';
    }
  };

  const handleOpenEditor = () => {
    setEditingStages(JSON.parse(JSON.stringify(stages)));
    setIsDialogOpen(true);
  };

  const toggleSubstageStatus = (stageIndex: number, substageIndex: number) => {
    setEditingStages(prev => {
      const updated = JSON.parse(JSON.stringify(prev));
      const substage = updated[stageIndex].substages[substageIndex];
      
      // Cycle through statuses: pending -> current -> completed -> pending
      if (substage.status === 'pending') {
        substage.status = 'current';
      } else if (substage.status === 'current') {
        substage.status = 'completed';
      } else {
        substage.status = 'pending';
      }
      
      // Update parent stage status
      updateStageStatus(updated);
      return updated;
    });
  };

  const updateStageStatus = (stagesToUpdate: FactoryRoadmapStageData[]) => {
    stagesToUpdate.forEach((stage, index) => {
      const allCompleted = stage.substages.every(s => s.status === 'completed');
      const hasAnyProgress = stage.substages.some(s => s.status === 'completed' || s.status === 'current');
      
      if (allCompleted) {
        stage.status = 'completed';
      } else if (hasAnyProgress) {
        stage.status = 'in_progress';
      } else {
        stage.status = 'pending';
      }
    });
  };

  const handleSave = () => {
    setStages(editingStages);
    onStagesUpdate?.(editingStages);
    setIsDialogOpen(false);
    toast.success('Project roadmap updated successfully');
  };

  return (
    <>
      <div className="mt-6 pt-4 border-t border-border/50">
        <div className="flex items-center justify-between mb-5">
          <h4 className="text-sm font-semibold text-foreground">Project Roadmap</h4>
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
        
        <div className="space-y-4">
          {stages.map((stage, stageIndex) => (
            <div key={stage.id} className="relative">
              {/* Stage Header */}
              <div className="flex items-center gap-3 mb-2">
                <div className={`
                  w-7 h-7 rounded-full flex items-center justify-center border-2
                  ${getStageIconStyles(stage.status)}
                `}>
                  {stage.status === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : stage.status === 'in_progress' ? (
                    <Clock className="w-4 h-4" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                </div>
                <span className={`text-sm font-semibold ${getStageTextStyles(stage.status)}`}>
                  {stage.name}
                </span>
              </div>
              
              {/* Sub-stages */}
              <div className={`
                ml-3.5 pl-6 border-l-2 pb-2
                ${getBorderStyles(stage.status)}
                ${stageIndex === stages.length - 1 ? 'border-transparent' : ''}
              `}>
                <div className="flex flex-wrap gap-2">
                  {stage.substages.map((substage) => (
                    <span
                      key={substage.id}
                      className={`text-xs px-2.5 py-1 rounded-full border ${getStatusColor(substage.status === 'current' ? 'in_progress' : substage.status)}`}
                    >
                      {substage.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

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
                <div className="flex items-center justify-between">
                  <h5 className="font-semibold text-foreground">{stage.name}</h5>
                  <Badge variant="outline" className={getStatusColor(stage.status)}>
                    {stage.status === 'in_progress' ? 'in progress' : stage.status}
                  </Badge>
                </div>
                
                <div className="flex flex-wrap gap-2 pl-4">
                  {stage.substages.map((substage, subIndex) => (
                    <button
                      key={substage.id}
                      onClick={() => toggleSubstageStatus(stageIndex, subIndex)}
                      className={`
                        text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer
                        hover:ring-2 hover:ring-primary/30
                        ${getStatusColor(substage.status === 'current' ? 'in_progress' : substage.status)}
                      `}
                    >
                      {substage.status === 'completed' && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                      {substage.status === 'current' && <Clock className="w-3 h-3 inline mr-1" />}
                      {substage.name}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Payment Structure Component
const PaymentStructure = ({ payments, projectId }: { payments: FactoryPaymentItem[]; projectId: string }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleView = (payment: FactoryPaymentItem) => {
    if (payment.invoiceUrl) {
      window.open(payment.invoiceUrl, '_blank');
    }
  };

  const handleDownload = (payment: FactoryPaymentItem) => {
    if (payment.invoiceUrl) {
      const link = document.createElement('a');
      link.href = payment.invoiceUrl;
      link.download = `invoice-${payment.milestone}.pdf`;
      link.click();
    }
  };

  const handleUploadClick = (id: string) => {
    setUploadingId(id);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && uploadingId) {
      try {
        setUploading(true);
        const token = Token.get();
        if (!token) {
          toast.error('Please login to upload invoice');
          return;
        }

        // Find the payment milestone
        const payment = payments.find(p => p.id === uploadingId);
        if (!payment) {
          toast.error('Payment milestone not found');
          return;
        }

        // Upload invoice using ProjectAPI
        const response = await ProjectAPI.uploadInvoice(projectId, payment.id, file, token);
        
        if (response.success) {
          toast.success(`Invoice uploaded for ${payment.milestone}`);
          // Reload the page to refresh data
          window.location.reload();
        } else {
          toast.error(response.error || 'Failed to upload invoice');
        }
      } catch (error: any) {
        console.error('Error uploading invoice:', error);
        toast.error(error?.message || 'Failed to upload invoice');
      } finally {
        setUploading(false);
        setUploadingId(null);
        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-700 border-green-300">Paid</Badge>;
      case 'invoiced':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-300">Invoiced</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Receipt className="w-4 h-4 text-primary" />
        Payment Structure & Timelines
      </h4>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={handleFileChange}
      />
      <div className="space-y-2">
        {payments.map((payment) => (
          <div key={payment.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-3">
              <div>
                <p className="text-sm font-medium text-foreground">{payment.milestone}</p>
                <p className="text-xs text-muted-foreground">
                  ₹{payment.amount.toLocaleString()}
                  {payment.invoiceDate && ` • ${payment.invoiceDate}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {getStatusBadge(payment.status)}
              {payment.invoiceUrl && (
                <>
                  <Button variant="ghost" size="sm" onClick={() => handleView(payment)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDownload(payment)}>
                    <Download className="w-4 h-4" />
                  </Button>
                </>
              )}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleUploadClick(payment.id)}
                disabled={uploading}
              >
                <Upload className="w-4 h-4 mr-1" />
                {uploading && uploadingId === payment.id ? 'Uploading...' : payment.invoiceUrl ? 'Re-upload' : 'Upload'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Project Tile Component
const FactoryProjectTile = ({ project }: { project: FactoryProject }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<FactoryDocument | null>(null);
  const [selectedSiteValidation, setSelectedSiteValidation] = useState<{ document: ProjectDocument; type: SiteValidationType; projectId: string } | null>(null);
  const [roadmapStages, setRoadmapStages] = useState<FactoryRoadmapStageData[]>(project.roadmap);

  const handleDocumentUpload = (file: File) => {
    toast.success(`${file.name} uploaded successfully`);
  };

  const handleRoadmapUpdate = async (stages: FactoryRoadmapStageData[]) => {
    try {
      const token = Token.get();
      if (!token) {
        toast.error('Please login to update roadmap');
        return;
      }

      // Transform factory roadmap format to backend format
      const roadmapData = stages.map(stage => ({
        id: stage.id,
        name: stage.name,
        status: stage.status === 'in_progress' ? 'current' : stage.status,
        subStages: stage.substages.map(sub => ({
          id: sub.id,
          name: sub.name,
          status: sub.status === 'current' ? 'current' : sub.status,
        })),
      }));

      // Call backend API to update roadmap
      const response = await ProjectAPI.updateRoadmap(project.id, roadmapData, token);
      
      if (response.success) {
        setRoadmapStages(stages);
        toast.success('Project roadmap updated successfully');
      } else {
        toast.error(response.error || 'Failed to update roadmap');
      }
    } catch (error: any) {
      console.error('Error updating roadmap:', error);
      toast.error(error?.message || 'Failed to update roadmap');
    }
  };

  return (
    <Card className="border-border/50">
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleTrigger className="w-full">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-xl bg-primary/10">
                  <Package className="w-5 h-5 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">{project.projectName}</p>
                  <p className="text-sm text-muted-foreground">{project.projectId}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right hidden md:block">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="w-4 h-4" />
                    {project.designerName}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {project.siteLocation}
                  </div>
                </div>
                <Badge variant={project.status === 'active' ? 'default' : 'secondary'}>
                  {project.status}
                </Badge>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardContent>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0 space-y-6">
            {/* Site Details */}
            <div className="p-4 bg-muted/30 rounded-xl">
              <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                Site Details
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Address</p>
                  <p className="font-medium text-foreground">{project.siteDetails.address}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">City</p>
                  <p className="font-medium text-foreground">{project.siteDetails.city}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">State</p>
                  <p className="font-medium text-foreground">{project.siteDetails.state}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Pincode</p>
                  <p className="font-medium text-foreground">{project.siteDetails.pincode}</p>
                </div>
              </div>
            </div>

            {/* Units to be Manufactured */}
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-2">Units to be Manufactured</h4>
              <div className="flex flex-wrap gap-2">
                {project.units.map((unit) => (
                  <Badge key={unit} variant="secondary">{unit}</Badge>
                ))}
              </div>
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
                    {project.documents.filter(d => ['render', 'production_drawing', 'cut_list'].includes(d.type)).map((doc) => (
                      <DocumentItem key={doc.id} doc={doc} onClick={() => setSelectedDocument(doc)} />
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Site Validation Tile */}
              <Card className="border border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle className="w-4 h-4 text-primary" />
                    <h4 className="font-semibold text-foreground">Site Validation</h4>
                  </div>
                  <div className="space-y-2">
                    {project.documents.filter(d => ['floorplan_validation', 'project_validation', 'final_validation_report'].includes(d.type)).map((doc) => {
                      const validationType: SiteValidationType = 
                        doc.type === 'floorplan_validation' ? 'floorplan' : 
                        doc.type === 'project_validation' ? 'project' : 'final';
                      
                      // Convert FactoryDocument to ProjectDocument format for SiteValidationDialog
                      const projectDoc: ProjectDocument = {
                        id: doc.id,
                        name: doc.name,
                        status: doc.fileUrl ? 'uploaded' : 'pending',
                        uploadedAt: doc.uploadedAt
                      };
                      
                      return (
                        <DocumentItem 
                          key={doc.id} 
                          doc={doc} 
                          forceAction
                          onClick={() => setSelectedSiteValidation({ document: projectDoc, type: validationType, projectId: project.id })} 
                        />
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Project Roadmap */}
            <FactoryRoadmap stages={roadmapStages} onStagesUpdate={handleRoadmapUpdate} />

            {/* Payment Structure */}
            <PaymentStructure payments={project.payments} projectId={project.id} />
          </CardContent>
        </CollapsibleContent>
      </Collapsible>

      {/* Document Viewer Dialog */}
      {selectedDocument && (
        <FactoryDocumentViewerDialog
          document={selectedDocument}
          isOpen={!!selectedDocument}
          onClose={() => setSelectedDocument(null)}
          onUpload={handleDocumentUpload}
        />
      )}

      {/* Site Validation Dialog */}
      {selectedSiteValidation && (
        <SiteValidationDialog
          document={selectedSiteValidation.document}
          validationType={selectedSiteValidation.type}
          projectId={selectedSiteValidation.projectId}
          isOpen={!!selectedSiteValidation}
          onClose={() => setSelectedSiteValidation(null)}
          isDesigner={false}
          isFactory={true}
        />
      )}
    </Card>
  );
};

export function FactoryProjectsModule() {
  const [projects, setProjects] = useState<FactoryProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('FactoryProjectsModule: Component mounted, fetching projects...');
    fetchProjects();
  }, []);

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

      const response = await FactoryAPI.getProjects(token);
      console.log('Factory Projects API Response:', response);
      
      if (response.success && response.projects && Array.isArray(response.projects)) {
        // Backend already returns data in FactoryProject format
        setProjects(response.projects);
      } else {
        setError('No projects found');
        setProjects([]);
      }
    } catch (err: any) {
      console.error('Error fetching projects:', err);
      setError(err?.message || 'Failed to load projects');
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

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

  const showError = error && projects.length === 0;

  console.log('FactoryProjectsModule: Rendering', { loading, error, projectsCount: projects.length });

  if (showError) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={fetchProjects}>Retry</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">My Projects</h2>
          <p className="text-muted-foreground">Manage all factory projects</p>
        </div>
        <Badge variant="secondary" className="text-sm">
          {projects.length} {projects.length === 1 ? 'Project' : 'Projects'}
        </Badge>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No projects found</p>
          <p className="text-sm text-muted-foreground">
            Projects assigned to your factory will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <FactoryProjectTile key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
