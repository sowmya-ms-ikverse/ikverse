import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Award, Star, ExternalLink, Filter, Loader2, Check, ChevronDown, X, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { DesignerAPI, Token, AuthAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { transformUser } from '@/lib/apiTransformers';
import type { UserProfile } from '@/types/dashboard';
import { DesignerProfileView } from '@/components/designers/DesignerProfileView';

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

// Design Styles (matching AI Renders)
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

interface Designer {
  id: string;
  name: string;
  avatar: string | null;
  location: string;
  rating: number;
  projectsCompleted: number;
  activeProjects?: number;
  specialization: string;
  expertise?: string[];
  joinedDate?: string;
}

export function DesignerSearchModule() {
  const [state, setState] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [pincode, setPincode] = useState<string>('');
  const [designStyles, setDesignStyles] = useState<string[]>([]);
  const [topDesigners, setTopDesigners] = useState<Designer[]>([]);
  const [localTopDesigners, setLocalTopDesigners] = useState<Designer[]>([]);
  const [searchResults, setSearchResults] = useState<Designer[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searching, setSearching] = useState<boolean>(false);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [localityError, setLocalityError] = useState<string | null>(null);
  const [localityLoading, setLocalityLoading] = useState<boolean>(false);
  const [userLocation, setUserLocation] = useState<string>('');
  const [stylesPopoverOpen, setStylesPopoverOpen] = useState<boolean>(false);
  const [selectedDesignerId, setSelectedDesignerId] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch top designers on component mount
  useEffect(() => {
    const fetchTopDesigners = async () => {
      const token = Token.get();
      if (!token) {
        setError('Not authenticated');
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await DesignerAPI.search({ limit: 3 }, token);
        if (response?.success && response?.designers) {
          setTopDesigners(response.designers);
        }
      } catch (err: any) {
        console.error('Error fetching top designers:', err);
        setError(err.message || 'Failed to load designers');
        toast({
          title: 'Error',
          description: 'Failed to load top designers',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchTopDesigners();
  }, [toast]);

  // Fetch user to get location, then fetch locality-based top designers
  useEffect(() => {
    const fetchUserAndLocalTopDesigners = async () => {
      const token = Token.get();
      if (!token) return;

      try {
        setLocalityLoading(true);
        setLocalityError(null);

        // Get user for location
        const userRes = await AuthAPI.me(token);
        if (userRes?.success && userRes?.user) {
          const user: UserProfile = transformUser(userRes.user);
          const location = user.location || '';
          setUserLocation(location);

          const cityOnly = location.split(',')[0]?.trim();

          if (location) {
            const response = await DesignerAPI.search({ city: cityOnly || location, limit: 3 }, token);
            if (response?.success && response?.designers) {
              setLocalTopDesigners(response.designers);
            } else {
              setLocalTopDesigners([]);
              setLocalityError('No local designers available right now');
            }
          }
        }
      } catch (err: any) {
        console.error('Error fetching locality designers:', err);
        setLocalTopDesigners([]);
        setLocalityError(err?.message || 'Failed to load local designers');
      } finally {
        setLocalityLoading(false);
      }
    };

    fetchUserAndLocalTopDesigners();
  }, []);

  const handleSearch = async () => {
    const token = Token.get();
    if (!token) {
      toast({
        title: 'Error',
        description: 'Please login to search designers',
        variant: 'destructive',
      });
      return;
    }

    try {
      setSearching(true);
      setError(null);
      setHasSearched(true);

      // Map frontend design style values to backend values
      const backendStyles = designStyles.map(styleValue => {
        const styleMapping = DESIGN_STYLES.find(s => s.value === styleValue);
        return styleMapping?.backendValue || styleValue;
      });

      const searchParams: any = {};
      if (state) searchParams.state = state;
      if (city) searchParams.city = city;
      if (pincode) searchParams.pincode = pincode;
      if (backendStyles.length > 0) searchParams.designStyles = backendStyles;

      const response = await DesignerAPI.search(searchParams, token);
      if (response?.success && response?.designers) {
        setSearchResults(response.designers);
        if (response.designers.length === 0) {
          toast({
            title: 'No results',
            description: 'No designers found matching your criteria',
          });
        }
      } else {
        setSearchResults([]);
        toast({
          title: 'Error',
          description: 'Failed to search designers',
          variant: 'destructive',
        });
      }
    } catch (err: any) {
      console.error('Error searching designers:', err);
      setError(err.message || 'Failed to search designers');
      setSearchResults([]);
      toast({
        title: 'Error',
        description: err.message || 'Failed to search designers',
        variant: 'destructive',
      });
    } finally {
      setSearching(false);
    }
  };

  const handleClearFilters = () => {
    setState('');
    setCity('');
    setPincode('');
    setDesignStyles([]);
    setSearchResults([]);
    setHasSearched(false);
    setError(null);
  };

  const handleStyleToggle = (styleValue: string) => {
    if (designStyles.includes(styleValue)) {
      setDesignStyles(designStyles.filter(s => s !== styleValue));
    } else {
      setDesignStyles([...designStyles, styleValue]);
    }
  };

  const handleRemoveStyle = (styleValue: string) => {
    setDesignStyles(designStyles.filter(s => s !== styleValue));
  };

  const handleViewProfile = (designer: Designer) => {
    setSelectedDesignerId(designer.id);
  };

  const handleBackToSearch = () => {
    setSelectedDesignerId(null);
  };

  // If a designer is selected, show their profile
  if (selectedDesignerId) {
    return (
      <DesignerProfileView 
        designerId={selectedDesignerId} 
        onBack={handleBackToSearch} 
      />
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20">
            <Search className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Designer Search</h1>
            <p className="text-sm text-muted-foreground">
              Find the perfect designer for your project
            </p>
          </div>
        </div>

        {/* Top Designers Section */}
        <Card className="border-border/50 bg-gradient-to-br from-primary/5 to-purple-500/5 mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-500" />
              Top Designers of the Month - India
            </CardTitle>
            <CardDescription>
              Our highest-rated designers based on client reviews and project completion
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : error ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>{error}</p>
              </div>
            ) : topDesigners.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No top designers available at the moment</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {topDesigners.map((designer, index) => (
                  <motion.div
                    key={designer.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/30 hover:shadow-lg transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="w-12 h-12 border-2 border-primary/20">
                        <AvatarImage src={designer.avatar || ''} alt={designer.name} />
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {designer.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-foreground truncate">{designer.name}</h3>
                          <Badge variant="outline" className="text-xs bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                            #{index + 1}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
                          <MapPin className="w-3 h-3" />
                          {designer.location || 'Not specified'}
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="flex items-center gap-1 text-sm">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-medium">{designer.rating.toFixed(1)}</span>
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {designer.projectsCompleted} projects
                          </span>
                        </div>
                        <Badge variant="outline" className="mt-2 text-xs">
                          {designer.specialization}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-3 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleViewProfile(designer)}
                    >
                      View Profile
                      <ExternalLink className="w-3 h-3 ml-1" />
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Designers - India Section (duplicate) */}
        <Card className="border-border/50 bg-gradient-to-br from-primary/5 to-purple-500/5 mb-8">
          <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-500" />
                {userLocation ? `Top Designers of the Month - ${userLocation}` : 'Top Designers of the Month - By your locality'}
              </CardTitle>
            <CardDescription>
              {userLocation ? `Best designers near ${userLocation}` : 'Set your location to see top designers near you'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {localityLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : localityError ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>{localityError}</p>
              </div>
            ) : localTopDesigners.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>{userLocation ? 'No local designers available at the moment' : 'Add a location to see local designers'}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {localTopDesigners.map((designer, index) => (
                  <motion.div
                    key={designer.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/30 hover:shadow-lg transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="w-12 h-12 border-2 border-primary/20">
                        <AvatarImage src={designer.avatar || ''} alt={designer.name} />
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {designer.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-foreground truncate">{designer.name}</h3>
                          <Badge variant="outline" className="text-xs bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
                            #{index + 1}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
                          <MapPin className="w-3 h-3" />
                          {designer.location || 'Not specified'}
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="flex items-center gap-1 text-sm">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-medium">{designer.rating.toFixed(1)}</span>
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {designer.projectsCompleted} projects
                          </span>
                        </div>
                        <Badge variant="outline" className="mt-2 text-xs">
                          {designer.specialization}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-3 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleViewProfile(designer)}
                    >
                      View Profile
                      <ExternalLink className="w-3 h-3 ml-1" />
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Search Filters */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-primary" />
              Search Filters
            </CardTitle>
            <CardDescription>
              Filter designers by location and design preferences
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

              {/* Design Styles - Multi Select */}
              <div className="space-y-2">
                <Label htmlFor="design-styles">Design Preferences</Label>
                <Popover open={stylesPopoverOpen} onOpenChange={setStylesPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      id="design-styles"
                      variant="outline"
                      role="combobox"
                      className={cn(
                        "w-full justify-between",
                        designStyles.length === 0 && "text-muted-foreground"
                      )}
                    >
                      {designStyles.length === 0
                        ? "Select styles"
                        : designStyles.length === 1
                        ? DESIGN_STYLES.find(s => s.value === designStyles[0])?.label || designStyles[0]
                        : `${designStyles.length} styles selected`}
                      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[280px] p-0" align="start">
                    <div className="p-2">
                      <div className="space-y-2">
                        {DESIGN_STYLES.map((style) => {
                          const isSelected = designStyles.includes(style.value);
                          return (
                            <div
                              key={style.value}
                              className="flex items-center space-x-2 p-2 rounded-md hover:bg-accent cursor-pointer"
                              onClick={() => handleStyleToggle(style.value)}
                            >
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() => handleStyleToggle(style.value)}
                              />
                              <label
                                className="flex-1 cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                onClick={(e) => e.preventDefault()}
                              >
                                {style.label}
                              </label>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
                {designStyles.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {designStyles.map((styleValue) => {
                      const style = DESIGN_STYLES.find(s => s.value === styleValue);
                      return (
                        <Badge
                          key={styleValue}
                          variant="secondary"
                          className="text-xs pr-1"
                        >
                          {style?.label || styleValue}
                          <button
                            onClick={() => handleRemoveStyle(styleValue)}
                            className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
                            type="button"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button 
                onClick={handleSearch} 
                className="flex-1 md:flex-none"
                disabled={searching}
              >
                {searching ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Search Designers
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={handleClearFilters} disabled={searching}>
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Search Results */}
        {hasSearched && (
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" />
                Search Results
                {searchResults.length > 0 && (
                  <Badge variant="outline" className="ml-2">
                    {searchResults.length} {searchResults.length === 1 ? 'designer' : 'designers'} found
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {error ? (
                <div className="text-center py-8 text-destructive">
                  <p>{error}</p>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No designers found matching your search criteria</p>
                  <p className="text-sm mt-2">Try adjusting your filters or clearing them to see all designers</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {searchResults.map((designer, index) => (
                    <motion.div
                      key={designer.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 rounded-xl border border-border/50 bg-card/80 hover:border-primary/30 hover:shadow-lg transition-all group"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar className="w-12 h-12 border-2 border-primary/20">
                          <AvatarImage src={designer.avatar || ''} alt={designer.name} />
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                            {designer.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground truncate">{designer.name}</h3>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
                            <MapPin className="w-3 h-3" />
                            {designer.location || 'Not specified'}
                          </div>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="flex items-center gap-1 text-sm">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              <span className="font-medium">{designer.rating.toFixed(1)}</span>
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {designer.projectsCompleted} {designer.projectsCompleted === 1 ? 'project' : 'projects'}
                            </span>
                          </div>
                          {designer.expertise && designer.expertise.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {designer.expertise.slice(0, 3).map((style) => (
                                <Badge key={style} variant="outline" className="text-xs">
                                  {style}
                                </Badge>
                              ))}
                              {designer.expertise.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{designer.expertise.length - 3} more
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full mt-3 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleViewProfile(designer)}
                      >
                        View Profile
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </Button>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Initial Placeholder */}
        {!hasSearched && (
          <div className="mt-8 text-center text-muted-foreground">
            <p>Use the filters above to search for designers in your area</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
