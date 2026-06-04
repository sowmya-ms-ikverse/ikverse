import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Plus, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { UserDocument, DOCUMENT_TYPE_LABELS } from '@/types/dashboard';
import { format } from 'date-fns';
import { DocumentAPI, Token } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { DocumentUploadDialog } from './DocumentUploadDialog';
import { DocumentViewDialog } from './DocumentViewDialog';

interface MyDocumentsProps {
  documents?: UserDocument[];
  onViewAll?: () => void;
  onUploadDocument?: () => void;
}

export function MyDocuments({ documents: propDocuments, onViewAll, onUploadDocument }: MyDocumentsProps) {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<UserDocument[]>(propDocuments || []);
  const [viewAllOpen, setViewAllOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<UserDocument | null>(null);
  const [loading, setLoading] = useState(!propDocuments);

  // Fetch documents if not provided as props
  useEffect(() => {
    if (!propDocuments) {
      fetchDocuments();
    } else {
      setDocuments(propDocuments);
    }
  }, [propDocuments]);

  const fetchDocuments = async () => {
    const token = Token.get();
    if (!token) return;

    try {
      setLoading(true);
      const response = await DocumentAPI.getAll(token);
      if (response?.success && response?.documents) {
        // Transform documents to match UserDocument type
        const transformed = response.documents.map((doc: any) => ({
          id: doc.id.toString(),
          name: doc.name,
          type: doc.type,
          uploadedAt: new Date(doc.uploadedAt),
          fileUrl: doc.fileUrl,
        }));
        setDocuments(transformed);
      }
    } catch (error: any) {
      console.error('Error fetching documents:', error);
      toast({
        title: 'Error',
        description: 'Failed to load documents',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUploadClick = () => {
    setUploadDialogOpen(true);
  };

  const handleUploadSuccess = () => {
    fetchDocuments();
    onUploadDocument?.();
  };

  const handleViewDocument = (doc: UserDocument) => {
    setSelectedDocument(doc);
    setViewDialogOpen(true);
  };

  const handleDocumentUpdate = () => {
    fetchDocuments();
  };

  const handleDocumentDelete = () => {
    fetchDocuments();
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          My Documents
        </CardTitle>
        {onViewAll && (
          <Button variant="ghost" size="sm" onClick={() => setViewAllOpen(true)}>
            View All
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : documents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <div className="p-4 rounded-full bg-muted mb-3">
              <FileText className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground mb-3">No documents uploaded yet</p>
            <Button variant="outline" size="sm" onClick={handleUploadClick}>
              <Plus className="w-4 h-4 mr-1" />
              Upload Document
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {documents.slice(0, 4).map((doc, index) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/30 hover:border-primary/30 transition-colors cursor-pointer"
                onClick={() => handleViewDocument(doc)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <FileText className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-foreground">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {DOCUMENT_TYPE_LABELS[doc.type]} • {format(doc.uploadedAt, 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={(e) => {
                  e.stopPropagation();
                  handleViewDocument(doc);
                }}>View</Button>
              </motion.div>
            ))}
            <Button variant="outline" size="sm" className="w-full" onClick={handleUploadClick}>
              <Plus className="w-4 h-4 mr-1" />
              Upload Document
            </Button>
          </div>
        )}
      </CardContent>

      <Dialog open={viewAllOpen} onOpenChange={setViewAllOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              All Documents
            </DialogTitle>
          </DialogHeader>

          {documents.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">
              No documents uploaded yet
            </div>
          ) : (
            <div className="space-y-2">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/30 hover:border-primary/30 transition-colors cursor-pointer"
                  onClick={() => {
                    setViewAllOpen(false);
                    handleViewDocument(doc);
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileText className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-foreground">{doc.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {DOCUMENT_TYPE_LABELS[doc.type]} • {format(doc.uploadedAt, 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setViewAllOpen(false);
                      handleViewDocument(doc);
                    }}
                  >
                    View
                  </Button>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Upload Dialog */}
      <DocumentUploadDialog
        isOpen={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        onSuccess={handleUploadSuccess}
      />

      {/* View/Edit Dialog */}
      <DocumentViewDialog
        document={selectedDocument}
        isOpen={viewDialogOpen}
        onClose={() => {
          setViewDialogOpen(false);
          setSelectedDocument(null);
        }}
        onUpdate={handleDocumentUpdate}
        onDelete={handleDocumentDelete}
      />
    </Card>
  );
}
