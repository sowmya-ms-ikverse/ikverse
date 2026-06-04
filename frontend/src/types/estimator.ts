// ==================== ROOM TYPES ====================
export type RoomType = 
  | 'Kitchen' 
  | 'Master Bedroom' 
  | 'Kids Bedroom' 
  | 'Guest Bedroom' 
  | 'Bathroom' 
  | 'Living Room' 
  | 'Puja Room' 
  | 'Utility' 
  | 'Lounge Area' 
  | 'Balcony' 
  | 'Terrace' 
  | 'Dining';

export const ROOM_TYPES: RoomType[] = [
  'Kitchen',
  'Master Bedroom',
  'Kids Bedroom',
  'Guest Bedroom',
  'Bathroom',
  'Living Room',
  'Puja Room',
  'Utility',
  'Lounge Area',
  'Balcony',
  'Terrace',
  'Dining',
];

// ==================== MODULAR UNIT TYPES ====================
export type ModularUnitType = 
  // Kitchen & Utility
  | 'Wall Unit' 
  | 'Base Unit' 
  | 'Tall Unit' 
  | 'Loft'
  | 'Washing Machine Unit'
  | 'Dishwasher Unit'
  // Bedroom
  | 'Swing Wardrobe' 
  | 'Sliding Wardrobe' 
  | 'Floor to Ceiling Swing Wardrobe'
  | 'Floor to Ceiling Sliding Wardrobe'
  | 'Aristo'
  | 'TV Unit' 
  | 'Dresser Unit'
  | 'Study Unit'
  // Bathroom
  | 'Vanity Unit' 
  | 'Storage Unit'
  // Living / Lounge / Dining
  | 'Entertainment Unit'
  | 'Bookshelf'
  | 'Crockery Unit'
  | 'Console Unit'
  // Puja
  | 'Puja Console Unit'
  // Terrace
  | 'Dry Pantry Base Unit';

export const ROOM_MODULAR_UNITS: Record<RoomType, ModularUnitType[]> = {
  'Kitchen': ['Wall Unit', 'Base Unit', 'Tall Unit', 'Loft'],
  'Master Bedroom': ['Swing Wardrobe', 'Sliding Wardrobe', 'Floor to Ceiling Swing Wardrobe', 'Floor to Ceiling Sliding Wardrobe', 'Aristo', 'TV Unit', 'Dresser Unit', 'Loft', 'Study Unit'],
  'Kids Bedroom': ['Swing Wardrobe', 'Sliding Wardrobe', 'Floor to Ceiling Swing Wardrobe', 'Floor to Ceiling Sliding Wardrobe', 'Aristo', 'TV Unit', 'Dresser Unit', 'Loft', 'Study Unit'],
  'Guest Bedroom': ['Swing Wardrobe', 'Sliding Wardrobe', 'Floor to Ceiling Swing Wardrobe', 'Floor to Ceiling Sliding Wardrobe', 'Aristo', 'TV Unit', 'Dresser Unit', 'Loft', 'Study Unit'],
  'Bathroom': ['Vanity Unit', 'Storage Unit'],
  'Living Room': ['Entertainment Unit', 'Tall Unit', 'Bookshelf', 'Storage Unit'],
  'Puja Room': ['Puja Console Unit'],
  'Utility': ['Wall Unit', 'Base Unit', 'Tall Unit', 'Loft', 'Washing Machine Unit', 'Dishwasher Unit'],
  'Lounge Area': ['Entertainment Unit', 'Tall Unit', 'Bookshelf', 'Storage Unit'],
  'Balcony': ['Tall Unit', 'Storage Unit'],
  'Terrace': ['Dry Pantry Base Unit', 'Wall Unit', 'Storage Unit'],
  'Dining': ['Entertainment Unit', 'Crockery Unit', 'Tall Unit', 'Storage Unit', 'Console Unit'],
};

