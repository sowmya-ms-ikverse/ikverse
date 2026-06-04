import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Plus, X, Check, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

// Major Indian Cities grouped by state
export const SERVICE_CITIES_OPTIONS = [
  // Maharashtra
  'Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Thane', 'Aurangabad',
  // Karnataka
  'Bangalore', 'Mysore', 'Mangalore', 'Hubli',
  // Tamil Nadu
  'Chennai', 'Coimbatore', 'Madurai', 'Salem',
  // Telangana & Andhra Pradesh
  'Hyderabad', 'Visakhapatnam', 'Vijayawada',
  // Gujarat
  'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot',
  // Rajasthan
  'Jaipur', 'Jodhpur', 'Udaipur', 'Kota',
  // Delhi NCR
  'Delhi', 'Gurgaon', 'Noida', 'Faridabad', 'Ghaziabad',
  // Uttar Pradesh
  'Lucknow', 'Kanpur', 'Varanasi', 'Agra',
  // West Bengal
  'Kolkata', 'Howrah', 'Durgapur',
  // Madhya Pradesh
  'Indore', 'Bhopal', 'Jabalpur',
  // Kerala
  'Kochi', 'Thiruvananthapuram', 'Kozhikode',
  // Punjab & Haryana
  'Chandigarh', 'Ludhiana', 'Amritsar',
  // Others
  'Bhubaneswar', 'Patna', 'Ranchi', 'Raipur', 'Goa',
];

interface ServiceCitiesProps {
  selectedCities: string[];
  onCitiesChange: (cities: string[]) => void;
}

export function ServiceCities({ selectedCities, onCitiesChange }: ServiceCitiesProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tempSelectedCities, setTempSelectedCities] = useState<string[]>(selectedCities);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCities = SERVICE_CITIES_OPTIONS.filter(city =>
    city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleToggleCity = (city: string) => {
    if (tempSelectedCities.includes(city)) {
      setTempSelectedCities(tempSelectedCities.filter(c => c !== city));
    } else {
      setTempSelectedCities([...tempSelectedCities, city]);
    }
  };

  const handleSave = () => {
    onCitiesChange(tempSelectedCities);
    setDialogOpen(false);
  };

  const handleRemoveCity = (city: string) => {
    onCitiesChange(selectedCities.filter(c => c !== city));
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setTempSelectedCities(selectedCities);
      setSearchQuery('');
    }
    setDialogOpen(open);
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <MapPin className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <CardTitle className="text-lg">Service Cities</CardTitle>
              <CardDescription>Cities where you offer design services</CardDescription>
            </div>
          </div>
          <Dialog open={dialogOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-1" />
                Add Cities
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[720px] w-[90vw] max-h-[90vh]">
              <DialogHeader>
                <DialogTitle>Select Service Cities</DialogTitle>
                <DialogDescription>
                  Choose the cities where you can provide design services to clients.
                </DialogDescription>
              </DialogHeader>
              
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search cities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Selected Count */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {tempSelectedCities.length} cities selected
                </span>
                {tempSelectedCities.length > 0 && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setTempSelectedCities([])}
                    className="text-destructive hover:text-destructive"
                  >
                    Clear All
                  </Button>
                )}
              </div>

              {/* Cities Grid */}
              <div className="flex flex-wrap gap-2 py-4 max-h-[300px] overflow-y-auto">
                {filteredCities.map((city) => {
                  const isSelected = tempSelectedCities.includes(city);
                  return (
                    <motion.button
                      key={city}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleToggleCity(city)}
                      className={cn(
                        "px-4 py-2 rounded-full border-2 transition-all flex items-center gap-1.5",
                        isSelected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border/50 bg-card hover:border-primary/50"
                      )}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      {city}
                    </motion.button>
                  );
                })}
                {filteredCities.length === 0 && (
                  <p className="text-muted-foreground text-sm w-full text-center py-4">
                    No cities found matching "{searchQuery}"
                  </p>
                )}
              </div>
              
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  Save Changes
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {selectedCities.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No service cities added yet. Click "Add Cities" to specify where you offer your services.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {selectedCities.map((city) => (
              <motion.div
                key={city}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <Badge 
                  variant="secondary" 
                  className="px-3 py-1.5 text-sm flex items-center gap-1.5 hover:bg-secondary/80"
                >
                  <MapPin className="w-3 h-3" />
                  {city}
                  <button
                    onClick={() => handleRemoveCity(city)}
                    className="ml-1 hover:text-destructive transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
