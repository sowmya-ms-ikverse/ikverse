import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, User, Phone, Mail, Edit2, FileText, Upload, Eye, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { type FactoryDetails, type ContactPerson } from '@/types/factory';
import { useRef } from 'react';
import { toast } from 'sonner';

interface FactoryDetailsCardProps {
  details: FactoryDetails;
  onEdit?: () => void;
  onGstCertificateUpload?: (file: File) => void;
}

const ContactPersonCard = ({ title, person }: { title: string; person: ContactPerson }) => (
  <div className="p-4 bg-muted/30 rounded-xl space-y-2">
    <p className="text-sm font-semibold text-foreground">{title}</p>
    <div className="space-y-1">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <User className="w-3.5 h-3.5" />
        <span>{person.name}</span>
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Phone className="w-3.5 h-3.5" />
        <span>{person.mobile}</span>
      </div>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Mail className="w-3.5 h-3.5" />
        <span>{person.email}</span>
      </div>
    </div>
  </div>
);

export function FactoryDetailsCard({ details, onEdit, onGstCertificateUpload }: FactoryDetailsCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        onGstCertificateUpload?.(file);
        toast.success('GST Certificate uploaded successfully');
      } else {
        toast.error('Please upload a PDF or image file');
      }
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Building2 className="w-5 h-5 text-primary" />
          Factory Details
        </CardTitle>
        {onEdit && (
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <Edit2 className="w-4 h-4 mr-1" />
            Edit
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* GST Number & Certificate */}
        <div className="p-4 bg-muted/30 rounded-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-4 h-4 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">GST Number</p>
                <p className="text-sm text-muted-foreground">{details.gstNumber}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {details.gstCertificateUrl ? (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => window.open(details.gstCertificateUrl, '_blank')}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = details.gstCertificateUrl!;
                      link.download = 'GST_Certificate';
                      link.click();
                    }}
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </Button>
                </>
              ) : null}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,image/*"
                className="hidden"
              />
              <Button
                variant="outline"
                size="sm"
                className="h-8"
                onClick={handleUploadClick}
              >
                <Upload className="w-4 h-4 mr-1" />
                {details.gstCertificateUrl ? 'Replace' : 'Upload Certificate'}
              </Button>
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="p-4 bg-muted/30 rounded-xl">
          <p className="text-sm font-semibold text-foreground mb-1">Address</p>
          <p className="text-sm text-muted-foreground">{details.address}</p>
        </div>

        {/* Factory POC */}
        <div>
          <p className="text-sm font-medium text-foreground mb-3">Factory POC</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <ContactPersonCard title="1. Stakeholder Details" person={details.stakeholder} />
            <ContactPersonCard title="2. Project Manager" person={details.projectManager} />
            <ContactPersonCard title="3. Procurement Manager" person={details.procurementManager} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