// ==================== NON-MODULAR UNIT TYPES ====================
export type NonModularUnitType = 
  // Kitchen / Utility / Bathroom
  | 'Sink'
  | 'Countertop'
  | 'Shower Partition'
  | 'Grid Ceiling'
  | 'VPC Ceiling'
  // Bedroom
  | 'Storage Bed'
  | 'Non Storage Bed'
  | 'Console Unit'
  | 'Bedside Table'
  | 'Study Table'
  | 'Bed Headboard'
  | 'Automated Bed'
  | 'Curtains'
  | 'False Ceiling'
  | 'Wall Panels'
  // Living / Lounge
  | 'Sofa Set'
  | 'Accent Chair'
  | 'Wing Arm Chair'
  | 'Decor'
  | 'TV Back Panel'
  | 'Partitions'
  // Puja
  | 'Puja Back Panel'
  | 'CNC Doors'
  | 'Aluminium Profile'
  | 'Glass Shutters'
  // Balcony / Terrace
  | 'Gazeebo'
  // Dining
  | 'Dining Table'
  | 'Dining Chair'
  | 'Wall Decor'
  | 'Serving Trolleys'
  | 'Bar Units';

export const ROOM_NON_MODULAR_UNITS: Record<RoomType, NonModularUnitType[]> = {
  'Kitchen': ['Sink', 'Countertop'],
  'Master Bedroom': ['Storage Bed', 'Non Storage Bed', 'Console Unit', 'Bedside Table', 'Study Table', 'Bed Headboard', 'Automated Bed', 'Curtains', 'False Ceiling', 'Wall Panels'],
  'Kids Bedroom': ['Storage Bed', 'Non Storage Bed', 'Console Unit', 'Bedside Table', 'Study Table', 'Bed Headboard', 'Automated Bed', 'Curtains', 'False Ceiling', 'Wall Panels'],
  'Guest Bedroom': ['Storage Bed', 'Non Storage Bed', 'Console Unit', 'Bedside Table', 'Study Table', 'Bed Headboard', 'Automated Bed', 'Curtains', 'False Ceiling', 'Wall Panels'],
  'Bathroom': ['Shower Partition', 'Grid Ceiling', 'VPC Ceiling', 'Countertop'],
  'Living Room': ['Sofa Set', 'Accent Chair', 'Wing Arm Chair', 'Decor', 'TV Back Panel', 'Partitions', 'Console Unit', 'False Ceiling', 'Curtains', 'Wall Panels'],
  'Puja Room': ['Puja Back Panel', 'CNC Doors', 'Aluminium Profile', 'Glass Shutters', 'Wall Panels'],
  'Utility': ['Sink', 'Countertop'],
  'Lounge Area': ['Sofa Set', 'Accent Chair', 'Wing Arm Chair', 'Decor', 'TV Back Panel', 'Partitions', 'Console Unit', 'Curtains', 'Wall Panels'],
  'Balcony': ['False Ceiling', 'Wall Panels'],
  'Terrace': ['Gazeebo'],
  'Dining': ['Dining Table', 'Dining Chair', 'Wall Decor', 'Partitions', 'Serving Trolleys', 'Bar Units', 'False Ceiling', 'Curtains', 'Wall Panels'],
};

// ==================== MODULAR FINISHER MATERIALS ====================
export type ModularFinisher = 
  | 'Laminate'
  | 'Prelam Acrylic 1mm'
  | 'Prelam Acrylic 2mm'
  | 'Acrylic 2mm'
  | 'Membrane'
  | 'PU'
  | 'Aluminium'
  | 'Stainless Steel'
  | 'Solid Wood'
  | 'Leather Laminate'
  | 'Lacquered Glass'
  | 'Veneer'
  | 'Tinted Glass'
  | 'Aluminium Profile with Glass'
  | 'Duco'
  | 'Glass';

