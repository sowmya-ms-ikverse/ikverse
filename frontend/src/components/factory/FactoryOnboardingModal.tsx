import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFactory, FactoryOnboardingData, MachineryWithCount } from '@/hooks/useFactory';
import { ALL_MACHINERY_TYPES } from '@/types/factory';
import { Upload, Building2, FileText, Users, Settings, CheckCircle2, Loader2, X, Plus, Minus } from 'lucide-react';
import { toast } from 'sonner';

interface FactoryOnboardingModalProps {
  open: boolean;
  onComplete: () => void;
}

type OnboardingStep = 'factory_details' | 'gst_details' | 'poc_details' | 'capabilities';

const STEPS: { id: OnboardingStep; label: string; icon: React.ElementType }[] = [
  { id: 'factory_details', label: 'Factory Details', icon: Building2 },
  { id: 'gst_details', label: 'GST Details', icon: FileText },
  { id: 'poc_details', label: 'Point of Contact', icon: Users },
  { id: 'capabilities', label: 'Capabilities', icon: Settings },
];

// POC Section component - defined outside to prevent re-creation on each render
interface POCSectionProps {
  title: string;
  nameValue: string;
  emailValue: string;
  phoneValue: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
}

const POCSection = ({ 
  title, 
  nameValue,
  emailValue,
  phoneValue,
  onNameChange,
  onEmailChange,
  onPhoneChange,
}: POCSectionProps) => (
  <div className="space-y-3 p-4 bg-muted/30 rounded-lg h-full flex flex-col">
    <h4 className="font-medium text-sm text-foreground min-h-[40px] flex items-start">{title}</h4>
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">Name *</Label>
      <Input
        placeholder="Enter name"
        value={nameValue}
        onChange={(e) => onNameChange(e.target.value)}
      />
    </div>
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">Email *</Label>
      <Input
        type="email"
        placeholder="Enter email"
        value={emailValue}
        onChange={(e) => onEmailChange(e.target.value)}
      />
    </div>
  <div className="space-y-2">
    <Label className="text-xs text-muted-foreground">Phone *</Label>
    <Input
      type="tel"
      inputMode="numeric"
      placeholder="Enter phone number"
      value={phoneValue}
      onChange={(e) => onPhoneChange(e.target.value.replace(/\D/g, '').slice(0, 10))}
      maxLength={10}
    />
  </div>
  </div>
);

