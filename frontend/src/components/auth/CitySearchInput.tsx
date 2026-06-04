import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { CITIES_LIST, CITIES_BY_COUNTRY } from '@/types/auth';
import { MapPin } from 'lucide-react';

interface CitySearchInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
  className?: string;
  countryCode?: string; // Country code to filter cities (e.g., '+91', '+1')
}

export const CitySearchInput = ({ value, onChange, error, className, countryCode }: CitySearchInputProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value);
  const [filteredCities, setFilteredCities] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  useEffect(() => {
    // Get cities based on country code, or all cities if no country code
    const availableCities = countryCode && CITIES_BY_COUNTRY[countryCode]
      ? CITIES_BY_COUNTRY[countryCode]
      : CITIES_LIST;

    if (searchTerm.length > 0) {
      const filtered = availableCities.filter(city =>
        city.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 8);
      setFilteredCities(filtered);
    } else {
      setFilteredCities(availableCities.slice(0, 8));
    }
  }, [searchTerm, countryCode]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setSearchTerm(newValue);
    onChange(newValue);
    setIsOpen(true);
  };

  const handleCitySelect = (city: string) => {
    setSearchTerm(city);
    onChange(city);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <div className="relative">
        <MapPin className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          placeholder="Search city..."
          className={`h-9 pl-8 ${error ? 'border-destructive' : ''} ${className}`}
        />
      </div>
      
      {isOpen && filteredCities.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 mt-1 w-full bg-popover border border-border rounded-md shadow-lg max-h-48 overflow-auto"
        >
          {filteredCities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => handleCitySelect(city)}
              className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              {city}
            </button>
          ))}
          {searchTerm && !filteredCities.includes(searchTerm) && (
            <button
              type="button"
              onClick={() => handleCitySelect(searchTerm)}
              className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground transition-colors border-t border-border"
            >
              Use "{searchTerm}"
            </button>
          )}
        </div>
      )}
    </div>
  );
};