export const ROOM_MODULAR_FINISHERS: Record<RoomType, ModularFinisher[]> = {
  'Kitchen': ['Laminate', 'Prelam Acrylic 1mm', 'Prelam Acrylic 2mm', 'Acrylic 2mm', 'Membrane', 'PU', 'Aluminium', 'Stainless Steel', 'Solid Wood'],
  'Master Bedroom': ['Laminate', 'Acrylic 2mm', 'PU', 'Leather Laminate', 'Lacquered Glass', 'Veneer', 'Tinted Glass', 'Aluminium Profile with Glass'],
  'Kids Bedroom': ['Laminate', 'Acrylic 2mm', 'PU', 'Leather Laminate', 'Lacquered Glass', 'Veneer', 'Tinted Glass', 'Aluminium Profile with Glass'],
  'Guest Bedroom': ['Laminate', 'Acrylic 2mm', 'PU', 'Leather Laminate', 'Lacquered Glass', 'Veneer', 'Tinted Glass', 'Aluminium Profile with Glass'],
  'Bathroom': ['Acrylic 2mm', 'PU', 'Laminate'],
  'Living Room': ['Laminate', 'Acrylic 2mm', 'PU', 'Duco', 'Aluminium Profile with Glass', 'Veneer', 'Membrane', 'Glass'],
  'Puja Room': ['Laminate', 'Acrylic 2mm', 'PU', 'Duco', 'Aluminium Profile with Glass', 'Veneer', 'Membrane', 'Glass'],
  'Utility': ['Laminate', 'Prelam Acrylic 1mm', 'Prelam Acrylic 2mm', 'Acrylic 2mm', 'Membrane', 'PU', 'Aluminium', 'Stainless Steel', 'Solid Wood'],
  'Lounge Area': ['Laminate', 'Acrylic 2mm', 'PU', 'Duco', 'Aluminium Profile with Glass', 'Veneer', 'Membrane', 'Glass'],
  'Balcony': ['Laminate', 'Prelam Acrylic 1mm', 'Prelam Acrylic 2mm', 'Acrylic 2mm', 'Membrane', 'PU', 'Aluminium', 'Stainless Steel', 'Solid Wood'],
  'Terrace': ['Laminate', 'Prelam Acrylic 1mm', 'Prelam Acrylic 2mm', 'Acrylic 2mm', 'Membrane', 'PU', 'Aluminium', 'Stainless Steel', 'Solid Wood'],
  'Dining': ['Laminate', 'Prelam Acrylic 1mm', 'Prelam Acrylic 2mm', 'Acrylic 2mm', 'Membrane', 'PU', 'Aluminium', 'Stainless Steel', 'Solid Wood'],
};

// ==================== NON-MODULAR FINISHER MATERIALS ====================
export type NonModularFinisher = 
  | 'Granite'
  | 'Quartz'
  | 'SS'
  | 'Laminate'
  | 'Acrylic'
  | 'Membrane'
  | 'PU'
  | 'Veneer'
  | 'Aluminium Profile'
  | 'Glass'
  | 'Gyproc'
  | 'Fabric'
  | 'Leatherette'
  | 'Duco'
  | 'Solid Wood'
  | 'Wood with Glass'
  | 'Glass with Nano Coating'
  | 'Corian Marble'
  | 'Onyx'
  | 'Alabaster'
  | 'VPC'
  | 'WPC'
  | 'MS'
  | 'MS Framing'
  | 'Tiles';

