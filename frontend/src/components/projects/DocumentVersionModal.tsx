import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Download, CheckCircle2, Clock, XCircle, Upload, Check, X } from 'lucide-react';
import { ProjectAPI, Token, AuthAPI } from '@/lib/api';
import { toast } from 'sonner';
import type { DocumentStatus } from '@/types/designerProjects';

// Document types that homeowners can upload (must match backend)
const HOMEOWNER_UPLOADABLE_DOCUMENTS = [
  'electricalDrawing',
  'plumbingDrawing',
  'changeRequestDocument',
];

interface DocumentVersion {
  id: number;
  documentType: string;
  version: number;
  name: string;
  status: DocumentStatus;
  fileUrl: string | null;
  uploadedBy: string;
  uploadedByRole: number;
  uploadedAt: string;
  approvedBy: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
}

interface DocumentVersionModalProps {
  projectId: string;
  documentType: string;
  documentName: string;
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess?: () => void;
}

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

export const DocumentVersionModal = ({
  projectId,
  documentType,
  documentName,
  isOpen,
  onClose,
  onUploadSuccess,
}: DocumentVersionModalProps) => {
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [approving, setApproving] = useState<number | null>(null); // Document ID being approved
  const [rejecting, setRejecting] = useState<number | null>(null); // Document ID being rejected
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState<number | null>(null); // Document ID for reject dialog
  const [userRole, setUserRole] = useState<number | null>(null);
  const [canUpload, setCanUpload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check if user can upload this document type
  useEffect(() => {
    const checkUploadPermission = async () => {
      try {
        const token = Token.get();
        if (!token) {
          setCanUpload(false);
          return;
        }

        // Get current user to check role
        const userResponse = await AuthAPI.me(token);
        if (userResponse.success && userResponse.user) {
          const role = userResponse.user.role;
          setUserRole(role);
          
          // Homeowner (role 1) can only upload specific document types
          if (role === 1) {
            const isAllowed = HOMEOWNER_UPLOADABLE_DOCUMENTS.includes(documentType);
            setCanUpload(isAllowed);
          } else {
            // Designers and factory owners can upload any document
            setCanUpload(true);
          }
        } else {
          // If user data not available, default based on document type
          const isAllowed = HOMEOWNER_UPLOADABLE_DOCUMENTS.includes(documentType);
          setCanUpload(isAllowed);
        }
      } catch (error) {
        console.error('Error checking user role:', error);
        // Default based on document type if we can't check role
        const isAllowed = HOMEOWNER_UPLOADABLE_DOCUMENTS.includes(documentType);
        setCanUpload(isAllowed);
      }
    };

    if (isOpen) {
      checkUploadPermission();
    }
  }, [isOpen, documentType]);

  useEffect(() => {
    if (isOpen && projectId && documentType) {
      fetchVersions();
    }
  }, [isOpen, projectId, documentType]);

  const fetchVersions = async () => {
    try {
      setLoading(true);
      const token = Token.get();
      if (!token) {
        toast.error('Please login to continue');
        return;
      }

      const response = await ProjectAPI.getDocumentVersions(projectId, documentType, token);
      if (response.success) {
        // Sort by version number descending (latest first) and take only latest 2 versions
        const allVersions = response.versions || [];
        const sortedVersions = allVersions.sort((a, b) => b.version - a.version);
        const latestTwoVersions = sortedVersions.slice(0, 2);
        setVersions(latestTwoVersions);
      }
    } catch (error: any) {
      console.error('Error fetching document versions:', error);
      toast.error(error.message || 'Failed to load document versions');
    } finally {
      setLoading(false);
    }
  };

  const handleView = (fileUrl: string | null) => {
    if (fileUrl) {
      window.open(fileUrl, '_blank');
    } else {
      toast.info('Document not available');
    }
  };

  const handleDownload = (fileUrl: string | null, name: string) => {
    if (fileUrl) {
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      toast.info('Document not available');
    }
  };

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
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
        documentName,
        token
      );

      if (response.success) {
        toast.success(`"${file.name}" uploaded successfully`);
        await fetchVersions();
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

  const handleApprove = async (documentId: number) => {
    try {
      setApproving(documentId);
      const token = Token.get();
      if (!token) {
        toast.error('Please login to continue');
        return;
      }

      const response = await ProjectAPI.approveDocument(projectId, String(documentId), token);
      if (response.success) {
        toast.success('Document approved successfully');
        await fetchVersions();
        onUploadSuccess?.(); // Refresh project list
      }
    } catch (error: any) {
      console.error('Error approving document:', error);
      toast.error(error.message || 'Failed to approve document');
    } finally {
      setApproving(null);
    }
  };

  const handleReject = async (documentId: number) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      setRejecting(documentId);
      const token = Token.get();
      if (!token) {
        toast.error('Please login to continue');
        return;
      }

      const response = await ProjectAPI.rejectDocument(
        projectId,
        String(documentId),
        rejectionReason,
        token
      );
      if (response.success) {
        toast.success('Document rejected');
        await fetchVersions();
        onUploadSuccess?.(); // Refresh project list
        setShowRejectDialog(null);
        setRejectionReason('');
      }
    } catch (error: any) {
      console.error('Error rejecting document:', error);
      toast.error(error.message || 'Failed to reject document');
    } finally {
      setRejecting(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>{documentName}</span>
            <Badge variant="outline" className="text-xs">
              {versions.length} {versions.length === 1 ? 'Version' : 'Versions'} {versions.length === 2 ? '(Latest & Previous)' : ''}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="py-8 text-center text-muted-foreground">Loading versions...</div>
        ) : versions.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            <p className="mb-4">No versions available</p>
            {canUpload ? (
              <Button onClick={handleUploadClick} variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Upload First Version
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">
                {userRole === 1 
                  ? 'You are not allowed to upload this type of document. Only Electrical Drawing, Plumbing Drawing, and Change Request can be uploaded by homeowners.'
                  : 'Please contact your administrator to upload this document.'}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {versions.map((version) => (
              <div
                key={version.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border/50 bg-card"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {getDocumentStatusIcon(version.status)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-foreground">
                        Version {version.version}
                      </span>
                      {getDocumentStatusBadge(version.status)}
                      {versions.indexOf(version) === 0 && (
                        <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
                          Latest
                        </Badge>
                      )}
                      {versions.indexOf(version) === 1 && (
                        <Badge variant="outline" className="text-xs bg-muted text-muted-foreground border-border">
                          Previous
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>
                        Uploaded by {version.uploadedBy} on{' '}
                        {new Date(version.uploadedAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      {version.approvedBy && (
                        <p className="text-green-600">
                          Approved by {version.approvedBy} on{' '}
                          {new Date(version.approvedAt!).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      )}
                      {version.rejectedAt && (
                        <p className="text-destructive">
                          Rejected on{' '}
                          {new Date(version.rejectedAt).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                          {version.rejectionReason && ` - ${version.rejectionReason}`}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {version.fileUrl && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleView(version.fileUrl)}
                        className="h-8 px-2"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownload(version.fileUrl, version.name)}
                        className="h-8 px-2"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                  {/* Approve/Reject buttons for designers (role 2) */}
                  {userRole === 2 && version.status === 'uploaded' && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleApprove(version.id)}
                        disabled={approving === version.id}
                        className="h-8 px-2 text-green-600 hover:text-green-700 hover:bg-green-50"
                        title="Approve"
                      >
                        {approving === version.id ? (
                          <span className="animate-spin">⏳</span>
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowRejectDialog(version.id)}
                        disabled={rejecting === version.id}
                        className="h-8 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                        title="Reject"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload Button - Always show section */}
        <div className="pt-4 border-t border-border/50">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx,.dwg,.dxf"
            onChange={handleFileChange}
          />
          {canUpload ? (
            <Button
              onClick={handleUploadClick}
              className="w-full"
              variant="outline"
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload New Version
                </>
              )}
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground text-center">
              {userRole === 1 
                ? 'As a homeowner, you can only upload: Electrical Drawing, Plumbing Drawing, and Change Request documents.'
                : 'Please contact your administrator to upload this document.'}
            </p>
          )}
        </div>
      </DialogContent>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog !== null} onOpenChange={(open) => {
        if (!open) {
          setShowRejectDialog(null);
          setRejectionReason('');
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Document</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this document version.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejection-reason">Rejection Reason</Label>
              <Textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter the reason for rejection..."
                rows={4}
                className="mt-2"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setShowRejectDialog(null);
                  setRejectionReason('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => showRejectDialog && handleReject(showRejectDialog)}
                disabled={!rejectionReason.trim() || rejecting === showRejectDialog}
              >
                {rejecting === showRejectDialog ? 'Rejecting...' : 'Reject Document'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

