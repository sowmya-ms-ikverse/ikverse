import { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  Eye, 
  Download, 
  Upload, 
  Calendar,
  Clock,
  CheckCircle2,
  User,
  Send,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { type ProjectDocument } from '@/types/designerProjects';
import { ProjectAPI, Token } from '@/lib/api';

export type SiteValidationType = 'floorplan' | 'project' | 'final';

interface ApprovalStatus {
  homeowner: 'pending' | 'approved';
  designer: 'pending' | 'approved';
  projectManager: 'pending' | 'approved';
}

interface SiteValidationDialogProps {
  document: ProjectDocument;
  validationType: SiteValidationType;
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
  isDesigner?: boolean;
  isFactory?: boolean;
  onUploadSuccess?: () => void;
}

// Document type mapping for site validation
const getDocumentTypeForValidation = (validationType: SiteValidationType): string => {
  const mapping = {
    floorplan: 'floorplanSiteValidation',
    project: 'projectSiteValidation',
    final: 'finalSiteValidationReport',
  };
  return mapping[validationType];
};

export const SiteValidationDialog = ({ 
  document, 
  validationType,
  projectId,
  isOpen, 
  onClose,
  isDesigner = false,
  isFactory = false,
  onUploadSuccess
}: SiteValidationDialogProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [changeRequest, setChangeRequest] = useState('');
  const [isQcCompleted, setIsQcCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [siteValidationData, setSiteValidationData] = useState<any>(null);
  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus>({
    homeowner: 'pending',
    designer: 'pending',
    projectManager: 'pending'
  });
  
  // Document versions from API
  const [fileVersions, setFileVersions] = useState<any[]>([]);

  const hasFile = document.status === 'approved' || document.status === 'uploaded' || document.status === 'rejected';
  const canShowSchedule = isDesigner || isFactory;
  const canEditSchedule = isDesigner;
  const canUpload = isDesigner || isFactory;
  const documentType = getDocumentTypeForValidation(validationType);

  // Fetch site validation data and document versions when dialog opens
  useEffect(() => {
    if (isOpen && projectId) {
      fetchSiteValidationData();
      fetchDocumentVersions();
    }
  }, [isOpen, projectId, validationType]);

  const fetchSiteValidationData = async () => {
    try {
      setLoading(true);
      const token = Token.get();
      if (!token) return;

      const response = await ProjectAPI.getSiteValidation(projectId, validationType, token);
      if (response.success && response.siteValidation) {
        setSiteValidationData(response.siteValidation);
        
        // Set scheduled date/time if available
        if (response.siteValidation.scheduledAt) {
          const scheduled = new Date(response.siteValidation.scheduledAt);
          setScheduledDate(scheduled.toISOString().split('T')[0]);
          setScheduledTime(scheduled.toTimeString().slice(0, 5)); // HH:MM format
        }
      }
    } catch (error: any) {
      console.error('Error fetching site validation data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDocumentVersions = async () => {
    try {
      const token = Token.get();
      if (!token) return;

      const response = await ProjectAPI.getDocumentVersions(projectId, documentType, token);
      if (response.success && response.versions) {
        // Sort by version number descending (latest first) and take only latest 2 versions
        const allVersions = response.versions || [];
        const sortedVersions = allVersions.sort((a: any, b: any) => b.version - a.version);
        const latestTwoVersions = sortedVersions.slice(0, 2);
        setFileVersions(latestTwoVersions);
      }
    } catch (error: any) {
      console.error('Error fetching document versions:', error);
    }
  };

  const handleView = () => {
    if (document.fileUrl) {
      window.open(document.fileUrl, '_blank');
    } else {
      toast.info('No file available to view');
    }
  };

  const handleDownload = () => {
    if (document.fileUrl) {
      const link = document.createElement('a');
      link.href = document.fileUrl;
      link.download = document.name;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Download started');
    } else {
      toast.info('No file available to download');
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const token = Token.get();
      if (!token) {
        toast.error('Please login to continue');
        return;
      }

      const response = await ProjectAPI.uploadDocument(
        projectId,
        file,
        documentType,
        document.name,
        token
      );

      if (response.success) {
        toast.success(`"${file.name}" uploaded successfully`);
        await fetchDocumentVersions();
        onUploadSuccess?.();
      }
    } catch (error: any) {
      console.error('Error uploading document:', error);
      toast.error(error.message || 'Failed to upload document');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleScheduleSave = async () => {
    if (!canEditSchedule) return;
    if (!scheduledDate || !scheduledTime) {
      toast.error('Please select both date and time');
      return;
    }

    try {
      setSavingSchedule(true);
      const token = Token.get();
      if (!token) {
        toast.error('Please login to continue');
        return;
      }

      // Combine date and time into ISO string
      const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();

      const response = await ProjectAPI.scheduleSiteValidation(
        projectId,
        validationType,
        scheduledAt,
        changeRequest || undefined,
        token
      );

      if (response.success) {
        toast.success(`Site validation scheduled for ${scheduledDate} at ${scheduledTime}`);
        await fetchSiteValidationData();
      }
    } catch (error: any) {
      console.error('Error scheduling site validation:', error);
      toast.error(error.message || 'Failed to schedule site validation');
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleChangeRequestSubmit = () => {
    if (changeRequest.trim()) {
      toast.success('Change request submitted');
      setChangeRequest('');
    }
  };

  const handleSendApprovalRequest = (role: keyof ApprovalStatus) => {
    toast.success(`Approval request sent to ${role.charAt(0).toUpperCase() + role.slice(1)}`);
  };

  const handleToggleQc = () => {
    setIsQcCompleted(!isQcCompleted);
    toast.success(isQcCompleted ? 'QC status cleared' : 'QC marked as completed');
  };

  // Render different content based on validation type
  const renderContent = () => {
    // Common elements
    const statusSection = (
      <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-muted/30 border border-border/50">
        <span className="font-medium">Status</span>
        <Badge variant="outline" className={
          document.status === 'approved' ? 'bg-green-500/10 text-green-600 border-green-500/20' :
          document.status === 'uploaded' ? 'bg-blue-500/10 text-blue-600 border-blue-500/20' :
          'bg-muted text-muted-foreground border-border'
        }>
          {document.status}
        </Badge>
      </div>
    );

    const viewDownloadButtons = hasFile && (
      <div className="flex gap-2">
        <Button onClick={handleView} variant="outline" className="flex-1">
          <Eye className="w-4 h-4 mr-2" />
          View
        </Button>
        <Button onClick={handleDownload} variant="outline" className="flex-1">
          <Download className="w-4 h-4 mr-2" />
          Download
        </Button>
      </div>
    );

    const uploadSection = canUpload && (
      <>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          onChange={handleFileChange}
        />
        <Button 
          onClick={handleUploadClick} 
          variant={hasFile ? 'outline' : 'default'} 
          className="w-full"
          disabled={uploading}
        >
          {uploading ? (
            <>
              <span className="animate-spin mr-2">⏳</span>
              Uploading...
            </>
          ) : (
            <>
              {hasFile ? <RefreshCw className="w-4 h-4 mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
              {hasFile ? 'Update Version' : 'Upload Report'}
            </>
          )}
        </Button>
      </>
    );

    // Scheduled date display - visible to all users (read-only for homeowners)
    const scheduledDateDisplay = siteValidationData?.scheduledAt && (
      <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
        <div className="flex items-center gap-2 mb-2">
          <Calendar className="w-4 h-4 text-primary" />
          <h5 className="font-medium text-foreground">Scheduled Date & Time</h5>
        </div>
        <p className="text-sm font-semibold text-foreground">
          {new Date(siteValidationData.scheduledAt).toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
        {siteValidationData.notes && (
          <p className="text-xs text-muted-foreground mt-2">
            <span className="font-medium">Notes:</span> {siteValidationData.notes}
          </p>
        )}
      </div>
    );

    // Schedule section - visible for Designer + Factory; only Designer can edit
    const scheduleSection = canShowSchedule && (
      <div className="space-y-3 p-4 rounded-lg border border-border/50">
        <h5 className="font-medium flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" />
          {siteValidationData?.scheduledAt ? 'Update Schedule' : 'Schedule Site Validation'}
        </h5>
        {scheduledDateDisplay && !canEditSchedule && (
          <div className="p-3 rounded-lg bg-muted/30">
            <p className="text-xs text-muted-foreground mb-1">Current Schedule:</p>
            <p className="text-sm font-medium">
              {new Date(siteValidationData.scheduledAt).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Date</Label>
            <Input 
              type="date" 
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              disabled={!canEditSchedule}
            />
          </div>
          <div>
            <Label className="text-xs">Time</Label>
            <Input 
              type="time" 
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              disabled={!canEditSchedule}
            />
          </div>
        </div>
        <Button 
          size="sm" 
          onClick={handleScheduleSave} 
          className="w-full" 
          disabled={!canEditSchedule || savingSchedule || !scheduledDate || !scheduledTime}
        >
          {savingSchedule ? 'Saving...' : siteValidationData?.scheduledAt ? 'Update Schedule' : 'Save Schedule'}
        </Button>
        {!canEditSchedule && (
          <p className="text-xs text-muted-foreground">
            Only the designer can set or update the schedule.
          </p>
        )}
      </div>
    );

    // Change request section - available for all document types
    const changeRequestSection = (
      <div className="space-y-3">
        <Label className="text-sm font-medium">Change Requests</Label>
        <Textarea 
          placeholder="Enter any change requests or notes..."
          value={changeRequest}
          onChange={(e) => setChangeRequest(e.target.value)}
          rows={3}
        />
        <Button 
          size="sm" 
          variant="outline" 
          onClick={handleChangeRequestSubmit}
          disabled={!changeRequest.trim()}
          className="w-full"
        >
          Submit Change Request
        </Button>
      </div>
    );

    // File version history - available for all document types when files exist (Latest 2 only)
    const versionHistory = fileVersions.length > 0 && (
      <div className="space-y-3">
        <h5 className="font-medium text-sm">Version History (Latest & Previous)</h5>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {fileVersions.map((version, index) => (
            <div 
              key={version.id} 
              className="flex items-center justify-between p-2 rounded-lg bg-muted/30 text-sm"
            >
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">v{version.version}</Badge>
                {index === 0 && (
                  <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                    Latest
                  </Badge>
                )}
                {index === 1 && (
                  <Badge variant="outline" className="text-xs bg-muted text-muted-foreground border-border">
                    Previous
                  </Badge>
                )}
                <span className="text-muted-foreground">
                  {new Date(version.uploadedAt).toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="w-3 h-3" />
                <span className="text-xs">{version.uploadedBy}</span>
                {version.fileUrl && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(version.fileUrl, '_blank')}
                    className="h-6 px-2"
                  >
                    <Eye className="w-3 h-3" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );

    // Final validation specific content
    const finalValidationContent = validationType === 'final' && (
      <>
        {/* QC Status */}
        <div className="p-4 rounded-lg border border-border/50">
          <div className="flex items-center justify-between">
            <h5 className="font-medium">QC Completed</h5>
            <Button 
              variant={isQcCompleted ? 'default' : 'outline'} 
              size="sm"
              onClick={handleToggleQc}
            >
              {isQcCompleted ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Completed
                </>
              ) : (
                'Mark Complete'
              )}
            </Button>
          </div>
        </div>

        <Separator />

        {/* Approval Status */}
        <div className="space-y-3">
          <h5 className="font-medium">Approval Status</h5>
          
          {(['homeowner', 'designer', 'projectManager'] as const).map((role) => (
            <div 
              key={role} 
              className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50"
            >
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <span className="capitalize">
                  {role === 'projectManager' ? 'Project Manager' : role}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {approvalStatus[role] === 'approved' ? (
                  <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Approved
                  </Badge>
                ) : (
                  <>
                    <Badge variant="outline" className="bg-muted text-muted-foreground">
                      <Clock className="w-3 h-3 mr-1" />
                      Pending
                    </Badge>
                    {isDesigner && (
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleSendApprovalRequest(role)}
                        className="h-7 px-2"
                      >
                        <Send className="w-3 h-3" />
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </>
    );

    return (
      <div className="space-y-4">
        {statusSection}
        
        {/* Show scheduled date prominently for all users */}
        {scheduledDateDisplay}
        
        {document.uploadedAt && (
          <div className="flex items-center justify-between py-2 px-4 rounded-lg bg-muted/30 border border-border/50">
            <span className="text-muted-foreground text-sm">Last Updated</span>
            <span className="text-sm font-medium">
              {new Date(document.uploadedAt).toLocaleDateString('en-GB', { 
                day: '2-digit', 
                month: 'short', 
                year: 'numeric' 
              })}
            </span>
          </div>
        )}

        {viewDownloadButtons}
        
        {scheduleSection}
        
        {uploadSection}
        
        {versionHistory}
        
        {changeRequestSection}
        
        {finalValidationContent}
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            {document.name}
          </DialogTitle>
        </DialogHeader>
        
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
};
