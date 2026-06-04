import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Download, 
  Upload, 
  Eye, 
  FileText, 
  CheckCircle2, 
  Clock, 
  XCircle,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';
import type { ProjectDocument, DocumentStatus } from '@/types/designerProjects';

interface DocumentViewerDialogProps {
  document: ProjectDocument;
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File) => void;
}

const getStatusIcon = (status: DocumentStatus) => {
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

const getStatusBadge = (status: DocumentStatus) => {
  const styles: Record<DocumentStatus, string> = {
    approved: 'bg-green-500/10 text-green-600 border-green-500/20',
    uploaded: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
    pending: 'bg-muted text-muted-foreground border-border',
    rejected: 'bg-destructive/10 text-destructive border-destructive/20',
  };
  return <Badge variant="outline" className={styles[status]}>{status}</Badge>;
};

export function DocumentViewerDialog({ 
  document, 
  isOpen, 
  onClose, 
  onUpload 
}: DocumentViewerDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      onUpload(selectedFile);
      toast.success(`${document.name} uploaded successfully`);
      setSelectedFile(null);
      onClose();
    }
  };

  const handleDownload = () => {
    if (document.fileUrl) {
      // In a real app, this would download the actual file
      toast.success(`Downloading ${document.name}...`);
    } else {
      toast.info('No file available to download');
    }
  };

  const handleView = () => {
    if (document.fileUrl) {
      // In a real app, this would open the file in a new tab or preview
      toast.info(`Opening ${document.name} for preview...`);
    } else {
      toast.info('No file available to view');
    }
  };

  const hasFile = document.status === 'approved' || document.status === 'uploaded';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-primary" />
            {document.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Document Status */}
          <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30">
            <div className="flex items-center gap-3">
              {getStatusIcon(document.status)}
              <div>
                <p className="font-medium text-foreground">Status</p>
                {document.uploadedAt && (
                  <p className="text-xs text-muted-foreground">
                    Uploaded on {new Date(document.uploadedAt).toLocaleDateString('en-GB', { 
                      day: '2-digit', 
                      month: 'short', 
                      year: 'numeric' 
                    })}
                  </p>
                )}
              </div>
            </div>
            {getStatusBadge(document.status)}
          </div>

          {/* Actions for existing file */}
          {hasFile && (
            <div className="grid grid-cols-2 gap-3">
              <Button 
                variant="outline" 
                onClick={handleView}
                className="flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                View
              </Button>
              <Button 
                variant="outline" 
                onClick={handleDownload}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
            </div>
          )}

          {/* Upload Section */}
          <div className="space-y-3">
            <Label htmlFor="file-upload" className="text-sm font-medium">
              {hasFile ? 'Replace Document' : 'Upload Document'}
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="file-upload"
                type="file"
                onChange={handleFileChange}
                className="flex-1"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.dwg,.jpg,.png"
              />
            </div>
            {selectedFile && (
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium truncate max-w-[200px]">
                    {selectedFile.name}
                  </span>
                </div>
                <Button size="sm" onClick={handleUpload}>
                  <Upload className="w-4 h-4 mr-1" />
                  Upload
                </Button>
              </div>
            )}
          </div>

          {/* File Info */}
          <div className="text-xs text-muted-foreground">
            <p>Supported formats: PDF, DOC, DOCX, XLS, XLSX, DWG, JPG, PNG</p>
            <p>Maximum file size: 10MB</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
