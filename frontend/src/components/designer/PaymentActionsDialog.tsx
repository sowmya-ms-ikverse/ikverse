import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Upload,
  Send,
  FileText,
  Bell,
  CreditCard,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import type { PaymentMilestone, DesignerProject } from "@/types/designerProjects";


// Workflow status type
type WorkflowStatus = "pending" | "raised_to_accounts" | "invoice_received";

interface PaymentActionsDialogProps {
  milestone: PaymentMilestone;
  project: DesignerProject;
  isOpen: boolean;
  onClose: () => void;
  onSendReminder: (message: string) => void;
}

export function PaymentActionsDialog({
  milestone,
  project,
  isOpen,
  onClose,
  onSendReminder,
}: PaymentActionsDialogProps) {
  const [workflowStatus, setWorkflowStatus] = useState<WorkflowStatus>("pending");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [customerDetails, setCustomerDetails] = useState({
    customerName: project.customerName,
    address: "",
    city: project.city,
    state: "",
    pincode: "",
  });
  const [requestDescription, setRequestDescription] = useState("");

  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const [reminderMessage, setReminderMessage] = useState(
    `Dear ${project.customerName},\n\nThis is a gentle reminder for the pending payment of ₹${milestone.amount.toLocaleString(
      "en-IN"
    )} for "${milestone.name}" milestone.\n\nDue Date: ${new Date(milestone.dueDate).toLocaleDateString(
      "en-GB",
      { day: "2-digit", month: "short", year: "numeric" }
    )}\n\nPlease process the payment at your earliest convenience.\n\nThank you.`
  );

  const homeownerDetails = {
    homeownerId: "HO-001",
    email: "homeowner@email.com",
    mobileCountryCode: "+91",
    mobileNumber: "98765 43210",
  };

  const handleInvoiceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setInvoiceFile(file);
  };

  const handleRaiseToAccounts = async () => {
    if (!requestDescription.trim()) {
      toast.error("Please provide request details");
      return;
    }
    if (!customerDetails.address || !customerDetails.city || !customerDetails.state || !customerDetails.pincode) {
      toast.error("Please fill all address fields");
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const getMilestoneType = (
      name: string
    ): "booking_advance" | "production_start" | "pre_dispatch" | "post_carcass" | "final_handover" => {
      const lowerName = name.toLowerCase();
      if (lowerName.includes("booking") || lowerName.includes("advance")) return "booking_advance";
      if (lowerName.includes("production")) return "production_start";
      if (lowerName.includes("pre") && lowerName.includes("dispatch")) return "pre_dispatch";
      if (lowerName.includes("carcass") || lowerName.includes("post")) return "post_carcass";
      if (lowerName.includes("handover") || lowerName.includes("final") || lowerName.includes("qc"))
        return "final_handover";
      return "booking_advance";
    };

    const ticket = createAccountsTicket({
      projectId: project.projectId,
      projectName: `${project.configuration}, ${project.propertyName}`,
      milestoneType: getMilestoneType(milestone.name),
      milestoneName: milestone.name,
      amount: milestone.amount,
      customerDetails: {
        customerName: customerDetails.customerName,
        address: customerDetails.address,
        city: customerDetails.city,
        state: customerDetails.state,
        pincode: customerDetails.pincode,
      },
      homeownerDetails: {
        homeownerId: homeownerDetails.homeownerId,
        email: homeownerDetails.email,
        mobileNumber: homeownerDetails.mobileNumber,
        mobileCountryCode: homeownerDetails.mobileCountryCode,
      },
      requestedBy: "Current Designer",
      requestDescription,
    });

    console.log("Ticket created and sent to Accounts:", ticket);

    setWorkflowStatus("raised_to_accounts");
    toast.success(`${milestone.name} request raised to Accounts team successfully (Ticket: ${ticket.ticketId})`);
    setIsSubmitting(false);
  };

  const handleSimulateInvoiceReceived = () => {
    setWorkflowStatus("invoice_received");
    toast.success("Invoice received from Accounts team");
  };

  const handleForwardToHomeowner = () => {
    if (!invoiceFile) {
      toast.error("Please attach the invoice from Accounts");
      return;
    }
    toast.success(`Invoice forwarded to ${project.customerName}`);
    onClose();
  };

  const handleSendReminder = () => {
    if (!reminderMessage.trim()) {
      toast.error("Please enter a reminder message");
      return;
    }
    onSendReminder(reminderMessage);
    toast.success(`Payment reminder sent to ${project.customerName}`);
    onClose();
  };

  const isRaisedOrBeyond = workflowStatus === "raised_to_accounts" || workflowStatus === "invoice_received";
  const isInvoiceReceived = workflowStatus === "invoice_received";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-primary" />
            Payment Actions - {milestone.name}
          </DialogTitle>
          <DialogDescription>Complete the workflow to process this payment milestone</DialogDescription>
        </DialogHeader>

        {/* Milestone Summary */}
        <div className="p-4 rounded-lg bg-muted/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Amount</span>
            <span className="font-semibold text-foreground">₹{milestone.amount.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Due Date</span>
            <span className="text-sm text-foreground">
              {new Date(milestone.dueDate).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            <Badge className={milestone.status === "paid" ? "bg-green-500 text-white" : "bg-amber-500/10 text-amber-600 border-amber-500/20"}>
              {milestone.status}
            </Badge>
          </div>
        </div>

        {milestone.status === "paid" ? (
          <div className="mt-4 space-y-4">
            <div className="p-4 rounded-lg bg-green-50 border border-green-200">
              <div className="flex items-center gap-2 text-green-700 mb-2">
                <FileText className="w-5 h-5" />
                <span className="font-medium">Invoice Available</span>
              </div>
              <p className="text-sm text-green-600">
                This milestone has been paid. You can view or download the invoice below.
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 flex items-center gap-2"
                onClick={() => {
                  if (!milestone.invoiceUrl) {
                    toast.error("Invoice not available yet");
                    return;
                  }
                  window.open(milestone.invoiceUrl, "_blank", "noopener,noreferrer");
                }}
              >
                <FileText className="w-4 h-4" />
                View Invoice
              </Button>
              <Button
                className="flex-1 flex items-center gap-2"
                onClick={() => {
                  if (!milestone.invoiceUrl) {
                    toast.error("Invoice not available yet");
                    return;
                  }
                  window.open(milestone.invoiceUrl, "_blank", "noopener,noreferrer");
                }}
              >
                <Send className="w-4 h-4" />
                Download Invoice
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Workflow Progress */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-full ${isRaisedOrBeyond ? "bg-green-500" : "bg-primary"}`}>
                  {isRaisedOrBeyond ? <CheckCircle2 className="w-3 h-3 text-white" /> : <span className="block w-3 h-3 text-white text-[10px] font-bold text-center">1</span>}
                </div>
                <span className={`text-xs ${isRaisedOrBeyond ? "text-green-600" : "text-primary font-medium"}`}>Raise to Accounts</span>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-full ${isInvoiceReceived ? "bg-green-500" : isRaisedOrBeyond ? "bg-primary" : "bg-muted-foreground/30"}`}>
                  {isInvoiceReceived ? <CheckCircle2 className="w-3 h-3 text-white" /> : <span className={`block w-3 h-3 text-[10px] font-bold text-center ${isRaisedOrBeyond ? "text-white" : "text-muted-foreground"}`}>2</span>}
                </div>
                <span className={`text-xs ${isInvoiceReceived ? "text-green-600" : isRaisedOrBeyond ? "text-primary font-medium" : "text-muted-foreground"}`}>Invoice Ready</span>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-full ${isInvoiceReceived ? "bg-primary" : "bg-muted-foreground/30"}`}>
                  <span className={`block w-3 h-3 text-[10px] font-bold text-center ${isInvoiceReceived ? "text-white" : "text-muted-foreground"}`}>3</span>
                </div>
                <span className={`text-xs ${isInvoiceReceived ? "text-primary font-medium" : "text-muted-foreground"}`}>Send to Homeowner</span>
              </div>
            </div>

            {!isRaisedOrBeyond && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4 text-primary" />
                  <h4 className="font-medium text-foreground">Raise to Accounts</h4>
                </div>

                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs">Customer Name</Label>
                    <Input value={customerDetails.customerName} onChange={(e) => setCustomerDetails((prev) => ({ ...prev, customerName: e.target.value }))} className="h-9" />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Booking Address</Label>
                    <Textarea value={customerDetails.address} onChange={(e) => setCustomerDetails((prev) => ({ ...prev, address: e.target.value }))} rows={2} className="resize-none" />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-2">
                      <Label className="text-xs">City</Label>
                      <Input value={customerDetails.city} onChange={(e) => setCustomerDetails((prev) => ({ ...prev, city: e.target.value }))} className="h-9" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">State</Label>
                      <Input value={customerDetails.state} onChange={(e) => setCustomerDetails((prev) => ({ ...prev, state: e.target.value }))} className="h-9" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Pincode</Label>
                      <Input value={customerDetails.pincode} onChange={(e) => setCustomerDetails((prev) => ({ ...prev, pincode: e.target.value }))} maxLength={6} className="h-9" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Request Details</Label>
                    <Textarea value={requestDescription} onChange={(e) => setRequestDescription(e.target.value)} rows={2} className="resize-none" />
                  </div>
                </div>

                <Button onClick={handleRaiseToAccounts} disabled={isSubmitting} className="w-full">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Raise to Accounts
                    </>
                  )}
                </Button>
              </div>
            )}

            {isRaisedOrBeyond && !isInvoiceReceived && (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                  <div className="flex items-center gap-2 text-amber-700 mb-2">
                    <Clock className="w-5 h-5" />
                    <span className="font-medium">Waiting for Invoice</span>
                  </div>
                  <p className="text-sm text-amber-600">
                    Request has been raised to Accounts. Waiting for them to generate and upload the invoice.
                  </p>
                </div>

                <div className="space-y-3 opacity-50">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Attach Invoice (from Accounts)</Label>
                    <Input type="file" disabled className="cursor-not-allowed" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" disabled className="cursor-not-allowed">
                      <User className="w-4 h-4 mr-2" />
                      Forward to Homeowner
                    </Button>
                    <Button variant="outline" disabled className="cursor-not-allowed">
                      <Bell className="w-4 h-4 mr-2" />
                      Send Reminder
                    </Button>
                  </div>
                </div>

                <div className="pt-2 border-t border-dashed border-border">
                  <Button variant="ghost" size="sm" onClick={handleSimulateInvoiceReceived} className="w-full text-xs text-muted-foreground hover:text-primary">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    (Demo: Simulate Invoice Received)
                  </Button>
                </div>
              </div>
            )}

            {isInvoiceReceived && (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-green-50 border border-green-200">
                  <div className="flex items-center gap-2 text-green-700 mb-2">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="font-medium">Invoice Ready</span>
                  </div>
                  <p className="text-sm text-green-600">
                    Accounts team has uploaded the invoice. You can now forward it to the homeowner.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    <h4 className="font-medium text-foreground text-sm">Forward to Homeowner</h4>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Attach Invoice (from Accounts)</Label>
                    <Input type="file" onChange={handleInvoiceUpload} accept=".pdf,.doc,.docx" />
                    {invoiceFile && <p className="text-xs text-muted-foreground">Selected: {invoiceFile.name}</p>}
                  </div>

                  <Button onClick={handleForwardToHomeowner} className="w-full">
                    <User className="w-4 h-4 mr-2" />
                    Forward Invoice to {project.customerName}
                  </Button>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-primary" />
                    <h4 className="font-medium text-foreground text-sm">Send Payment Reminder</h4>
                  </div>

                  <div className="p-2 rounded-lg bg-primary/5 border border-primary/20">
                    <div className="flex items-center gap-2 text-xs">
                      <User className="w-3 h-3 text-primary" />
                      <span className="text-muted-foreground">To:</span>
                      <span className="font-medium text-foreground">{project.customerName}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Reminder Message</Label>
                    <Textarea value={reminderMessage} onChange={(e) => setReminderMessage(e.target.value)} rows={4} className="resize-none text-sm" />
                  </div>

                  <Button variant="outline" onClick={handleSendReminder} className="w-full">
                    <Send className="w-4 h-4 mr-2" />
                    Send Payment Reminder
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