export function FactoryOnboardingModal({ open, onComplete }: FactoryOnboardingModalProps) {
  const { completeOnboarding, uploadGstCertificate } = useFactory();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('factory_details');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  // Form state
  const [formData, setFormData] = useState<FactoryOnboardingData>({
    factory_name: '',
    address_line_1: '',
    address_line_2: '',
    city: '',
    state: '',
    pincode: '',
    gst_number: '',
    gst_certificate_url: undefined,
    stakeholder_name: '',
    stakeholder_email: '',
    stakeholder_phone: '',
    pm_name: '',
    pm_email: '',
    pm_phone: '',
    procurement_name: '',
    procurement_email: '',
    procurement_phone: '',
    has_site_visit_team: false,
    has_installation_team: false,
    machinery: [],
    machinery_with_count: [],
  });

  const [gstFileName, setGstFileName] = useState<string | null>(null);

  const updateFormData = (field: keyof FactoryOnboardingData, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a PDF or image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setUploadingFile(true);
    const url = await uploadGstCertificate(file);
    setUploadingFile(false);

    if (url) {
      updateFormData('gst_certificate_url', url);
      setGstFileName(file.name);
      toast.success('GST certificate uploaded successfully');
    }
  };

  const toggleMachinery = (machineryType: string) => {
    setFormData(prev => {
      const isSelected = prev.machinery.includes(machineryType);
      
      if (isSelected) {
        // Remove from both arrays
        return {
          ...prev,
          machinery: prev.machinery.filter(m => m !== machineryType),
          machinery_with_count: prev.machinery_with_count.filter(m => m.type !== machineryType),
        };
      } else {
        // Add with default count of 1
        return {
          ...prev,
          machinery: [...prev.machinery, machineryType],
          machinery_with_count: [...prev.machinery_with_count, { type: machineryType, count: 1 }],
        };
      }
    });
  };

  const updateMachineryCount = (machineryType: string, delta: number) => {
    setFormData(prev => {
      const newCount = prev.machinery_with_count.map(m => {
        if (m.type === machineryType) {
          const newValue = Math.max(1, m.count + delta);
          return { ...m, count: newValue };
        }
        return m;
      });
      return { ...prev, machinery_with_count: newCount };
    });
  };

  const getMachineryCount = (machineryType: string): number => {
    const item = formData.machinery_with_count.find(m => m.type === machineryType);
    return item?.count || 0;
  };

  const totalMachineryCount = formData.machinery_with_count.reduce((sum, m) => sum + m.count, 0);

  const validateStep = (): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    switch (currentStep) {
      case 'factory_details':
        if (!formData.factory_name.trim()) {
          toast.error('Please enter factory name');
          return false;
        }
        if (!formData.address_line_1.trim()) {
          toast.error('Please enter address line 1');
          return false;
        }
        if (!formData.city.trim()) {
          toast.error('Please enter city');
          return false;
        }
        if (!formData.state.trim()) {
          toast.error('Please enter state');
          return false;
        }
        if (!formData.pincode.trim()) {
          toast.error('Please enter pincode');
          return false;
        }
        if (!/^[0-9]{6}$/.test(formData.pincode)) {
          toast.error('Please enter a valid 6-digit pincode');
          return false;
        }
        return true;
      case 'gst_details': {
        if (!formData.gst_number.trim()) {
          toast.error('Please enter GST number');
          return false;
        }
        // GST number format validation (basic)
        const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
        if (!gstRegex.test(formData.gst_number.toUpperCase())) {
          toast.error('Please enter a valid GST number');
          return false;
        }
        if (!formData.gst_certificate_url) {
          toast.error('Please upload GST certificate');
          return false;
        }
        return true;
      }
      case 'poc_details': {
        const phoneRegex = /^[0-9]{10}$/;
        // Validate Stakeholder
        if (!formData.stakeholder_name.trim()) {
          toast.error('Please enter Stakeholder name');
          return false;
        }
        if (!formData.stakeholder_email.trim() || !emailRegex.test(formData.stakeholder_email)) {
          toast.error('Please enter a valid Stakeholder email');
          return false;
        }
        if (!formData.stakeholder_phone.trim() || !phoneRegex.test(formData.stakeholder_phone)) {
          toast.error('Please enter a valid 10-digit Stakeholder phone number');
          return false;
        }
        // Validate Project Manager
        if (!formData.pm_name.trim()) {
          toast.error('Please enter Project Manager name');
          return false;
        }
        if (!formData.pm_email.trim() || !emailRegex.test(formData.pm_email)) {
          toast.error('Please enter a valid Project Manager email');
          return false;
        }
        if (!formData.pm_phone.trim() || !phoneRegex.test(formData.pm_phone)) {
          toast.error('Please enter a valid 10-digit Project Manager phone number');
          return false;
        }
        // Validate Procurement Manager
        if (!formData.procurement_name.trim()) {
          toast.error('Please enter Procurement Manager name');
          return false;
        }
        if (!formData.procurement_email.trim() || !emailRegex.test(formData.procurement_email)) {
          toast.error('Please enter a valid Procurement Manager email');
          return false;
        }
        if (!formData.procurement_phone.trim() || !phoneRegex.test(formData.procurement_phone)) {
          toast.error('Please enter a valid 10-digit Procurement Manager phone number');
          return false;
        }
        return true;
      }
      case 'capabilities':
        // At least one capability should be selected
        if (!formData.has_site_visit_team && !formData.has_installation_team && formData.machinery.length === 0) {
          toast.error('Please select at least one capability or machinery');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!validateStep()) return;

    const currentIndex = STEPS.findIndex(s => s.id === currentStep);
    if (currentIndex < STEPS.length - 1) {
      setCurrentStep(STEPS[currentIndex + 1].id);
    }
  };

  const handleBack = () => {
    const currentIndex = STEPS.findIndex(s => s.id === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(STEPS[currentIndex - 1].id);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);
    const success = await completeOnboarding({
      ...formData,
      gst_number: formData.gst_number.toUpperCase(),
    });
    setIsSubmitting(false);

    if (success) {
      onComplete();
    }
  };

  const currentStepIndex = STEPS.findIndex(s => s.id === currentStep);


  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-hidden flex flex-col" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Complete Your Factory Profile
          </DialogTitle>
          <DialogDescription>
            Please fill in all details to complete your factory onboarding. Your profile will be verified by our team.
          </DialogDescription>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="flex items-center justify-between px-2 py-4 border-b">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index < currentStepIndex;
            const isCurrent = step.id === currentStep;

            return (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      isCompleted
                        ? 'bg-primary text-primary-foreground'
                        : isCurrent
                        ? 'bg-primary/20 text-primary border-2 border-primary'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <span className={`text-xs mt-1 ${isCurrent ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                    {step.label}
                  </span>
                </div>
                {index < STEPS.length - 1 && (
                  <div className={`w-12 h-0.5 mx-2 ${index < currentStepIndex ? 'bg-primary' : 'bg-muted'}`} />
                )}
              </div>
            );
          })}
        </div>

        <ScrollArea className="flex-1 min-h-0 pr-3" type="always">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-4 py-4 px-1"
            >
              {currentStep === 'factory_details' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="factory_name">Factory Name *</Label>
                    <Input
                      id="factory_name"
                      placeholder="Enter your factory name"
                      value={formData.factory_name}
                      onChange={(e) => updateFormData('factory_name', e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="address_line_1">Address Line 1 *</Label>
                    <Input
                      id="address_line_1"
                      placeholder="Building name, street address"
                      value={formData.address_line_1}
                      onChange={(e) => updateFormData('address_line_1', e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="address_line_2">Address Line 2</Label>
                    <Input
                      id="address_line_2"
                      placeholder="Area, landmark (optional)"
                      value={formData.address_line_2 || ''}
                      onChange={(e) => updateFormData('address_line_2', e.target.value)}
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="pincode">Pincode *</Label>
                      <Input
                        id="pincode"
                        placeholder="6-digit pincode"
                        value={formData.pincode}
                        onChange={(e) => updateFormData('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                        maxLength={6}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        placeholder="City"
                        value={formData.city}
                        onChange={(e) => updateFormData('city', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="state">State *</Label>
                      <Input
                        id="state"
                        placeholder="State"
                        value={formData.state}
                        onChange={(e) => updateFormData('state', e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {currentStep === 'gst_details' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="gst_number">GST Number *</Label>
                    <Input
                      id="gst_number"
                      placeholder="e.g., 09AABCU9603R1ZM"
                      value={formData.gst_number}
                      onChange={(e) => updateFormData('gst_number', e.target.value.toUpperCase())}
                      className="uppercase"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>GST Certificate *</Label>
                    <div className="border-2 border-dashed rounded-lg p-6 text-center">
                      {formData.gst_certificate_url ? (
                        <div className="flex items-center justify-center gap-2 text-primary">
                          <CheckCircle2 className="h-5 w-5" />
                          <span className="text-sm">{gstFileName || 'Certificate uploaded'}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              updateFormData('gst_certificate_url', undefined);
                              setGstFileName(null);
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <label className="cursor-pointer">
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                            onChange={handleFileUpload}
                            disabled={uploadingFile}
                          />
                          {uploadingFile ? (
                            <div className="flex flex-col items-center gap-2">
                              <Loader2 className="h-8 w-8 animate-spin text-primary" />
                              <span className="text-sm text-muted-foreground">Uploading...</span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center gap-2">
                              <Upload className="h-8 w-8 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                Click to upload GST certificate (PDF, JPG, PNG)
                              </span>
                              <span className="text-xs text-muted-foreground">Max 5MB</span>
                            </div>
                          )}
                        </label>
                      )}
                    </div>
                  </div>
                </>
              )}

              {currentStep === 'poc_details' && (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Please provide contact details for all three points of contact.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                    <POCSection
                      title="1. Stakeholder"
                      nameValue={formData.stakeholder_name}
                      emailValue={formData.stakeholder_email}
                      phoneValue={formData.stakeholder_phone}
                      onNameChange={(v) => updateFormData('stakeholder_name', v)}
                      onEmailChange={(v) => updateFormData('stakeholder_email', v)}
                      onPhoneChange={(v) => updateFormData('stakeholder_phone', v)}
                    />
                    <POCSection
                      title="2. Project Manager"
                      nameValue={formData.pm_name}
                      emailValue={formData.pm_email}
                      phoneValue={formData.pm_phone}
                      onNameChange={(v) => updateFormData('pm_name', v)}
                      onEmailChange={(v) => updateFormData('pm_email', v)}
                      onPhoneChange={(v) => updateFormData('pm_phone', v)}
                    />
                    <POCSection
                      title="3. Procurement Manager"
                      nameValue={formData.procurement_name}
                      emailValue={formData.procurement_email}
                      phoneValue={formData.procurement_phone}
                      onNameChange={(v) => updateFormData('procurement_name', v)}
                      onEmailChange={(v) => updateFormData('procurement_email', v)}
                      onPhoneChange={(v) => updateFormData('procurement_phone', v)}
                    />
                  </div>
                </div>
              )}

              {currentStep === 'capabilities' && (
                <>
                  <div className="space-y-4">
                    <Label>Team Capabilities</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <div
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                          formData.has_site_visit_team
                            ? 'border-primary bg-primary/5'
                            : 'border-muted hover:border-primary/50'
                        }`}
                        onClick={() => updateFormData('has_site_visit_team', !formData.has_site_visit_team)}
                      >
                        <div className="flex items-center gap-2">
                          <Checkbox checked={formData.has_site_visit_team} />
                          <span className="font-medium">Site Visit Team</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Team available for site validation visits
                        </p>
                      </div>
                      <div
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                          formData.has_installation_team
                            ? 'border-primary bg-primary/5'
                            : 'border-muted hover:border-primary/50'
                        }`}
                        onClick={() => updateFormData('has_installation_team', !formData.has_installation_team)}
                      >
                        <div className="flex items-center gap-2">
                          <Checkbox checked={formData.has_installation_team} />
                          <span className="font-medium">Installation Team</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Team available for on-site installation
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 mt-6">
                    <div className="flex items-center justify-between">
                      <Label>Available Machinery</Label>
                      {formData.machinery.length > 0 && (
                        <span className="text-sm font-medium text-primary">
                          {formData.machinery.length} type{formData.machinery.length !== 1 ? 's' : ''} selected • {totalMachineryCount} total units
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {ALL_MACHINERY_TYPES.map((machinery) => {
                        const isSelected = formData.machinery.includes(machinery);
                        const count = getMachineryCount(machinery);
                        
                        return (
                          <div
                            key={machinery}
                            className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                              isSelected
                                ? 'border-primary bg-primary/5'
                                : 'border-muted hover:border-primary/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div 
                                className="flex items-center gap-2 flex-1"
                                onClick={() => toggleMachinery(machinery)}
                              >
                                <Checkbox checked={isSelected} />
                                <span className="text-sm">{machinery}</span>
                              </div>
                              {isSelected && (
                                <div className="flex items-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      updateMachineryCount(machinery, -1);
                                    }}
                                  >
                                    <Minus className="h-3 w-3" />
                                  </Button>
                                  <span className="text-sm font-medium w-6 text-center">{count}</span>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      updateMachineryCount(machinery, 1);
                                    }}
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </ScrollArea>

        {/* Footer Actions */}
        <div className="flex justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={currentStepIndex === 0}
          >
            Back
          </Button>
          <div className="flex gap-2">
            {currentStepIndex < STEPS.length - 1 ? (
              <Button onClick={handleNext}>
                Continue
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit for Verification'
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
