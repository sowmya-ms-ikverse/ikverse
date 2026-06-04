import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Building2, User, MapPin, Calendar } from 'lucide-react';
import { ProjectAPI, UserAPI, Token } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Homeowner {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  avatar: string | null;
  properties: Property[];
  propertyCount: number;
}

interface Property {
  id: number;
  name: string;
  addressLine1: string | null;
  city: string;
  state: string | null;
  pincode: string | null;
  configuration: string;
  propertyType: string;
  possessionStatus: string;
}

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProjectCreated: () => void;
}

export function CreateProjectDialog({ open, onOpenChange, onProjectCreated }: CreateProjectDialogProps) {
  const [homeowners, setHomeowners] = useState<Homeowner[]>([]);
  const [selectedHomeownerId, setSelectedHomeownerId] = useState<string>('');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');
  const [name, setName] = useState('');
  const [configuration, setConfiguration] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const [city, setCity] = useState('');
  const [startDate, setStartDate] = useState('');
  const [eta, setEta] = useState('');
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const { toast } = useToast();

  // Fetch homeowners with properties when dialog opens
  useEffect(() => {
    if (open) {
      fetchHomeowners();
    } else {
      // Reset form when dialog closes
      setSelectedHomeownerId('');
      setSelectedPropertyId('');
      setName('');
      setConfiguration('');
      setPropertyName('');
      setCity('');
      setStartDate('');
      setEta('');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const fetchHomeowners = async () => {
    try {
      setLoading(true);
      const token = Token.get();
      if (!token) {
        toast({
          title: 'Error',
          description: 'Please login to create projects',
          variant: 'destructive',
        });
        return;
      }

      const response = await UserAPI.getHomeownersWithProperties(token);
      if (response?.success && response?.homeowners) {
        setHomeowners(response.homeowners);
      } else {
        toast({
          title: 'Error',
          description: 'Failed to load homeowners',
          variant: 'destructive',
        });
      }
    } catch (err: any) {
      console.error('Error fetching homeowners:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to load homeowners',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // When homeowner is selected, auto-fill property details if a property is selected
  useEffect(() => {
    if (selectedHomeownerId && selectedPropertyId) {
      const homeowner = homeowners.find(h => h.id === parseInt(selectedHomeownerId));
      if (homeowner) {
        const property = homeowner.properties.find(p => p.id === parseInt(selectedPropertyId));
        if (property) {
          setPropertyName(property.name);
          setCity(property.city);
          setConfiguration(property.configuration);
        }
      }
    }
  }, [selectedHomeownerId, selectedPropertyId, homeowners]);

  const selectedHomeowner = homeowners.find(h => h.id === parseInt(selectedHomeownerId));
  const availableProperties = selectedHomeowner?.properties || [];
  const formatConfigurationLabel = (value: string) => {
    if (!value) return '';
    const trimmed = value.trim();
    return /bhk/i.test(trimmed) ? trimmed : `${trimmed} BHK`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedHomeownerId || !selectedPropertyId || !name || !configuration || !propertyName || !city || !startDate) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    try {
      setCreating(true);
      const token = Token.get();
      if (!token) {
        toast({
          title: 'Error',
          description: 'Please login to create projects',
          variant: 'destructive',
        });
        return;
      }

      const payload = {
        homeownerId: parseInt(selectedHomeownerId),
        propertyId: parseInt(selectedPropertyId),
        name: name.trim(),
        configuration: configuration.trim(),
        propertyName: propertyName.trim(),
        city: city.trim(),
        startDate,
        eta: eta || undefined,
        status: 'design',
        progress: 0,
      };

      const response = await ProjectAPI.create(payload, token);
      if (response?.success) {
        toast({
          title: 'Success',
          description: 'Project created successfully',
        });
        onProjectCreated();
        onOpenChange(false);
      } else {
        throw new Error(response?.error || 'Failed to create project');
      }
    } catch (err: any) {
      console.error('Error creating project:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to create project',
        variant: 'destructive',
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            Create New Project
          </DialogTitle>
          <DialogDescription>
            Create a new project for a homeowner. The homeowner must have at least one property.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Homeowner Selection */}
          <div className="space-y-2">
            <Label htmlFor="homeowner">Select Homeowner *</Label>
            {loading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="ml-2 text-sm text-muted-foreground">Loading homeowners...</span>
              </div>
            ) : homeowners.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">
                <p className="text-sm">No homeowners with properties found.</p>
                <p className="text-xs mt-1">Homeowners need to add at least one property before you can create a project.</p>
              </div>
            ) : (
              <Select value={selectedHomeownerId} onValueChange={setSelectedHomeownerId}>
                <SelectTrigger id="homeowner">
                  <SelectValue placeholder="Select a homeowner" />
                </SelectTrigger>
                <SelectContent>
                  {homeowners.map((homeowner) => (
                    <SelectItem key={homeowner.id} value={String(homeowner.id)}>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>{homeowner.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ({homeowner.propertyCount} {homeowner.propertyCount === 1 ? 'property' : 'properties'})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Property Selection */}
          {selectedHomeownerId && availableProperties.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="property">Select Property *</Label>
              <Select value={selectedPropertyId} onValueChange={setSelectedPropertyId}>
                <SelectTrigger id="property">
                  <SelectValue placeholder="Select a property" />
                </SelectTrigger>
                <SelectContent>
                  {availableProperties.map((property) => (
                    <SelectItem key={property.id} value={String(property.id)} className="group">
                      <div className="flex flex-col text-left">
                        <span className="font-medium text-foreground group-data-[highlighted]:text-white">
                          {property.name}
                        </span>
                        <span className="text-xs text-muted-foreground group-data-[highlighted]:text-white">
                          {property.city} • {formatConfigurationLabel(property.configuration)}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Project Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Project Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., 3BHK Modular Kitchen & Wardrobes"
              required
            />
          </div>

          {/* Configuration */}
          <div className="space-y-2">
            <Label htmlFor="configuration">Configuration *</Label>
            <Input
              id="configuration"
              value={configuration}
              onChange={(e) => setConfiguration(e.target.value)}
              placeholder="e.g., 3BHK, 2BHK"
              required
            />
          </div>

          {/* Property Name */}
          {/* <div className="space-y-2">
            <Label htmlFor="propertyName">Property Name *</Label>
            <Input
              id="propertyName"
              value={propertyName}
              onChange={(e) => setPropertyName(e.target.value)}
              placeholder="e.g., Rajapushpa Provincia"
              required
            />
          </div> */}

          {/* City */}
          <div className="space-y-2">
            <Label htmlFor="city">City *</Label>
            <Input
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Hyderabad"
              required
            />
          </div>

          {/* Start Date */}
          <div className="space-y-2">
            <Label htmlFor="startDate">Start Date *</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>

          {/* ETA (Optional) */}
          {/* <div className="space-y-2">
            <Label htmlFor="eta">Estimated Completion Date (Optional)</Label>
            <Input
              id="eta"
              type="date"
              value={eta}
              onChange={(e) => setEta(e.target.value)}
            />
          </div> */}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={creating}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={creating || !selectedHomeownerId || !selectedPropertyId || !name || !configuration || !propertyName || !city || !startDate}
              className="flex-1"
            >
              {creating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Building2 className="w-4 h-4 mr-2" />
                  Create Project
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