export const ROOM_NON_MODULAR_FINISHERS: Record<RoomType, NonModularFinisher[]> = {
  'Kitchen': ['Granite', 'Quartz', 'SS'],
  'Master Bedroom': ['Laminate', 'Acrylic', 'Membrane', 'PU', 'Veneer', 'Aluminium Profile', 'Glass', 'Gyproc', 'Fabric', 'Leatherette'],
  'Kids Bedroom': ['Laminate', 'Acrylic', 'Membrane', 'PU', 'Veneer', 'Aluminium Profile', 'Glass', 'Gyproc', 'Fabric', 'Leatherette'],
  'Guest Bedroom': ['Laminate', 'Acrylic', 'Membrane', 'PU', 'Veneer', 'Aluminium Profile', 'Glass', 'Gyproc', 'Fabric', 'Leatherette'],
  'Bathroom': ['SS', 'Quartz', 'Granite', 'Glass', 'Glass with Nano Coating'],
  'Living Room': ['Laminate', 'Acrylic', 'PU', 'Duco', 'Veneer', 'Solid Wood', 'SS', 'Wood with Glass', 'Fabric', 'Gyproc'],
  'Puja Room': ['Laminate', 'Acrylic', 'PU', 'Duco', 'Veneer', 'Corian Marble', 'Granite', 'Quartz', 'Onyx', 'Alabaster'],
  'Utility': ['SS', 'Quartz', 'Granite'],
  'Lounge Area': ['Laminate', 'Acrylic', 'PU', 'Duco', 'Veneer', 'Solid Wood', 'SS', 'Wood with Glass'],
  'Balcony': ['Gyproc', 'VPC', 'WPC', 'MS'],
  'Terrace': ['MS Framing', 'Tiles'],
  'Dining': ['Laminate', 'Acrylic', 'PU', 'Duco', 'Veneer', 'Solid Wood', 'SS', 'Wood with Glass', 'Fabric', 'Gyproc'],
};

// ==================== ACCESSORIES ====================
export type Accessory = 
  // Kitchen / Utility / Terrace
  | '3 Tandems + BPO'
  | 'Half Pantry'
  | 'Full Pantry'
  | 'Magic Corner'
  | 'Corner Unit'
  | 'Under Counter RO'
  | 'Garbage Disposal'
  | 'Rattan Basket'
  | 'Cutlery Tray'
  | 'Spice Rack Wall Unit'
  | 'Dustbin'
  | 'GTPT Unit'
  | 'Pull Down Cloth Hanger'
  | 'Invisible Grills'
  // Bedroom
  | 'Hanger Pull Down'
  | 'Hanger Rod'
  | 'Handles'
  | 'Locker 25 Ltr'
  | 'Accessory Tray'
  | 'Trouser Pull Out Single'
  | 'Trouser Pull Out Multi'
  | 'Iron Board'
  | 'Pull Out Mirror'
  | 'Laundry Basket'
  | 'Organiser Basket'
  // Bathroom
  | 'Towel Rack'
  | 'Towel Ring'
  | 'Tissue Holder'
  | 'Cloth Hook'
  | 'Soap Tray'
  | 'Soap Dispenser'
  | 'Makeup Mirror'
  // Living Room
  | 'Planters'
  // Puja
  | 'Bells'
  | 'Brass Inlays'
  // Dining
  | 'Wine Rack'
  | 'Tandems'
  | 'Cutlery Organiser';

