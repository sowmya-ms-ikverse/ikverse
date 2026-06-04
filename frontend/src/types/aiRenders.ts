export type RoomType = 
  | 'living-room'
  | 'master-bedroom'
  | 'kids-bedroom'
  | 'guest-bedroom'
  | 'kitchen'
  | 'bathroom'
  | 'lounge-area'
  | 'balcony'
  | 'puja-room';

export type DesignStyle = 
  | 'contemporary'
  | 'indian-traditional'
  | 'japandi'
  | 'boho'
  | 'minimalist'
  | 'scandinavian'
  | 'maximalist'
  | 'french-country'
  | 'eclectic'
  | 'rustic'
  | 'art-deco'
  | 'english-country'
  | 'transitional'
  | 'biophilic';

export interface RoomDimensions {
  width: number;
  length: number;
  ceilingHeight: number;
}

export interface RenderRequest {
  roomType: RoomType;
  dimensions: RoomDimensions;
  designStyle: DesignStyle;
  prompt: string;
}

export interface CreditPackage {
  id: string;
  credits: number;
  price: number;
  popular?: boolean;
}

export const ROOM_TYPES: { value: RoomType; label: string }[] = [
  { value: 'living-room', label: 'Living Room' },
  { value: 'master-bedroom', label: 'Master Bedroom' },
  { value: 'kids-bedroom', label: 'Kids Bedroom' },
  { value: 'guest-bedroom', label: 'Guest Bedroom' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'bathroom', label: 'Bathroom' },
  { value: 'lounge-area', label: 'Lounge Area' },
  { value: 'balcony', label: 'Balcony' },
  { value: 'puja-room', label: 'Puja Room' },
];

export const DESIGN_STYLES: { value: DesignStyle; label: string }[] = [
  { value: 'contemporary', label: 'Contemporary' },
  { value: 'indian-traditional', label: 'Indian Traditional' },
  { value: 'japandi', label: 'Japandi' },
  { value: 'boho', label: 'BOHO' },
  { value: 'minimalist', label: 'Minimalist' },
  { value: 'scandinavian', label: 'Scandinavian' },
  { value: 'maximalist', label: 'Maximalist' },
  { value: 'french-country', label: 'French Country' },
  { value: 'eclectic', label: 'Eclectic' },
  { value: 'rustic', label: 'Rustic' },
  { value: 'art-deco', label: 'Art Deco' },
  { value: 'english-country', label: 'English Country' },
  { value: 'transitional', label: 'Transitional' },
  { value: 'biophilic', label: 'Biophilic' },
];

export const CREDIT_PACKAGES: CreditPackage[] = [
  { id: 'pack-25', credits: 25, price: 1999 },
  { id: 'pack-50', credits: 50, price: 3499, popular: true },
  { id: 'pack-100', credits: 100, price: 5999 },
];

// Finisher materials applicable to modular/cabinetry units
export const FINISHER_MATERIALS = [
  'Laminate',
  'Acrylic',
  'PU',
  'Duco',
  'Veneer',
  'Solid Wood',
  'Membrane',
] as const;

export type FinisherMaterial = typeof FINISHER_MATERIALS[number];

// Keywords identifying units that take a finisher material choice
const FINISHER_UNIT_KEYWORDS = [
  'wardrobe',
  'kitchen',
  'breakfast counter',
  'tall unit',
  'tall pantry',
  'pantry unit',
  'console',
  'tv console',
  'tv back panel',
  'wallpanel',
  'wall panel',
  'study table',
  'dresser',
  'vanity',
  'storage unit',
  'puja console',
  'bed side table',
  'profile shutter',
  'backpanel',
];

export function unitNeedsFinisher(unit: string): boolean {
  const u = unit.toLowerCase();
  return FINISHER_UNIT_KEYWORDS.some(k => u.includes(k));
}


export const ROOM_PRESET_DIMENSIONS: Record<RoomType, RoomDimensions> = {
  'living-room': { width: 12, length: 16, ceilingHeight: 10 },
  'master-bedroom': { width: 13, length: 14, ceilingHeight: 10 },
  'kids-bedroom': { width: 11, length: 13, ceilingHeight: 10 },
  'guest-bedroom': { width: 10, length: 12, ceilingHeight: 10 },
  'kitchen': { width: 9, length: 12, ceilingHeight: 9 },
  'bathroom': { width: 6, length: 8, ceilingHeight: 8 },
  'lounge-area': { width: 12, length: 14, ceilingHeight: 10 },
  'balcony': { width: 8, length: 10, ceilingHeight: 9 },
  'puja-room': { width: 8, length: 10, ceilingHeight: 9 },
};

// Room Units Mapping
export const ROOM_UNITS: Record<RoomType, string[]> = {
  'master-bedroom': [
    'Wallpanel', 'Beds', 'Sofa', 'Ottoman', 'Swing Wardrobe', 'Sliding Wardrobe',
    'Profile Shutter Wardrobe', 'Carpets', 'Curtains', 'Study Table', 'Dresser',
    'Console Unit', 'Bed Side Table', 'Accent Chair', 'False Ceiling'
  ],
  'living-room': [
    'Sofa', 'Accent Chair', 'Loungers', 'Centre Table', 'TV Console Unit',
    'Sofa Backpanel', 'TV Back Panel', 'False Ceiling', 'Fan', 'Chandelier',
    'Designer Light', 'Floor Lamps', 'Carpets', 'Curtains', 'Planters', 'Decor'
  ],
  'kids-bedroom': [
    'Wallpanel', 'Beds', 'Sofa', 'Ottoman', 'Swing Wardrobe', 'Sliding Wardrobe',
    'Profile Shutter Wardrobe', 'Carpets', 'Curtains', 'Study Table', 'Dresser',
    'Console Unit', 'Bed Side Table', 'Accent Chair', 'False Ceiling'
  ],
  'guest-bedroom': [
    'Wallpanel', 'Beds', 'Sofa', 'Ottoman', 'Swing Wardrobe', 'Sliding Wardrobe',
    'Profile Shutter Wardrobe', 'Carpets', 'Curtains', 'Study Table', 'Dresser',
    'Console Unit', 'Bed Side Table', 'Accent Chair', 'False Ceiling'
  ],
  'kitchen': [
    'Modular Kitchen', 'Tall Pantry Units', 'Tall Unit with OTG and Microwave',
    'False Ceiling', 'Breakfast Counter', 'Island Kitchen', 'Chimney', 'Hob',
    'Profile Shutter Units'
  ],
  'bathroom': [
    'Vanity Units', 'Shower Partitions', 'Shower Cubicles', 'Jacuzzi',
    'Cloud Showers', 'Sinks', 'Storage Units'
  ],
  'lounge-area': [
    'Sofa', 'Accent Chair', 'Loungers', 'Centre Table', 'TV Console Unit',
    'Sofa Backpanel', 'TV Back Panel', 'False Ceiling', 'Fan', 'Chandelier',
    'Designer Light', 'Floor Lamps', 'Carpets', 'Curtains', 'Planters', 'Decor'
  ],
  'balcony': [
    'Planters', 'Seating', 'Swing', 'Flooring', 'Railings', 'Lighting'
  ],
  'puja-room': [
    'Backpanel', 'Puja Console', 'Profile Shutter Doors', 'Gopura',
    'Corian Marble', 'Onyx Backpanel'
  ]
};
