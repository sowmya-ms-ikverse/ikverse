import { useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Eye, CheckCircle2, Clock, XCircle, Upload } from 'lucide-react';
import { type ProjectDocument, type DocumentStatus } from '@/types/designerProjects';
import { toast } from 'sonner';

interface HomeownerDocumentDialogProps {
  document: ProjectDocument;
  isOpen: boolean;
  onClose: () => void;
}

// Documents that homeowners are allowed to upload
const HOMEOWNER_UPLOADABLE_DOCUMENTS = [
  'Electrical Drawing',
  'Plumbing Drawing',
  'Change Request'
];

const getDocumentStatusIcon = (status: DocumentStatus) => {
  switch (status) {
    case 'approved':
      return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    case 'uploaded':
      return <Upload className="w-5 h-5 text-blue-600" />;
    case 'pending':
      return <Clock className="w-5 h-5 text-muted-foreground" />;
    case 'rejected':
      return <XCircle className="w-5 h-5 text-destructive" />;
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

export const HomeownerDocumentDialog = ({ document, isOpen, onClose }: HomeownerDocumentDialogProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasFile = document.status !== 'pending' && document.fileUrl;
  
  // Check if this document type allows homeowner upload
  const canUpload = HOMEOWNER_UPLOADABLE_DOCUMENTS.some(
    docName => document.name.includes(docName)
  );

  const handleView = () => {
    if (document.fileUrl) {
      window.open(document.fileUrl, '_blank');
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // This component is being phased out in favor of DocumentVersionModal
    // But keeping upload functionality for backward compatibility
    toast.info('Please use the version modal to upload documents. This feature is being updated.');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            {document.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Document Status */}
          <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-muted/30 border border-border/50">
            <div className="flex items-center gap-2">
              {getDocumentStatusIcon(document.status)}
              <span className="font-medium">Status</span>
            </div>
            {getDocumentStatusBadge(document.status)}
          </div>

          {/* Upload Date */}
          {document.uploadedAt && (
            <div className="flex items-center justify-between py-3 px-4 rounded-lg bg-muted/30 border border-border/50">
              <span className="text-muted-foreground">Uploaded</span>
              <span className="font-medium">
                {new Date(document.uploadedAt).toLocaleDateString('en-GB', { 
                  day: '2-digit', 
                  month: 'short', 
                  year: 'numeric' 
                })}
              </span>
            </div>
          )}

          {/* Hidden file input for upload */}
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.doc,.docx,.dwg,.dxf"
            onChange={handleFileChange}
          />

          {/* Action Buttons */}
          {hasFile ? (
            <div className="flex gap-2">
              <Button onClick={handleView} className="flex-1" variant="default">
                <Eye className="w-4 h-4 mr-2" />
                View Document
              </Button>
              {canUpload && (
                <Button onClick={handleUploadClick} variant="outline" className="flex-1">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload New
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="text-center py-6 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Document not yet available</p>
                {canUpload ? (
                  <p className="text-xs mt-1">You can upload this document</p>
                ) : (
                  <p className="text-xs mt-1">Your designer will upload this soon</p>
                )}
              </div>
              {canUpload && (
                <Button onClick={handleUploadClick} className="w-full" variant="default">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Document
                </Button>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

