import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Star, Filter, ArrowLeft, Check, User, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { ConsultationType } from '@/types/bookings';
import { DesignerProfileView } from '@/components/designers/DesignerProfileView';
import { BookingExpertsAPI, Token } from '@/lib/api';

// Indian States
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Chandigarh'
];

// Major Indian Cities
const INDIAN_CITIES = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai',
  'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow',
  'Kochi', 'Chandigarh', 'Indore', 'Bhopal', 'Nagpur',
  'Coimbatore', 'Surat', 'Vadodara', 'Gurgaon', 'Noida'
];

// Design Styles
const DESIGN_STYLES = [
  { value: 'modern', label: 'Modern', backendValue: 'Modern' },
  { value: 'minimalist', label: 'Minimalist', backendValue: 'Minimalist' },
  { value: 'contemporary', label: 'Contemporary', backendValue: 'Contemporary' },
  { value: 'traditional', label: 'Traditional', backendValue: 'Traditional' },
  { value: 'industrial', label: 'Industrial', backendValue: 'Industrial' },
  { value: 'scandinavian', label: 'Scandinavian', backendValue: 'Scandinavian' },
  { value: 'bohemian', label: 'Bohemian', backendValue: 'Bohemian' },
  { value: 'japandi', label: 'Japandi', backendValue: 'Japandi' },
];

// Vastu Specializations
const VASTU_SPECIALIZATIONS = [
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'industrial', label: 'Industrial' },
  { value: 'temple', label: 'Temple/Religious' },
  { value: 'plot', label: 'Plot Selection' },
];

export interface Professional {
  id: string;
  expertId?: number;
  name: string;
  avatar: string | null;
  location: string;
  state: string;
  city: string;
  rating: number;
  projectsCompleted: number;
  specialization: string;
  yearsExperience: number;
  type: 'designer' | 'vastu';
}

interface ProfessionalSelectorProps {
  consultationType: ConsultationType;
  selectedProfessional: Professional | null;
  onSelect: (professional: Professional) => void;
  onBack: () => void;
}

