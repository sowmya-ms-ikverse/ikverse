import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Plus, FileText, Download, Trash2 } from 'lucide-react';

export function DocumentsModule() {
  const documents = [
    { id: 1, name: 'Project Proposal - Mumbai', type: 'PDF', size: '2.4 MB', uploaded: '2 days ago' },
    { id: 2, name: 'Budget Estimation', type: 'XLSX', size: '1.2 MB', uploaded: '5 days ago' },
    { id: 3, name: 'Site Layout Plans', type: 'DWGX', size: '5.8 MB', uploaded: '1 week ago' },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Documents</h1>
          <p className="text-muted-foreground mt-2">Manage project documents and files</p>
        </div>
        <Button className="gap-2">
          <Plus size={16} />
          Upload Document
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <Input placeholder="Search documents..." className="pl-10" />
      </div>

      {/* Documents List */}
      <Card>
        <CardHeader>
          <CardTitle>All Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-4 bg-muted rounded-lg hover:bg-muted/70 transition-colors">
                <div className="flex items-center gap-4 flex-1">
                  <FileText className="text-blue-600" size={24} />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{doc.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {doc.type} • {doc.size} • Uploaded {doc.uploaded}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Download size={14} />
                    Download
                  </Button>
                  <Button variant="outline" size="sm" className="text-red-600">
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
