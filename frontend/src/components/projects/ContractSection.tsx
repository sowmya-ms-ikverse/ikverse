import { useEffect, useRef, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { 
  FileSignature,
  Eye,
  Download,
  MessageSquareWarning,
  PenLine,
  CheckCircle2,
  Upload,
  Ticket,
  IndianRupee
} from 'lucide-react';
import { toast } from 'sonner';
import { ProjectAPI, Token } from '@/lib/api';

const BOOKING_AMOUNT = 50000;
const PAYMENT_STAGES = [
  { key: 'productionStart', label: 'Production Start', percentage: 60 },
  { key: 'preDispatch', label: 'Pre Dispatch', percentage: 15 },
  { key: 'postCarcass', label: 'Post Carcass Installation', percentage: 20 },
  { key: 'finalHandover', label: 'Final Handover', percentage: 5 },
];

interface ContractSectionProps {
  contractStatus: 'pending' | 'signed';
  contractUrl?: string;
  signedAt?: string;
  isDesigner?: boolean;
  projectId?: string;
}

export const ContractSection = ({ 
  contractStatus = 'pending', 
  contractUrl,
  signedAt,
  isDesigner = false,
  projectId
}: ContractSectionProps) => {
  const [isSignDialogOpen, setIsSignDialogOpen] = useState(false);
  const [isTicketDialogOpen, setIsTicketDialogOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [localStatus, setLocalStatus] = useState(contractStatus);
  const [localSignedAt, setLocalSignedAt] = useState(signedAt);
  const [ticketDescription, setTicketDescription] = useState('');
  const [contractValue, setContractValue] = useState<number>(0);
  const [bookingAmount] = useState<number>(BOOKING_AMOUNT);
  const [stageValues, setStageValues] = useState<Record<string, number>>({
    productionStart: 0,
    preDispatch: 0,
    postCarcass: 0,
    finalHandover: 0,
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const uploadFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const remainingValue = contractValue - bookingAmount;
    if (remainingValue > 0) {
      const newStageValues: Record<string, number> = {};
      PAYMENT_STAGES.forEach((stage) => {
        newStageValues[stage.key] = Math.round((remainingValue * stage.percentage) / 100);
      });
      setStageValues(newStageValues);
    } else {
      setStageValues({
        productionStart: 0,
        preDispatch: 0,
        postCarcass: 0,
        finalHandover: 0,
      });
    }
  }, [contractValue, bookingAmount]);

  const handleView = () => {
    if (contractUrl) {
      window.open(contractUrl, '_blank');
    } else {
      toast.info('Opening contract viewer...');
    }
  };

  const handleDownload = () => {
    toast.success('Contract download started');
  };

  const handleRequestChange = () => {
    setIsTicketDialogOpen(true);
  };

  const handleSubmitTicket = async () => {
    if (!ticketDescription.trim()) {
      toast.error('Please describe the issue');
      return;
    }
    setIsSubmittingTicket(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmittingTicket(false);
    setIsTicketDialogOpen(false);
    setTicketDescription('');
    toast.success('Change request ticket created and sent to Designer and Sales Team');
  };

  const handleSign = async () => {
    setIsSigning(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSigning(false);
    setLocalStatus('signed');
    setLocalSignedAt(new Date().toISOString());
    setIsSignDialogOpen(false);
    toast.success('Contract signed successfully!');
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleStageValueChange = (key: string, value: number) => {
    setStageValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleContractUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a contract file');
      return;
    }
    if (contractValue <= 0) {
      toast.error('Please enter a valid contract value');
      return;
    }
    if (contractValue <= bookingAmount) {
      toast.error(`Contract value must be greater than ₹${formatCurrency(bookingAmount)}`);
      return;
    }
    if (!projectId) {
      toast.error('Unable to upload contract right now');
      return;
    }
    const token = Token.get();
    if (!token) {
      toast.error('Please login again to upload the contract');
      return;
    }

    setIsUploading(true);
    try {
      const milestonePayload = PAYMENT_STAGES.map((stage) => ({
        key: stage.key,
        name: stage.label,
        percentage: stage.percentage,
        amount: stageValues[stage.key] || 0,
      }));

      await ProjectAPI.uploadContract(projectId, selectedFile, token, {
        contractValue,
        bookingAmount,
        milestones: milestonePayload,
      });

      toast.success(`Contract "${selectedFile.name}" uploaded with payment structure`);
      setIsUploadDialogOpen(false);
      setSelectedFile(null);
      setContractValue(0);
      window.location.reload();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to upload contract');
    } finally {
      setIsUploading(false);
    }
  };

  const formatCurrency = (value: number) => value.toLocaleString('en-IN');
  const getAdjustedPercentLabel = (basePercent: number) => {
    if (!contractValue || contractValue <= 0) {
      return `${basePercent}%`;
    }
    const advancePercent = (bookingAmount / contractValue) * 100;
    const remainingPercent = Math.max(0, 100 - advancePercent);
    const adjusted = (remainingPercent * basePercent) / 100;
    const rounded = Math.round(adjusted * 10) / 10;
    return `${rounded}%`;
  };

  return (
    <>
      <Card className="border border-border/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileSignature className="w-4 h-4 text-primary" />
              <h4 className="font-semibold text-foreground">Contract</h4>
            </div>
            {localStatus === 'signed' ? (
              <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Approved
              </Badge>
            ) : (
              <Badge variant="outline" className="bg-muted text-muted-foreground border-border">
                Pending Signature
              </Badge>
            )}
          </div>

          {localSignedAt && (
            <p className="text-xs text-muted-foreground mb-3">
              Signed on {new Date(localSignedAt).toLocaleDateString('en-GB', { 
                day: '2-digit', 
                month: 'short', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleView}
              className="flex-1 min-w-[100px]"
            >
              <Eye className="w-4 h-4 mr-1" />
              View
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleDownload}
              className="flex-1 min-w-[100px]"
            >
              <Download className="w-4 h-4 mr-1" />
              Download
            </Button>
            {isDesigner && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsUploadDialogOpen(true);
                }}
                className="flex-1 min-w-[140px] text-primary hover:text-primary hover:bg-primary/10"
              >
                <Upload className="w-4 h-4 mr-1" />
                Upload Contract
              </Button>
            )}
            {!isDesigner && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRequestChange}
                className="flex-1 min-w-[140px] text-amber-600 hover:text-amber-700 hover:bg-amber-50"
              >
                <MessageSquareWarning className="w-4 h-4 mr-1" />
                Request Change
              </Button>
            )}
            {!isDesigner && localStatus === 'pending' && (
              <Button 
                size="sm" 
                onClick={() => setIsSignDialogOpen(true)}
                className="flex-1 min-w-[140px] bg-primary hover:bg-primary/90"
              >
                <PenLine className="w-4 h-4 mr-1" />
                Approve & E-sign
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Request Change Ticket Dialog */}
      <Dialog open={isTicketDialogOpen} onOpenChange={setIsTicketDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Ticket className="w-5 h-5 text-primary" />
              Raise a Change Request
            </DialogTitle>
            <DialogDescription>
              Describe the changes you need. This will create a ticket for the Designer and Sales Team.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="ticket-description">Describe the Issue</Label>
              <Textarea
                id="ticket-description"
                placeholder="Please describe what changes you would like to make to the contract..."
                value={ticketDescription}
                onChange={(e) => setTicketDescription(e.target.value)}
                rows={4}
              />
            </div>

            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setIsTicketDialogOpen(false)}
                disabled={isSubmittingTicket}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1"
                onClick={handleSubmitTicket}
                disabled={isSubmittingTicket || !ticketDescription.trim()}
              >
                {isSubmittingTicket ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Ticket className="w-4 h-4 mr-1" />
                    Submit Ticket
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* E-Sign Confirmation Dialog */}
      <Dialog open={isSignDialogOpen} onOpenChange={setIsSignDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PenLine className="w-5 h-5 text-primary" />
              E-Sign Contract
            </DialogTitle>
            <DialogDescription>
              By clicking "Sign Contract", you confirm that you have read and agree to all terms and conditions in the contract.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-4">
            <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
              <p className="text-sm text-muted-foreground">
                Your digital signature will be applied with timestamp and IP address for legal compliance.
              </p>
            </div>

            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setIsSignDialogOpen(false)}
                disabled={isSigning}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1"
                onClick={handleSign}
                disabled={isSigning}
              >
                {isSigning ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Signing...
                  </>
                ) : (
                  <>
                    <PenLine className="w-4 h-4 mr-1" />
                    Sign Contract
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Upload Contract Dialog - Designer Only */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="max-w-xl max-h-[78vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-primary" />
              Upload Contract
            </DialogTitle>
            <DialogDescription>
              Enter the contract value to auto-calculate payment milestones
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 pt-4">
            <div className="space-y-2">
              <Label htmlFor="contract-value" className="flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5" />
                Contract Value
              </Label>
              <Input
                id="contract-value"
                type="number"
                placeholder="Enter contract value"
                value={contractValue || ''}
                onChange={(e) => setContractValue(Number(e.target.value))}
                className="text-lg font-semibold"
                inputMode="numeric"
                onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-muted-foreground">Booking Amount (Fixed)</Label>
              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                <p className="text-lg font-bold text-primary">₹{formatCurrency(bookingAmount)}</p>
              </div>
            </div>

            {contractValue > 0 && (
              <div className="p-3 rounded-lg bg-muted/50 border border-border/50">
                <p className="text-sm text-muted-foreground">
                  Remaining Value (Contract - Booking):
                  <span className="font-semibold text-foreground ml-2">
                    ₹{formatCurrency(Math.max(0, contractValue - bookingAmount))}
                  </span>
                </p>
              </div>
            )}

            <div className="space-y-3">
              <Label className="text-sm font-medium">Payment Milestones</Label>
              <div className="space-y-3">
                {PAYMENT_STAGES.map((stage) => (
                  <div key={stage.key} className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-foreground">{stage.label}</span>
                        <Badge variant="outline" className="text-xs">
                          {getAdjustedPercentLabel(stage.percentage)}
                        </Badge>
                      </div>
                      <Input
                        type="number"
                        value={stageValues[stage.key] || ''}
                        onChange={(e) => handleStageValueChange(stage.key, Number(e.target.value))}
                        className="h-9"
                        inputMode="numeric"
                        onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Contract Document</Label>
              <input
                ref={uploadFileInputRef}
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx"
                onChange={handleFileSelect}
              />
              <Button
                variant="outline"
                className="w-full justify-start gap-2"
                onClick={() => uploadFileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4" />
                {selectedFile ? selectedFile.name : 'Select Contract File'}
              </Button>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setIsUploadDialogOpen(false);
                  setSelectedFile(null);
                  setContractValue(0);
                }}
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleContractUpload}
                disabled={isUploading || !selectedFile || contractValue <= 0}
              >
                {isUploading ? 'Uploading...' : 'Upload Contract'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