export function ProfessionalSelector({ 
  consultationType, 
  selectedProfessional, 
  onSelect, 
  onBack 
}: ProfessionalSelectorProps) {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [state, setState] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [pincode, setPincode] = useState<string>('');
  const [specialization, setSpecialization] = useState<string>('');
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [filteredProfessionals, setFilteredProfessionals] = useState<Professional[]>([]);
  const [viewingProfileId, setViewingProfileId] = useState<string | null>(null);
  const [hasLocalSelection, setHasLocalSelection] = useState<boolean>(false);

  const isDesign = consultationType === 'design';
  const title = isDesign ? 'Designer' : 'Vastu Consultant';
  const allProfessionals = professionals;
  const specializationOptions = isDesign ? DESIGN_STYLES : VASTU_SPECIALIZATIONS;

  useEffect(() => {
    const fetchTopProfessionals = async () => {
      const token = Token.get();
      if (!token) {
        setProfessionals([]);
        return;
      }

      try {
        const response = await BookingExpertsAPI.list(token, {
          expert_type: isDesign ? 'designer' : 'vastu_consultant',
          available: true,
        });
        if (response?.count && Array.isArray(response?.experts)) {
          const mapped = response.experts.map((expert: any) => {
            return {
              id: String(expert.user_id || expert.id),
              expertId: Number(expert.id),
              name: expert.name || (isDesign ? 'Designer' : 'Vastu Consultant'),
              avatar: expert.avatar_url || null,
              location: 'Online Consultation',
              state: '',
              city: '',
              rating: Number(expert.rating || 0),
              projectsCompleted: 0,
              specialization: isDesign ? 'Interior Design' : 'Vastu',
              yearsExperience: 0,
              type: isDesign ? 'designer' as const : 'vastu' as const,
            };
          });
          setProfessionals(mapped);
        } else {
          setProfessionals([]);
        }
      } catch (err) {
        console.error('Error fetching booking experts:', err);
        setProfessionals([]);
      }
    };

    fetchTopProfessionals();
  }, [isDesign]);

  const handleSearch = () => {
    if (!isDesign) {
      let results = [...allProfessionals];

      if (state) {
        results = results.filter(p => p.state.toLowerCase() === state.toLowerCase());
      }
      if (city) {
        results = results.filter(p => p.city.toLowerCase() === city.toLowerCase());
      }
      if (specialization) {
        results = results.filter(p => 
          p.specialization.toLowerCase() === specialization.toLowerCase()
        );
      }

      if (!state && !city && !pincode && !specialization) {
        results = allProfessionals;
      }

      setFilteredProfessionals(results);
      setSearchPerformed(true);
      return;
    }

    const token = Token.get();
    if (!token) {
      setFilteredProfessionals([]);
      setSearchPerformed(true);
      return;
    }

    let results = [...allProfessionals];
    if (specialization) {
      results = results.filter(p => p.specialization.toLowerCase().includes(specialization.toLowerCase()));
    }
    setFilteredProfessionals(results);
    setSearchPerformed(true);
  };

  const handleClearFilters = () => {
    setState('');
    setCity('');
    setPincode('');
    setSpecialization('');
    setFilteredProfessionals([]);
    setSearchPerformed(false);
  };

  if (viewingProfileId) {
    const selectedProf = filteredProfessionals.find(p => p.id === viewingProfileId) || 
                         professionals.find(p => p.id === viewingProfileId);
    
    const handleBookFromProfile = () => {
      if (selectedProf) {
        onSelect(selectedProf);
        setViewingProfileId(null);
      }
    };

    return (
      <DesignerProfileView 
        designerId={viewingProfileId} 
        onBack={() => setViewingProfileId(null)}
        onBook={handleBookFromProfile}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button and Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Select Your {title}
        </h2>
        <p className="text-muted-foreground">
          Find and choose a {title.toLowerCase()} for your consultation
        </p>
      </div>

      {/* Search Filters */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="w-5 h-5 text-primary" />
            Search Filters
          </CardTitle>
          <CardDescription>
            Filter {title.toLowerCase()}s by location and {isDesign ? 'design' : 'Vastu'} preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* State */}
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Select value={state} onValueChange={setState}>
                <SelectTrigger id="state">
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  {INDIAN_STATES.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* City */}
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger id="city">
                  <SelectValue placeholder="Select city" />
                </SelectTrigger>
                <SelectContent>
                  {INDIAN_CITIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Pincode */}
            <div className="space-y-2">
              <Label htmlFor="pincode">Pincode</Label>
              <Input
                id="pincode"
                type="text"
                placeholder="Enter pincode"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                maxLength={6}
              />
            </div>

            {/* Specialization */}
            <div className="space-y-2">
              <Label htmlFor="specialization">
                {isDesign ? 'Design Preference' : 'Specialization'}
              </Label>
              <Select value={specialization} onValueChange={setSpecialization}>
                <SelectTrigger id="specialization">
                  <SelectValue placeholder="Select style" />
                </SelectTrigger>
                <SelectContent>
                  {specializationOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={handleSearch} className="flex-1 md:flex-none">
              <Search className="w-4 h-4 mr-2" />
              Search {title}s
            </Button>
            <Button variant="outline" onClick={handleClearFilters}>
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchPerformed && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h3 className="text-lg font-semibold text-foreground">
            {filteredProfessionals.length} {title}{filteredProfessionals.length !== 1 ? 's' : ''} Found
          </h3>

          {filteredProfessionals.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="py-12 text-center">
                <User className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-muted-foreground">
                  No {title.toLowerCase()}s found matching your criteria. Try adjusting your filters.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProfessionals.map((professional, index) => (
                <motion.div
                  key={professional.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className={cn(
                      "border-border/50 transition-all hover:shadow-lg group",
                      hasLocalSelection && selectedProfessional?.id === professional.id
                        ? "border-primary ring-2 ring-primary/20"
                        : "hover:border-primary/30"
                    )}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <Avatar className="w-14 h-14 border-2 border-primary/20">
                          <AvatarImage src={professional.avatar} alt={professional.name} />
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                            {professional.name.split(' ').map((n) => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-foreground truncate">{professional.name}</h3>
                            {hasLocalSelection && selectedProfessional?.id === professional.id && (
                              <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                                <Check className="w-4 h-4 text-primary-foreground" />
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                            <MapPin className="w-3 h-3" />
                            {professional.location}
                          </div>

                          <div className="flex items-center flex-wrap gap-3 mt-2">
                            <span className="flex items-center gap-1 text-sm">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              <span className="font-medium">{professional.rating}</span>
                            </span>
                            <span className="text-xs text-muted-foreground">{professional.projectsCompleted} projects</span>
                            <span className="text-xs text-muted-foreground">{professional.yearsExperience} yrs exp</span>
                          </div>

                          <Badge variant="outline" className="mt-2 text-xs">
                            {professional.specialization}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            setViewingProfileId(professional.id);
                          }}
                        >
                          <ExternalLink className="w-3 h-3 mr-1" />
                          View Profile
                        </Button>
                        <Button
                          size="sm"
                          className="flex-1"
                          variant={selectedProfessional?.id === professional.id ? 'default' : 'secondary'}
                          onClick={(e) => {
                            e.stopPropagation();
                            setHasLocalSelection(true);
                            onSelect(professional);
                          }}
                        >
                          {hasLocalSelection && selectedProfessional?.id === professional.id ? (
                            <>
                              <Check className="w-3 h-3 mr-1" />
                              Selected
                            </>
                          ) : (
                            'Select'
                          )}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Initial State - Show Top Professionals */}
      {!searchPerformed && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Top {title}s
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allProfessionals.slice(0, 4).map((professional, index) => (
              <motion.div
                key={professional.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className={cn(
                    "border-border/50 transition-all hover:shadow-lg group",
                    hasLocalSelection && selectedProfessional?.id === professional.id
                      ? "border-primary ring-2 ring-primary/20"
                      : "hover:border-primary/30"
                  )}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <Avatar className="w-14 h-14 border-2 border-primary/20">
                        <AvatarImage src={professional.avatar} alt={professional.name} />
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {professional.name.split(' ').map((n) => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-foreground truncate">{professional.name}</h3>
                          {hasLocalSelection && selectedProfessional?.id === professional.id && (
                            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                              <Check className="w-4 h-4 text-primary-foreground" />
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                          <MapPin className="w-3 h-3" />
                          {professional.location}
                        </div>

                        <div className="flex items-center flex-wrap gap-3 mt-2">
                          <span className="flex items-center gap-1 text-sm">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-medium">{professional.rating}</span>
                          </span>
                          <span className="text-xs text-muted-foreground">{professional.projectsCompleted} projects</span>
                          <span className="text-xs text-muted-foreground">{professional.yearsExperience} yrs exp</span>
                        </div>

                        <Badge variant="outline" className="mt-2 text-xs">
                          {professional.specialization}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          setViewingProfileId(professional.id);
                        }}
                      >
                        <ExternalLink className="w-3 h-3 mr-1" />
                        View Profile
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1"
                        variant={selectedProfessional?.id === professional.id ? 'default' : 'secondary'}
                        onClick={(e) => {
                          e.stopPropagation();
                          setHasLocalSelection(true);
                          onSelect(professional);
                        }}
                      >
                        {hasLocalSelection && selectedProfessional?.id === professional.id ? (
                          <>
                            <Check className="w-3 h-3 mr-1" />
                            Selected
                          </>
                        ) : (
                          'Select'
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <p className="text-sm text-center text-muted-foreground mt-4">
            Use the search filters above to find more {title.toLowerCase()}s in your area
          </p>
        </motion.div>
      )}
    </div>
  );
}
