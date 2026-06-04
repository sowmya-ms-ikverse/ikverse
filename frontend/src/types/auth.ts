// All supported roles across all contexts
export type UserRole = 
  // Freelance/Direct Users
  | 'homeowner' 
  | 'designer' 
  | 'factory'
  // IKVerse Internal Staff
  | 'admin'
  | 'sales'
  | 'support'
  // SaaS Company Tenants
  | 'project_manager'
  | 'site_supervisor'
  | 'accounts'
  | 'org_support';

export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  mobile_country_code: string;
  mobile_number: string;
  email: string;
  city: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface SignUpData {
  firstName: string;
  lastName: string;
  mobileCountryCode: string;
  mobileNumber: string;
  email: string;
  city: string;
  password: string;
  role: UserRole;
  acceptTerms: boolean;
}

export const COUNTRY_CODES = [
  { code: '+91', country: 'India', flag: '🇮🇳' },
  { code: '+1', country: 'USA', flag: '🇺🇸' },
  { code: '+44', country: 'UK', flag: '🇬🇧' },
  { code: '+971', country: 'UAE', flag: '🇦🇪' },
  { code: '+65', country: 'Singapore', flag: '🇸🇬' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
  { code: '+60', country: 'Malaysia', flag: '🇲🇾' },
  { code: '+66', country: 'Thailand', flag: '🇹🇭' },
  { code: '+63', country: 'Philippines', flag: '🇵🇭' },
  { code: '+62', country: 'Indonesia', flag: '🇮🇩' },
  { code: '+64', country: 'New Zealand', flag: '🇳🇿' },
  { code: '+49', country: 'Germany', flag: '🇩🇪' },
  { code: '+33', country: 'France', flag: '🇫🇷' },
  { code: '+39', country: 'Italy', flag: '🇮🇹' },
  { code: '+34', country: 'Spain', flag: '🇪🇸' },
  { code: '+31', country: 'Netherlands', flag: '🇳🇱' },
  { code: '+41', country: 'Switzerland', flag: '🇨🇭' },
  { code: '+46', country: 'Sweden', flag: '🇸🇪' },
  { code: '+47', country: 'Norway', flag: '🇳🇴' },
  { code: '+45', country: 'Denmark', flag: '🇩🇰' },
  { code: '+81', country: 'Japan', flag: '🇯🇵' },
  { code: '+82', country: 'South Korea', flag: '🇰🇷' },
  { code: '+86', country: 'China', flag: '🇨🇳' },
  { code: '+852', country: 'Hong Kong', flag: '🇭🇰' },
  { code: '+27', country: 'South Africa', flag: '🇿🇦' },
  { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦' },
  { code: '+974', country: 'Qatar', flag: '🇶🇦' },
  { code: '+968', country: 'Oman', flag: '🇴🇲' },
  { code: '+973', country: 'Bahrain', flag: '🇧🇭' },
  { code: '+965', country: 'Kuwait', flag: '🇰🇼' },
];

// Cities organized by country code
export const CITIES_BY_COUNTRY: Record<string, string[]> = {
  '+91': [ // India
    'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 
    'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow',
    'Chandigarh', 'Kochi', 'Indore', 'Bhopal', 'Nagpur',
    'Coimbatore', 'Visakhapatnam', 'Surat', 'Vadodara', 'Goa',
    'Noida', 'Gurgaon', 'Faridabad', 'Ghaziabad', 'Mysore',
    'Mangalore', 'Trivandrum', 'Nashik', 'Aurangabad', 'Rajkot',
  ],
  '+1': [ // USA/Canada
    'New York', 'Los Angeles', 'San Francisco', 'Chicago', 'Houston',
    'Miami', 'Boston', 'Seattle', 'Toronto', 'Vancouver', 'Montreal',
    'Washington DC', 'Atlanta', 'Dallas', 'Phoenix', 'Philadelphia',
  ],
  '+44': [ // UK
    'London', 'Manchester', 'Birmingham', 'Liverpool', 'Leeds',
    'Edinburgh', 'Glasgow', 'Bristol', 'Cardiff', 'Belfast',
  ],
  '+971': [ // UAE
    'Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah',
  ],
  '+65': [ // Singapore
    'Singapore',
  ],
  '+61': [ // Australia
    'Sydney', 'Melbourne', 'Perth', 'Brisbane', 'Adelaide',
    'Canberra', 'Gold Coast', 'Newcastle',
  ],
  '+60': [ // Malaysia
    'Kuala Lumpur', 'Penang', 'Johor Bahru', 'Malacca', 'Ipoh',
  ],
  '+66': [ // Thailand
    'Bangkok', 'Chiang Mai', 'Phuket', 'Pattaya', 'Hua Hin',
  ],
  '+63': [ // Philippines
    'Manila', 'Cebu', 'Davao', 'Quezon City', 'Makati',
  ],
  '+62': [ // Indonesia
    'Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang',
  ],
  '+64': [ // New Zealand
    'Auckland', 'Wellington', 'Christchurch', 'Hamilton', 'Dunedin',
  ],
  '+49': [ // Germany
    'Berlin', 'Munich', 'Frankfurt', 'Hamburg', 'Cologne',
    'Stuttgart', 'Düsseldorf', 'Dortmund',
  ],
  '+33': [ // France
    'Paris', 'Lyon', 'Marseille', 'Toulouse', 'Nice',
    'Nantes', 'Strasbourg', 'Montpellier',
  ],
  '+39': [ // Italy
    'Rome', 'Milan', 'Naples', 'Turin', 'Palermo',
    'Genoa', 'Bologna', 'Florence',
  ],
  '+34': [ // Spain
    'Madrid', 'Barcelona', 'Valencia', 'Seville', 'Zaragoza',
    'Málaga', 'Murcia', 'Palma',
  ],
  '+31': [ // Netherlands
    'Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht', 'Eindhoven',
  ],
  '+41': [ // Switzerland
    'Zurich', 'Geneva', 'Basel', 'Bern', 'Lausanne',
  ],
  '+46': [ // Sweden
    'Stockholm', 'Gothenburg', 'Malmö', 'Uppsala', 'Linköping',
  ],
  '+47': [ // Norway
    'Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Bærum',
  ],
  '+45': [ // Denmark
    'Copenhagen', 'Aarhus', 'Odense', 'Aalborg', 'Esbjerg',
  ],
  '+81': [ // Japan
    'Tokyo', 'Osaka', 'Yokohama', 'Nagoya', 'Sapporo',
    'Fukuoka', 'Kobe', 'Kyoto',
  ],
  '+82': [ // South Korea
    'Seoul', 'Busan', 'Incheon', 'Daegu', 'Daejeon',
  ],
  '+86': [ // China
    'Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen', 'Chengdu',
    'Hangzhou', 'Wuhan', 'Xi\'an',
  ],
  '+852': [ // Hong Kong
    'Hong Kong',
  ],
  '+27': [ // South Africa
    'Cape Town', 'Johannesburg', 'Durban', 'Pretoria', 'Port Elizabeth',
  ],
  '+966': [ // Saudi Arabia
    'Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam',
  ],
  '+974': [ // Qatar
    'Doha', 'Al Rayyan', 'Al Wakrah', 'Al Khor',
  ],
  '+968': [ // Oman
    'Muscat', 'Salalah', 'Sohar', 'Nizwa',
  ],
  '+973': [ // Bahrain
    'Manama', 'Riffa', 'Muharraq', 'Hamad Town',
  ],
  '+965': [ // Kuwait
    'Kuwait City', 'Al Ahmadi', 'Hawalli', 'Farwaniya',
  ],
};

// Flattened list for backward compatibility
export const CITIES_LIST = Object.values(CITIES_BY_COUNTRY).flat();

// All role labels
export const ROLE_LABELS: Record<UserRole, string> = {
  // Freelance/Direct Users
  homeowner: 'Homeowner / Client',
  designer: 'Interior Designer / Architect',
  factory: 'Modular Factory Owner',
  // IKVerse Internal Staff
  admin: 'Super Admin',
  sales: 'Marketing & Sales',
  support: 'Product Support',
  // SaaS Company Tenants
  project_manager: 'Project Admin / Manager',
  site_supervisor: 'Site Supervisor',
  accounts: 'Accounting & Billing',
  org_support: 'Customer Support',
};

// Context-specific roles - what roles are available in each signup context
export const ROLES_BY_CONTEXT = {
  freelance: ['homeowner', 'designer', 'factory'] as UserRole[],
  staff: ['admin', 'sales', 'support'] as UserRole[],
  company: ['project_manager', 'site_supervisor', 'accounts', 'org_support'] as UserRole[],
};

// Role descriptions
export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  // Freelance/Direct Users
  homeowner: 'Property owner looking to design and renovate your space',
  designer: 'Independent designer ready to serve clients',
  factory: 'Modular furniture or construction company',
  // IKVerse Internal Staff
  admin: 'Manage platform, tenants, and all super-admin functions',
  sales: 'Handle marketing, ads, and promotions',
  support: 'Provide platform-level support to users',
  // SaaS Company Tenants
  project_manager: 'Manage company team, projects, and credits',
  site_supervisor: 'Oversee on-ground project execution',
  accounts: 'Manage billing, invoices, and accounting',
  org_support: 'Handle support for your company\'s clients',
};

