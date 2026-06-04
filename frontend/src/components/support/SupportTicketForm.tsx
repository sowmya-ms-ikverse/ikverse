import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Send, CheckCircle2 } from 'lucide-react';

interface SupportTicketFormData {
  lastName: string;
  firstName: string;
  email: string;
  phone: string;
  subject: string;
  description: string;
}

interface SupportTicketFormProps {
  onTicketCreated?: () => void;
}

export function SupportTicketForm({ onTicketCreated }: SupportTicketFormProps = {}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof SupportTicketFormData, string>>>({});
  const [formData, setFormData] = useState<SupportTicketFormData>({
    lastName: '',
    firstName: '',
    email: '',
    phone: '',
    subject: '',
    description: '',
  });

  // Zoho Desk WebToCase form configuration
  const ZOHO_FORM_CONFIG = {
    action: 'https://desk.zoho.in/support/WebToCase',
    xnQsjsdp: 'edbsnfe2c4bed3b7a4e53f68a3d6737dc90cf',
    xmIwtLD: 'edbsnafddd8743c87f42ae5249bc75274fd419266bd75020d866cd135465c57e8093f',
    actionType: 'Q2FzZXM=', // Base64 encoded "Cases"
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof SupportTicketFormData, string>> = {};

    // Required fields validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^([\w_][\w\-_.+'&]*)@(?=.{4,256}$)(([\w]+)([-_]*[\w])*[.])+[a-zA-Z]{2,22}$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields correctly.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      // Create a hidden form and submit it to Zoho
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = ZOHO_FORM_CONFIG.action;
      form.target = '_blank'; // Open in new tab to avoid navigation
      form.style.display = 'none';

      // Add hidden fields
      const addHiddenField = (name: string, value: string) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = name;
        input.value = value;
        form.appendChild(input);
      };

      addHiddenField('xnQsjsdp', ZOHO_FORM_CONFIG.xnQsjsdp);
      addHiddenField('xmIwtLD', ZOHO_FORM_CONFIG.xmIwtLD);
      addHiddenField('xJdfEaS', '');
      addHiddenField('actionType', ZOHO_FORM_CONFIG.actionType);
      addHiddenField('returnURL', '*');

      // Add form data fields
      addHiddenField('Contact Name', formData.lastName);
      if (formData.firstName) {
        addHiddenField('First Name', formData.firstName);
      }
      addHiddenField('Email', formData.email);
      addHiddenField('Subject', formData.subject);
      if (formData.phone) {
        addHiddenField('Phone', formData.phone);
      }
      if (formData.description) {
        addHiddenField('Description', formData.description);
      }

      // Append to body and submit to Zoho
      document.body.appendChild(form);
      form.submit();
      document.body.removeChild(form);

      // Notify parent component to refresh ticket list after a delay
      // (to allow Zoho to process the ticket)
      setTimeout(() => {
        if (onTicketCreated) {
          onTicketCreated();
        }
      }, 2000); // Wait 2 seconds for Zoho to process

      // Show success message
      setSubmitted(true);
      toast({
        title: 'Ticket Submitted Successfully!',
        description: 'Your support ticket has been submitted. We will get back to you soon.',
      });

      // Reset form after 2 seconds
      setTimeout(() => {
        setFormData({
          lastName: '',
          firstName: '',
          email: '',
          phone: '',
          subject: '',
          description: '',
        });
        setSubmitted(false);
      }, 2000);
    } catch (error) {
      console.error('Error submitting ticket:', error);
      toast({
        title: 'Submission Error',
        description: 'Failed to submit your ticket. Please try again or contact support directly.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof SupportTicketFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  if (submitted) {
    return (
      <Card>
        <CardContent className="pt-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Ticket Submitted Successfully!</h3>
            <p className="text-sm text-muted-foreground">
              Your support ticket has been submitted. We will get back to you soon.
            </p>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submit a Support Ticket</CardTitle>
        <CardDescription>
          Fill out the form below and we'll get back to you as soon as possible.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Last Name - Required */}
            <div className="space-y-2">
              <Label htmlFor="lastName">
                Last Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="lastName"
                name="Contact Name"
                value={formData.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                placeholder="Enter your last name"
                maxLength={120}
                className={errors.lastName ? 'border-destructive' : ''}
              />
              {errors.lastName && (
                <p className="text-sm text-destructive">{errors.lastName}</p>
              )}
            </div>

            {/* First Name - Optional */}
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                name="First Name"
                value={formData.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
                placeholder="Enter your first name"
                maxLength={120}
              />
            </div>
          </div>

          {/* Email - Required */}
          <div className="space-y-2">
            <Label htmlFor="email">
              Email <span className="text-destructive">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              name="Email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="your.email@example.com"
              maxLength={120}
              className={errors.email ? 'border-destructive' : ''}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email}</p>
            )}
          </div>

          {/* Phone - Optional */}
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              name="Phone"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="+91 98765 43210"
              maxLength={120}
            />
          </div>

          {/* Subject - Required */}
          <div className="space-y-2">
            <Label htmlFor="subject">
              Subject <span className="text-destructive">*</span>
            </Label>
            <Input
              id="subject"
              name="Subject"
              value={formData.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              placeholder="Brief description of your issue"
              maxLength={255}
              className={errors.subject ? 'border-destructive' : ''}
            />
            {errors.subject && (
              <p className="text-sm text-destructive">{errors.subject}</p>
            )}
          </div>

          {/* Description - Optional */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="Description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Provide more details about your issue..."
              rows={6}
              maxLength={3000}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              {formData.description.length} / 3000 characters
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 md:flex-initial"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Ticket
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFormData({
                  lastName: '',
                  firstName: '',
                  email: '',
                  phone: '',
                  subject: '',
                  description: '',
                });
                setErrors({});
              }}
              disabled={loading}
            >
              Reset
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center pt-2">
            By submitting this form, you agree to our terms of service. 
            Your ticket will be processed by our support team.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