export const ROOM_ACCESSORIES: Record<RoomType, Accessory[]> = {
  'Kitchen': ['3 Tandems + BPO', 'Half Pantry', 'Full Pantry', 'Magic Corner', 'Corner Unit', 'Under Counter RO', 'Garbage Disposal', 'Rattan Basket', 'Cutlery Tray', 'Spice Rack Wall Unit', 'Dustbin', 'GTPT Unit'],
  'Master Bedroom': ['Hanger Pull Down', 'Hanger Rod', 'Handles', 'Locker 25 Ltr', 'Accessory Tray', 'Trouser Pull Out Single', 'Trouser Pull Out Multi', 'Iron Board', 'Pull Out Mirror', 'Laundry Basket', 'Organiser Basket'],
  'Kids Bedroom': ['Hanger Pull Down', 'Hanger Rod', 'Handles', 'Locker 25 Ltr', 'Accessory Tray', 'Trouser Pull Out Single', 'Trouser Pull Out Multi', 'Iron Board', 'Pull Out Mirror', 'Laundry Basket', 'Organiser Basket'],
  'Guest Bedroom': ['Hanger Pull Down', 'Hanger Rod', 'Handles', 'Locker 25 Ltr', 'Accessory Tray', 'Trouser Pull Out Single', 'Trouser Pull Out Multi', 'Iron Board', 'Pull Out Mirror', 'Laundry Basket', 'Organiser Basket'],
  'Bathroom': ['Towel Rack', 'Towel Ring', 'Tissue Holder', 'Cloth Hook', 'Soap Tray', 'Soap Dispenser', 'Makeup Mirror'],
  'Living Room': ['Planters'],
  'Puja Room': ['Bells', 'Brass Inlays'],
  'Utility': ['GTPT Unit', 'Pull Down Cloth Hanger', 'Invisible Grills'],
  'Lounge Area': [],
  'Balcony': ['Invisible Grills', 'Pull Down Cloth Hanger'],
  'Terrace': ['3 Tandems + BPO', 'Half Pantry', 'Full Pantry', 'Magic Corner', 'Corner Unit', 'Under Counter RO', 'Garbage Disposal', 'Rattan Basket', 'Cutlery Tray', 'Spice Rack Wall Unit', 'Dustbin', 'GTPT Unit'],
  'Dining': ['Wine Rack', 'Tandems', 'Cutlery Organiser'],
};

// ==================== HARDWARE ====================
export type Hardware = 'Ebco' | 'Hettich' | 'Hafele';

export const HARDWARE_OPTIONS: Hardware[] = ['Ebco', 'Hettich', 'Hafele'];

// ==================== DATA INTERFACES ====================
export interface UnitAccessory {
  id: string;
  name: Accessory;
  quantity: number;
}

export interface ModularUnit {
  id: string;
  type: ModularUnitType | '';
  finisher: ModularFinisher | '';
  hardware: Hardware | '';
  height: number;
  width: number;
  quantity: number;
  accessories: UnitAccessory[];
}

export interface NonModularUnit {
  id: string;
  type: NonModularUnitType | '';
  finisher: NonModularFinisher | '';
  quantity: number;
}

export interface Room {
  id: string;
  type: RoomType;
  modularUnits: ModularUnit[];
  nonModularUnits: NonModularUnit[];
}

export interface EstimatorState {
  rooms: Room[];
  totalEstimate: number;
}

// ==================== PRICING DATA ====================
export const MODULAR_UNIT_BASE_PRICES: Record<ModularUnitType, number> = {
  'Wall Unit': 18000,
  'Base Unit': 22000,
  'Tall Unit': 45000,
  'Loft': 12000,
  'Washing Machine Unit': 15000,
  'Dishwasher Unit': 18000,
  'Swing Wardrobe': 45000,
  'Sliding Wardrobe': 65000,
  'Floor to Ceiling Swing Wardrobe': 85000,
  'Floor to Ceiling Sliding Wardrobe': 95000,
  'Aristo': 55000,
  'TV Unit': 25000,
  'Dresser Unit': 22000,
  'Study Unit': 18000,
  'Vanity Unit': 28000,
  'Storage Unit': 15000,
  'Entertainment Unit': 35000,
  'Bookshelf': 12000,
  'Crockery Unit': 32000,
  'Console Unit': 18000,
  'Puja Console Unit': 25000,
  'Dry Pantry Base Unit': 28000,
};

export const NON_MODULAR_UNIT_BASE_PRICES: Record<NonModularUnitType, number> = {
  'Sink': 8000,
  'Countertop': 15000,
  'Shower Partition': 25000,
  'Grid Ceiling': 18000,
  'VPC Ceiling': 22000,
  'Storage Bed': 45000,
  'Non Storage Bed': 35000,
  'Console Unit': 18000,
  'Bedside Table': 8000,
  'Study Table': 15000,
  'Bed Headboard': 25000,
  'Automated Bed': 120000,
  'Curtains': 12000,
  'False Ceiling': 35000,
  'Wall Panels': 28000,
  'Sofa Set': 85000,
  'Accent Chair': 25000,
  'Wing Arm Chair': 35000,
  'Decor': 15000,
  'TV Back Panel': 22000,
  'Partitions': 35000,
  'Puja Back Panel': 18000,
  'CNC Doors': 28000,
  'Aluminium Profile': 15000,
  'Glass Shutters': 22000,
  'Gazeebo': 150000,
  'Dining Table': 45000,
  'Dining Chair': 8000,
  'Wall Decor': 12000,
  'Serving Trolleys': 18000,
  'Bar Units': 55000,
};

