import { useState, useEffect } from 'react';
import { FileText, Download, Edit2, Trash2, X, Save } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { DocumentAPI, Token } from '@/lib/api';
import { DOCUMENT_TYPE_LABELS, UserDocument } from '@/types/dashboard';
import { format } from 'date-fns';

interface DocumentViewDialogProps {
  document: UserDocument | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
  onDelete: () => void;
}

export function DocumentViewDialog({
  document,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
}: DocumentViewDialogProps) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<UserDocument['type']>('other');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Initialize form when document changes
  useEffect(() => {
    if (document) {
      setName(document.name);
      setType(document.type);
      setIsEditing(false);
    }
  }, [document]);

  const handleEdit = () => {
    if (document) {
      setName(document.name);
      setType(document.type);
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    if (!document) return;

    if (!name.trim()) {
      toast({
        title: 'Name required',
        description: 'Please enter a name for the document',
        variant: 'destructive',
      });
      return;
    }

    const token = Token.get();
    if (!token) {
      toast({
        title: 'Authentication required',
        description: 'Please login again',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      await DocumentAPI.update(document.id, { name: name.trim(), type }, token);
      toast({
        title: 'Success',
        description: 'Document updated successfully',
      });
      setIsEditing(false);
      onUpdate();
    } catch (error: any) {
      toast({
        title: 'Update failed',
        description: error.message || 'Failed to update document',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!document) return;

    if (!confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
      return;
    }

    const token = Token.get();
    if (!token) {
      toast({
        title: 'Authentication required',
        description: 'Please login again',
        variant: 'destructive',
      });
      return;
    }

    setIsDeleting(true);
    try {
      await DocumentAPI.delete(document.id, token);
      toast({
        title: 'Success',
        description: 'Document deleted successfully',
      });
      onDelete();
      handleClose();
    } catch (error: any) {
      toast({
        title: 'Delete failed',
        description: error.message || 'Failed to delete document',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownload = () => {
    if (document?.fileUrl) {
      window.open(document.fileUrl, '_blank');
    }
  };

  const handleClose = () => {
    setIsEditing(false);
    if (document) {
      setName(document.name);
      setType(document.type);
    }
    onClose();
  };

  if (!document) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            {isEditing ? 'Edit Document' : 'Document Details'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {isEditing ? (
            <>
              {/* Document Name */}
              <div className="space-y-2">
                <Label htmlFor="edit-name">Document Name</Label>
                <Input
                  id="edit-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter document name"
                  maxLength={255}
                />
              </div>

              {/* Document Type */}
              <div className="space-y-2">
                <Label htmlFor="edit-type">Document Type</Label>
                <Select
                  value={type}
                  onValueChange={(value) => setType(value as UserDocument['type'])}
                >
                  <SelectTrigger id="edit-type">
                    <SelectValue placeholder="Select document type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(DOCUMENT_TYPE_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          ) : (
            <>
              {/* Document Info */}
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Name</Label>
                  <p className="text-sm font-medium">{document.name}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Type</Label>
                  <p className="text-sm font-medium">{DOCUMENT_TYPE_LABELS[document.type]}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Uploaded</Label>
                  <p className="text-sm font-medium">
                    {format(new Date(document.uploadedAt), 'MMM d, yyyy')}
                  </p>
                </div>
              </div>

              {/* File Preview/Download */}
              {document.fileUrl && (
                <div className="p-4 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Document File</p>
                      <p className="text-xs text-muted-foreground">Click to view/download</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleDownload}>
                      <Download className="w-4 h-4 mr-1" />
                      View
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex justify-between">
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isSaving}>
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                  <Save className="w-4 h-4 mr-1" />
                  {isSaving ? 'Saving...' : 'Save'}
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={handleEdit}>
                  <Edit2 className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </Button>
              </>
            )}
          </div>
          <Button variant="ghost" onClick={handleClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

