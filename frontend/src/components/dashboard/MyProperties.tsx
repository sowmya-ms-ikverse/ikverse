import { useEffect, useRef, useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Building2, Plus, Upload, MapPin, ArrowRight, Loader2, Edit, Eye, X, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Property, PROPERTY_TYPE_LABELS, POSSESSION_STATUS_LABELS } from '@/types/dashboard';
import { PropertyAPI, Token } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface MyPropertiesProps {
  properties: Property[];
  onViewAll?: () => void;
  onAddProperty?: () => void;
  onPropertyAdded?: () => void; // Callback to refresh properties list
}

interface GeoapifySuggestion {
  id: string;
  label: string;
  name?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  postcode?: string;
}

export function MyProperties({ properties, onViewAll, onAddProperty, onPropertyAdded }: MyPropertiesProps) {
  const GEOAPIFY_KEY = import.meta.env.VITE_GEOAPIFY_KEY as string | undefined;
  const { toast } = useToast();
  const CONFIGURATION_OPTIONS = ['1', '2', '2.5', '3', '3.5', '4', '5'];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [propertyName, setPropertyName] = useState('');
  const [propertyAddress1, setPropertyAddress1] = useState('');
  const [propertyCity, setPropertyCity] = useState('');
  const [propertyState, setPropertyState] = useState('');
  const [propertyPincode, setPropertyPincode] = useState('');
  const [propertyBHK, setPropertyBHK] = useState('');
  const [propertyStatus, setPropertyStatus] = useState<Property['possessionStatus']>('in-hand');
  const [propertyType, setPropertyType] = useState<Property['propertyType']>('new-flat');
  const [serviceType, setServiceType] = useState<'new-project' | 'renovation'>('new-project');
  const floorplanInputRef = useRef<HTMLInputElement>(null);
  const [floorplanName, setFloorplanName] = useState('');
  const [floorplanFile, setFloorplanFile] = useState<File | null>(null);
  const [suggestions, setSuggestions] = useState<GeoapifySuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [suppressSuggestions, setSuppressSuggestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [viewAllOpen, setViewAllOpen] = useState(false);

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll();
      return;
    }
    setViewAllOpen(true);
  };

  const handleOpenDialog = () => {
    setDialogOpen(true);
    setServiceType('new-project');
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setPropertyName('');
    setPropertyAddress1('');
    setPropertyCity('');
    setPropertyState('');
    setPropertyPincode('');
    setPropertyBHK('');
    setPropertyStatus('in-hand');
    setPropertyType('new-flat');
    setServiceType('new-project');
    setFloorplanName('');
    setFloorplanFile(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    
    if (!propertyName || !propertyCity || !propertyBHK) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = Token.get();
      if (!token) {
        toast({
          title: 'Error',
          description: 'Please login to add a property',
          variant: 'destructive',
        });
        return;
      }

      let floorplanUrl: string | null = null;

      // Upload floor plan if file is selected
      if (floorplanFile) {
        try {
          const uploadResponse = await PropertyAPI.uploadFloorPlan(floorplanFile, token);
          if (uploadResponse?.success && uploadResponse?.url) {
            floorplanUrl = uploadResponse.url;
          } else {
            toast({
              title: 'Upload Warning',
              description: 'Property will be created without floor plan. You can add it later.',
              variant: 'default',
            });
          }
        } catch (uploadError: any) {
          console.error('Error uploading floor plan:', uploadError);
          toast({
            title: 'Upload Warning',
            description: uploadError.message || 'Failed to upload floor plan. Property will be created without it.',
            variant: 'default',
          });
          // Continue with property creation even if upload fails
        }
      }

      const propertyData = {
        name: propertyName.trim(),
        addressLine1: propertyAddress1.trim() || undefined,
        city: propertyCity.trim(),
        state: propertyState.trim() || undefined,
        pincode: propertyPincode.trim() || undefined,
        configuration: propertyBHK.trim(),
        propertyType,
        possessionStatus: propertyStatus,
        floorplanUrl: floorplanUrl || undefined,
      };

      const response = await PropertyAPI.create(propertyData, token);
      
      if (response?.success || response?.property) {
        toast({
          title: 'Property Added',
          description: 'Your property has been added successfully.',
        });
        handleCloseDialog();
        onPropertyAdded?.(); // Refresh properties list
      }
    } catch (error: any) {
      console.error('Error creating property:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to add property. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFloorplanClick = () => {
    floorplanInputRef.current?.click();
  };

  const handleViewProperty = (property: Property) => {
    setSelectedProperty(property);
    setServiceType('new-project');
    setViewDialogOpen(true);
  };

  const handleEditProperty = (property: Property) => {
    setSelectedProperty(property);
    setPropertyName(property.name);
    setPropertyAddress1(property.addressLine1 || '');
    setPropertyCity(property.city);
    setPropertyState(property.state || '');
    setPropertyPincode(property.pincode || '');
    setPropertyBHK(property.configuration);
    setPropertyType(property.propertyType);
    setPropertyStatus(property.possessionStatus);
    setServiceType('new-project');
    setEditDialogOpen(true);
  };

  const handleDeleteProperty = async (property: Property) => {
    if (!confirm(`Delete "${property.name}"? This action cannot be undone.`)) return;

    const token = Token.get();
    if (!token) {
      toast({
        title: 'Error',
        description: 'Please login to delete a property',
        variant: 'destructive',
      });
      return;
    }

    try {
      await PropertyAPI.delete(property.id.toString(), token);
      toast({
        title: 'Property Deleted',
        description: 'Your property has been removed.',
      });
      if (selectedProperty?.id === property.id) {
        setSelectedProperty(null);
        setViewDialogOpen(false);
        setEditDialogOpen(false);
      }
      onPropertyAdded?.();
    } catch (error: any) {
      console.error('Error deleting property:', error);
      toast({
        title: 'Error',
        description: error?.message || 'Failed to delete property.',
        variant: 'destructive',
      });
    }
  };

  const handleUpdateProperty = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedProperty) return;

    if (!propertyName || !propertyCity || !propertyBHK) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setIsUpdating(true);
    try {
      const token = Token.get();
      if (!token) {
        toast({
          title: 'Error',
          description: 'Please login to update a property',
          variant: 'destructive',
        });
        return;
      }

      let floorplanUrl: string | null = selectedProperty.floorplanUrl || null;

      // Upload new floor plan if file is selected
      if (floorplanFile) {
        try {
          const uploadResponse = await PropertyAPI.uploadFloorPlan(floorplanFile, token);
          if (uploadResponse?.success && uploadResponse?.url) {
            floorplanUrl = uploadResponse.url;
          } else {
            toast({
              title: 'Upload Warning',
              description: 'Property will be updated without new floor plan.',
              variant: 'default',
            });
          }
        } catch (uploadError: any) {
          console.error('Error uploading floor plan:', uploadError);
          toast({
            title: 'Upload Warning',
            description: uploadError.message || 'Failed to upload floor plan. Property will be updated without it.',
            variant: 'default',
          });
        }
      }

      const propertyData = {
        name: propertyName.trim(),
        addressLine1: propertyAddress1.trim() || undefined,
        city: propertyCity.trim(),
        state: propertyState.trim() || undefined,
        pincode: propertyPincode.trim() || undefined,
        configuration: propertyBHK.trim(),
        propertyType,
        possessionStatus: propertyStatus,
        floorplanUrl: floorplanUrl || undefined,
      };

      const response = await PropertyAPI.update(selectedProperty.id.toString(), propertyData, token);
      
      if (response?.success || response?.property) {
        toast({
          title: 'Property Updated',
          description: 'Your property has been updated successfully.',
        });
        setEditDialogOpen(false);
        setSelectedProperty(null);
        handleCloseDialog();
        onPropertyAdded?.(); // Refresh properties list
      }
    } catch (error: any) {
      console.error('Error updating property:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update property. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleFloorplanChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFloorplanName(file.name);
      setFloorplanFile(file);
      // TODO: Implement file upload to backend when ready
      // For now, just store the file reference
    }
    event.target.value = '';
  };

  const handleSelectSuggestion = (s: GeoapifySuggestion) => {
    const sourceLabel = s.name || s.addressLine1 || s.label || '';
    const nameOnly = sourceLabel.split(',')[0]?.trim() ?? '';
    setPropertyName(nameOnly);
    setPropertyAddress1(s.addressLine1 || sourceLabel);
    setPropertyCity(s.city ?? '');
    setPropertyState(s.state ?? '');
    setPropertyPincode(s.postcode ?? '');
    setSuggestions([]);
    setSuppressSuggestions(true);
  };

  useEffect(() => {
    const query = propertyName.trim();
    if (suppressSuggestions) {
      setSuggestions([]);
      setSuggestionsError(null);
      return;
    }

    if (!query || query.length < 3) {
      setSuggestions([]);
      setSuggestionsError(null);
      if (abortRef.current) {
        abortRef.current.abort();
      }
      return;
    }

    if (!GEOAPIFY_KEY) {
      setSuggestionsError('Geoapify API key missing. Set VITE_GEOAPIFY_KEY in .env.local and restart.');
      setSuggestions([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      try {
        if (abortRef.current) {
          abortRef.current.abort();
        }
        const controller = new AbortController();
        abortRef.current = controller;
        setIsLoadingSuggestions(true);
        setSuggestionsError(null);

        const url =
          `https://api.geoapify.com/v1/geocode/autocomplete` +
          `?text=${encodeURIComponent(query)}` +
          `&lang=en` +
          `&limit=5` +
          `&filter=countrycode:in` +
          `&apiKey=${encodeURIComponent(GEOAPIFY_KEY)}`;

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          const body = await res.text();
          throw new Error(`Status ${res.status}: ${body || res.statusText}`);
        }
        const data = await res.json();
        const features = Array.isArray(data.features) ? data.features : [];
        const parsed: GeoapifySuggestion[] = features.map((f: any) => {
          const p = f.properties ?? {};
          const buildAddressLine1 = () => {
            const segments: string[] = [];
            const street = `${p.housenumber ? `${p.housenumber} ` : ''}${p.street ?? p.road ?? ''}`.trim();
            const exclude = new Set([
              p.city,
              p.town,
              p.village,
              p.state,
              p.state_code,
              p.postcode,
            ].filter(Boolean));

            const push = (val?: string) => {
              if (val && !exclude.has(val)) {
                segments.push(val);
              }
            };

            push(p.name);
            push(street);
            [
              'block',
              'residential',
              'quarter',
              'neighbourhood',
              'suburb',
              'district',
              'borough',
              'state_district',
              'county',
              'municipality',
              'locality',
            ].forEach((key) => push(p[key]));

            return Array.from(new Set(segments)).join(', ').trim();
          };

          const addressLine1 = buildAddressLine1() || p.address_line1 || '';
          return {
            id: f.place_id ?? `${p.place_id ?? p.datasource?.raw?.place_id ?? p.lat ?? ''}-${p.lon ?? ''}`,
            label: p.formatted ?? p.address_line1 ?? p.name ?? query,
            name: p.name ?? p.address_line1 ?? '',
            addressLine1,
            city: p.city ?? p.town ?? p.village ?? '',
            state: p.state ?? p.state_code ?? '',
            postcode: p.postcode ?? '',
          };
        }).filter((item: GeoapifySuggestion) => item.label);
        setSuggestions(parsed);
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
        setSuggestionsError(err?.message || 'Could not fetch suggestions');
        setSuggestions([]);
      } finally {
        setIsLoadingSuggestions(false);
      }
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [propertyName]);

  return (
    <>
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Building2 className="w-5 h-5 text-primary" />
          My Properties
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleViewAll}
          disabled={properties.length === 0}
        >
          View All
          <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </CardHeader>
      <CardContent>
        {properties.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <div className="p-4 rounded-full bg-muted mb-3">
              <Building2 className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground mb-3">No properties added yet</p>
            <Button variant="outline" size="sm" onClick={handleOpenDialog}>
              <Plus className="w-4 h-4 mr-1" />
              Add Property
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {properties.slice(0, 3).map((property, index) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 rounded-xl border border-border/50 bg-muted/30 hover:border-primary/30 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-foreground">{property.name}</h4>
                    <div className="flex items-center gap-2 mt-1.5 text-sm text-muted-foreground">
                      <span>{property.configuration} BHK</span>
                      <span>•</span>
                      <span>{PROPERTY_TYPE_LABELS[property.propertyType]}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <MapPin className="w-3 h-3" />
                      {property.city}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant="outline" className="text-xs bg-green-500/10 text-green-600 border-green-500/20">
                      {POSSESSION_STATUS_LABELS[property.possessionStatus]}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 w-6 p-0" 
                        onClick={() => handleViewProperty(property)}
                        title="View Property"
                      >
                        <Eye className="w-3 h-3" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 w-6 p-0" 
                        onClick={() => handleEditProperty(property)}
                        title="Edit Property"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteProperty(property)}
                        title="Delete Property"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
            <Button variant="outline" size="sm" className="w-full" onClick={handleOpenDialog}>
              <Plus className="w-4 h-4 mr-1" />
              Add Property
            </Button>
          </div>
        )}
      </CardContent>
      </Card>

      <Dialog open={viewAllOpen} onOpenChange={setViewAllOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              My Properties
            </DialogTitle>
          </DialogHeader>
          {properties.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No properties added yet.
            </div>
          ) : (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {properties.map((property) => (
                <div
                  key={property.id}
                  className="p-4 rounded-xl border border-border/50 bg-muted/30 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-foreground">{property.name}</h4>
                    <div className="flex items-center gap-2 mt-1.5 text-sm text-muted-foreground">
                      <span>{property.configuration} BHK</span>
                      <span>•</span>
                      <span>{PROPERTY_TYPE_LABELS[property.propertyType]}</span>
                    </div>
                      <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {property.city}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge
                        variant="outline"
                        className="text-xs bg-green-500/10 text-green-600 border-green-500/20"
                      >
                        {POSSESSION_STATUS_LABELS[property.possessionStatus]}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleViewProperty(property)}
                          title="View Property"
                        >
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleEditProperty(property)}
                          title="Edit Property"
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                          onClick={() => handleDeleteProperty(property)}
                          title="Delete Property"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            setPropertyName('');
            setPropertyAddress1('');
            setPropertyCity('');
            setPropertyState('');
            setPropertyPincode('');
            setPropertyBHK('');
            setPropertyStatus('in-hand');
            setPropertyType('new-flat');
            setServiceType('new-project');
            setFloorplanName('');
          }
        }}
      >
        <DialogContent className="max-w-xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Add Property
            </DialogTitle>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2 relative">
              <Label htmlFor="property-name">Property Name</Label>
              <Input
                id="property-name"
                placeholder="e.g., Rajapushpa Provincia"
                value={propertyName}
                onChange={(e) => {
                  setPropertyName(e.target.value);
                  setSuppressSuggestions(false);
                }}
                required
              />
              {(suggestions.length > 0 || isLoadingSuggestions || suggestionsError) && (
                <div className="absolute z-20 mt-1 w-full rounded-lg border border-border/60 bg-background shadow-lg overflow-hidden">
                  {isLoadingSuggestions && (
                    <div className="px-3 py-2 text-xs text-muted-foreground">Loading suggestions...</div>
                  )}
                  {suggestionsError && (
                    <div className="px-3 py-2 text-xs text-destructive">{suggestionsError}</div>
                  )}
                  {suggestions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSelectSuggestion(s)}
                      className="w-full text-left px-3 py-2 text-sm rounded-md transition-colors hover:bg-primary/10 focus-visible:bg-primary/10 focus-visible:outline-none"
                    >
                      <div className="font-medium text-foreground">{s.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {[s.city, s.state, s.postcode].filter(Boolean).join(', ')}
                      </div>
                    </button>
                  ))}
                  {!isLoadingSuggestions && !suggestionsError && suggestions.length === 0 && propertyName.trim().length >= 3 && (
                    <div className="px-3 py-2 text-xs text-muted-foreground">No matches</div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="property-address1">Address Line 1</Label>
              <Input
                id="property-address1"
                placeholder="e.g., Street, locality"
                value={propertyAddress1}
                onChange={(e) => setPropertyAddress1(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="property-city">City</Label>
                <Input
                  id="property-city"
                  placeholder="e.g., Hyderabad"
                  value={propertyCity}
                  onChange={(e) => setPropertyCity(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="property-state">State</Label>
                <Input
                  id="property-state"
                  placeholder="e.g., Telangana"
                  value={propertyState}
                  onChange={(e) => setPropertyState(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="property-pincode">Pincode</Label>
                <Input
                  id="property-pincode"
                  placeholder="e.g., 500001"
                  value={propertyPincode}
                  onChange={(e) => setPropertyPincode(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Property Type</Label>
                <Select value={propertyType} onValueChange={(value) => setPropertyType(value as Property['propertyType'])}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROPERTY_TYPE_LABELS)
                      .filter(([key]) => key !== 'resale')
                      .map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="property-configuration">Configuration</Label>
                <Select value={propertyBHK} onValueChange={setPropertyBHK}>
                  <SelectTrigger id="property-configuration">
                    <SelectValue placeholder="Select configuration" />
                  </SelectTrigger>
                  <SelectContent>
                    {CONFIGURATION_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option} BHK
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="project-status">Project Status</Label>
                <Select
                  value={propertyStatus}
                  onValueChange={(value) => setPropertyStatus(value as Property['possessionStatus'])}
                >
                  <SelectTrigger id="project-status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(POSSESSION_STATUS_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-type">Type of Service</Label>
              <Select value={serviceType} onValueChange={(value) => setServiceType(value as 'new-project' | 'renovation')}>
                <SelectTrigger id="service-type">
                  <SelectValue placeholder="Select service type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new-project">New Project</SelectItem>
                  <SelectItem value="renovation">Renovation</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="floorplan-upload">Floorplan</Label>
              <div className="flex items-center gap-3">
                <Button type="button" variant="outline" onClick={handleFloorplanClick} id="floorplan-upload">
                  <Upload className="w-4 h-4 mr-2" />
                  Add Floorplan
                </Button>
                <span className="text-xs text-muted-foreground">* PDF and JPG only</span>
              </div>
              <span className="text-sm text-muted-foreground truncate">
                {floorplanName || 'No file chosen'}
              </span>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={handleCloseDialog} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Property'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <input
        ref={floorplanInputRef}
        type="file"
        accept="application/pdf,image/*"
        className="hidden"
        onChange={handleFloorplanChange}
      />

      {/* View Property Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              {selectedProperty?.name}
            </DialogTitle>
          </DialogHeader>

          {selectedProperty && (
            <div className="space-y-6">
              {/* Property Details */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Configuration</Label>
                    <p className="font-medium">{selectedProperty.configuration} BHK</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Property Type</Label>
                    <p className="font-medium">{PROPERTY_TYPE_LABELS[selectedProperty.propertyType]}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">City</Label>
                    <p className="font-medium">{selectedProperty.city}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Status</Label>
                    <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20 ml-2">
                      {POSSESSION_STATUS_LABELS[selectedProperty.possessionStatus]}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Type of Service</Label>
                    <p className="font-medium">{serviceType === 'renovation' ? 'Renovation' : 'New Project'}</p>
                  </div>
                </div>
                {(selectedProperty.addressLine1 || selectedProperty.state || selectedProperty.pincode) && (
                  <div className="pt-2 border-t">
                    <Label className="text-muted-foreground">Address</Label>
                    <div className="mt-1 space-y-1">
                      {selectedProperty.addressLine1 && (
                        <p className="font-medium">{selectedProperty.addressLine1}</p>
                      )}
                      <p className="text-sm text-muted-foreground">
                        {selectedProperty.city}
                        {selectedProperty.state && `, ${selectedProperty.state}`}
                        {selectedProperty.pincode && ` - ${selectedProperty.pincode}`}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Floor Plan */}
              {selectedProperty.floorplanUrl ? (
                <div className="space-y-2">
                  <Label>Floor Plan</Label>
                  <div className="border rounded-lg overflow-hidden">
                    {selectedProperty.floorplanUrl.toLowerCase().endsWith('.pdf') ? (
                      <iframe
                        src={selectedProperty.floorplanUrl}
                        className="w-full h-96"
                        title="Floor Plan PDF"
                      />
                    ) : (
                      <img
                        src={selectedProperty.floorplanUrl}
                        alt="Floor Plan"
                        className="w-full h-auto max-h-96 object-contain"
                        onError={(e) => {
                          // If presigned URL expired, show message
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML = `
                              <div class="p-8 text-center text-muted-foreground">
                                <p>Floor plan URL has expired. Please edit the property to upload a new one.</p>
                              </div>
                            `;
                          }
                        }}
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>Floor Plan</Label>
                  <div className="border border-dashed rounded-lg p-8 text-center text-muted-foreground">
                    <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No floor plan uploaded</p>
                  </div>
                </div>
              )}

              <DialogFooter>
                <Button variant="outline" onClick={() => setViewDialogOpen(false)}>
                  Close
                </Button>
                <Button onClick={() => {
                  setViewDialogOpen(false);
                  handleEditProperty(selectedProperty);
                }}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Property
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Property Dialog */}
      <Dialog
        open={editDialogOpen}
        onOpenChange={(open) => {
          setEditDialogOpen(open);
          if (!open) {
            setSelectedProperty(null);
            handleCloseDialog();
          }
        }}
      >
        <DialogContent className="max-w-xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Edit Property
            </DialogTitle>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleUpdateProperty}>
            <div className="space-y-2">
              <Label htmlFor="edit-property-name">Property Name</Label>
              <Input
                id="edit-property-name"
                placeholder="e.g., Rajapushpa Provincia"
                value={propertyName}
                onChange={(e) => {
                  setPropertyName(e.target.value);
                  setSuppressSuggestions(false);
                }}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-property-address1">Address Line 1</Label>
              <Input
                id="edit-property-address1"
                placeholder="e.g., Street, locality"
                value={propertyAddress1}
                onChange={(e) => setPropertyAddress1(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-property-city">City</Label>
                <Input
                  id="edit-property-city"
                  placeholder="e.g., Hyderabad"
                  value={propertyCity}
                  onChange={(e) => setPropertyCity(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-property-state">State</Label>
                <Input
                  id="edit-property-state"
                  placeholder="e.g., Telangana"
                  value={propertyState}
                  onChange={(e) => setPropertyState(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-property-pincode">Pincode</Label>
                <Input
                  id="edit-property-pincode"
                  placeholder="e.g., 500001"
                  value={propertyPincode}
                  onChange={(e) => setPropertyPincode(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Property Type</Label>
                <Select value={propertyType} onValueChange={(value) => setPropertyType(value as Property['propertyType'])}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROPERTY_TYPE_LABELS)
                      .filter(([key]) => key !== 'resale')
                      .map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-property-configuration">Configuration</Label>
                <Select value={propertyBHK} onValueChange={setPropertyBHK}>
                  <SelectTrigger id="edit-property-configuration">
                    <SelectValue placeholder="Select configuration" />
                  </SelectTrigger>
                  <SelectContent>
                    {CONFIGURATION_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option} BHK
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-project-status">Project Status</Label>
                <Select
                  value={propertyStatus}
                  onValueChange={(value) => setPropertyStatus(value as Property['possessionStatus'])}
                >
                  <SelectTrigger id="edit-project-status">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(POSSESSION_STATUS_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-service-type">Type of Service</Label>
              <Select value={serviceType} onValueChange={(value) => setServiceType(value as 'new-project' | 'renovation')}>
                <SelectTrigger id="edit-service-type">
                  <SelectValue placeholder="Select service type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new-project">New Project</SelectItem>
                  <SelectItem value="renovation">Renovation</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-floorplan-upload">Floorplan</Label>
              <div className="flex items-center gap-3">
                <Button type="button" variant="outline" onClick={handleFloorplanClick} id="edit-floorplan-upload">
                  <Upload className="w-4 h-4 mr-2" />
                  {selectedProperty?.floorplanUrl ? 'Replace Floorplan' : 'Add Floorplan'}
                </Button>
                <span className="text-xs text-muted-foreground">* PDF and JPG only</span>
              </div>
              {(floorplanName || (!selectedProperty?.floorplanUrl && 'No file chosen')) && (
                <span className="text-sm text-muted-foreground truncate">
                  {floorplanName || 'No file chosen'}
                </span>
              )}
              {selectedProperty?.floorplanUrl && !floorplanFile && (
                <p className="text-xs text-muted-foreground mt-1">
                  Current floorplan will be kept. Upload a new file to replace it.
                </p>
              )}
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={() => {
                setEditDialogOpen(false);
                setSelectedProperty(null);
                handleCloseDialog();
              }} disabled={isUpdating}>
                Cancel
              </Button>
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Property'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
