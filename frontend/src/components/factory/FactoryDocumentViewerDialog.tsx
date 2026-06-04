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
  User
} from 'lucide-react';
import { toast } from 'sonner';
import type { FactoryDocument } from '@/types/factory';

interface FactoryDocumentViewerDialogProps {
  document: FactoryDocument;
  isOpen: boolean;
  onClose: () => void;
  onUpload?: (file: File) => void;
}

const getStatusIcon = (hasFile: boolean) => {
  if (hasFile) {
    return <CheckCircle2 className="w-5 h-5 text-green-600" />;
  }
  return <Clock className="w-5 h-5 text-muted-foreground" />;
};

const getStatusBadge = (hasFile: boolean) => {
  if (hasFile) {
    return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">uploaded</Badge>;
  }
  return <Badge variant="outline" className="bg-muted text-muted-foreground border-border">pending</Badge>;
};

export function FactoryDocumentViewerDialog({ 
  document, 
  isOpen, 
  onClose, 
  onUpload 
}: FactoryDocumentViewerDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const hasFile = !!document.fileUrl;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = () => {
    if (selectedFile && onUpload) {
      onUpload(selectedFile);
      toast.success(`${document.name} uploaded successfully`);
      setSelectedFile(null);
      onClose();
    }
  };

  const handleDownload = () => {
    if (document.fileUrl) {
      toast.success(`Downloading ${document.name}...`);
    } else {
      toast.info('No file available to download');
    }
  };

  const handleView = () => {
    if (document.fileUrl) {
      window.open(document.fileUrl, '_blank');
      toast.info(`Opening ${document.name} for preview...`);
    } else {
      toast.info('No file available to view');
    }
  };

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
              {getStatusIcon(hasFile)}
              <div>
                <p className="font-medium text-foreground">Status</p>
                {document.uploadedAt && (
                  <p className="text-xs text-muted-foreground">
                    Uploaded on {document.uploadedAt}
                  </p>
                )}
              </div>
            </div>
            {getStatusBadge(hasFile)}
          </div>

          {/* Uploaded By Info */}
          {hasFile && document.uploadedBy && (
            <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/30">
              <User className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Uploaded By</p>
                <p className="text-xs text-muted-foreground">{document.uploadedBy}</p>
              </div>
            </div>
          )}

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

          {/* Upload Section - Only show if canUpload is true */}
          {document.canUpload && (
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
          )}

          {/* File Info */}
          {document.canUpload && (
            <div className="text-xs text-muted-foreground">
              <p>Supported formats: PDF, DOC, DOCX, XLS, XLSX, DWG, JPG, PNG</p>
              <p>Maximum file size: 10MB</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