export const MODULAR_FINISHER_MULTIPLIERS: Record<ModularFinisher, number> = {
  'Laminate': 1.0,
  'Prelam Acrylic 1mm': 1.15,
  'Prelam Acrylic 2mm': 1.25,
  'Acrylic 2mm': 1.4,
  'Membrane': 1.1,
  'PU': 1.6,
  'Aluminium': 1.5,
  'Stainless Steel': 1.8,
  'Solid Wood': 2.0,
  'Leather Laminate': 1.35,
  'Lacquered Glass': 1.7,
  'Veneer': 1.5,
  'Tinted Glass': 1.45,
  'Aluminium Profile with Glass': 1.7,
  'Duco': 1.8,
  'Glass': 1.3,
};

export const NON_MODULAR_FINISHER_MULTIPLIERS: Record<NonModularFinisher, number> = {
  'Granite': 1.0,
  'Quartz': 1.3,
  'SS': 1.2,
  'Laminate': 1.0,
  'Acrylic': 1.4,
  'Membrane': 1.1,
  'PU': 1.6,
  'Veneer': 1.5,
  'Aluminium Profile': 1.5,
  'Glass': 1.3,
  'Gyproc': 1.0,
  'Fabric': 1.2,
  'Leatherette': 1.35,
  'Duco': 1.8,
  'Solid Wood': 2.0,
  'Wood with Glass': 1.6,
  'Glass with Nano Coating': 1.5,
  'Corian Marble': 2.2,
  'Onyx': 2.5,
  'Alabaster': 2.3,
  'VPC': 1.1,
  'WPC': 1.15,
  'MS': 1.0,
  'MS Framing': 1.1,
  'Tiles': 0.9,
};

export const HARDWARE_PRICES: Record<Hardware, number> = {
  'Ebco': 5000,
  'Hettich': 8000,
  'Hafele': 12000,
};

export const ACCESSORY_PRICES: Record<Accessory, number> = {
  '3 Tandems + BPO': 18000,
  'Half Pantry': 25000,
  'Full Pantry': 45000,
  'Magic Corner': 35000,
  'Corner Unit': 22000,
  'Under Counter RO': 8000,
  'Garbage Disposal': 12000,
  'Rattan Basket': 3500,
  'Cutlery Tray': 2500,
  'Spice Rack Wall Unit': 5000,
  'Dustbin': 4000,
  'GTPT Unit': 8000,
  'Pull Down Cloth Hanger': 6000,
  'Invisible Grills': 15000,
  'Hanger Pull Down': 8000,
  'Hanger Rod': 1500,
  'Handles': 500,
  'Locker 25 Ltr': 4500,
  'Accessory Tray': 3000,
  'Trouser Pull Out Single': 5500,
  'Trouser Pull Out Multi': 8500,
  'Iron Board': 6000,
  'Pull Out Mirror': 4500,
  'Laundry Basket': 5000,
  'Organiser Basket': 3500,
  'Towel Rack': 2000,
  'Towel Ring': 800,
  'Tissue Holder': 600,
  'Cloth Hook': 400,
  'Soap Tray': 500,
  'Soap Dispenser': 1200,
  'Makeup Mirror': 3500,
  'Planters': 2500,
  'Bells': 1500,
  'Brass Inlays': 8000,
  'Wine Rack': 12000,
  'Tandems': 6000,
  'Cutlery Organiser': 3500,
};
