export type VastuStep = 'upload' | 'room-tagging' | 'orientation' | 'center' | 'report';

export interface Point {
  x: number;
  y: number;
}

export interface TaggedRoom {
  id: string;
  roomType: string;
  points: Point[]; // Array of corner points forming a polygon
  color: string;
}

export interface VastuState {
  currentStep: VastuStep;
  floorPlanImage: string | null;
  northRotation: number;
  centerPosition: { x: number; y: number };
  taggedRooms: TaggedRoom[];
  analysisComplete: boolean;
  isAIDetecting: boolean;
}

export interface RoomAnalysis {
  roomId: string;
  roomType: string;
  detectedDirection: string;
  idealDirection: string;
  vastuStatus: 'excellent' | 'good' | 'needs-attention' | 'critical';
  vastuScore: number;
  colorElement: string;
  recommendations: string[];
  remedies: string[];
  colorRemedies: string[];
}

export interface VastuReport {
  overallScore: number;
  overallStatus: 'excellent' | 'good' | 'needs-attention' | 'critical';
  roomAnalyses: RoomAnalysis[];
  generalRecommendations: string[];
  colorWheelAdvice: string;
}

export const ROOM_TYPES = [
  'Living Room',
  'Master Bedroom',
  'Bedroom',
  'Kitchen',
  'Bathroom',
  'Toilet',
  'Pooja Room',
  'Dining Room',
  'Balcony',
  'Hall',
  'Entrance',
  'Store Room',
  'Study Room',
  'Guest Room',
];

export const ROOM_COLORS: Record<string, string> = {
  'Living Room': 'rgba(59, 130, 246, 0.4)',
  'Master Bedroom': 'rgba(168, 85, 247, 0.4)',
  'Bedroom': 'rgba(236, 72, 153, 0.4)',
  'Kitchen': 'rgba(249, 115, 22, 0.4)',
  'Bathroom': 'rgba(34, 197, 94, 0.4)',
  'Toilet': 'rgba(20, 184, 166, 0.4)',
  'Pooja Room': 'rgba(234, 179, 8, 0.4)',
  'Dining Room': 'rgba(239, 68, 68, 0.4)',
  'Balcony': 'rgba(14, 165, 233, 0.4)',
  'Hall': 'rgba(99, 102, 241, 0.4)',
  'Entrance': 'rgba(132, 204, 22, 0.4)',
  'Store Room': 'rgba(156, 163, 175, 0.4)',
  'Study Room': 'rgba(251, 146, 60, 0.4)',
  'Guest Room': 'rgba(192, 132, 252, 0.4)',
};

export const ELEMENT_COLORS: Record<string, { primary: string; accent: string; meaning: string }> = {
  'Water': { primary: '#0077BE', accent: '#87CEEB', meaning: 'Prosperity, career growth, and flow of positive energy' },
  'Fire': { primary: '#FF4500', accent: '#FFD700', meaning: 'Passion, recognition, and transformative energy' },
  'Earth': { primary: '#8B4513', accent: '#DEB887', meaning: 'Stability, nourishment, and grounding energy' },
  'Air': { primary: '#87CEEB', accent: '#E0FFFF', meaning: 'Movement, freshness, and mental clarity' },
  'Space': { primary: '#9370DB', accent: '#E6E6FA', meaning: 'Expansion, spiritual growth, and harmony' }
};

export const VASTU_RULES: Record<string, {
  idealDirections: string[];
  element: string;
  colorRecommendations: string[];
  avoidColors: string[];
  remedies: Record<string, string[]>; // Direction-specific remedies
}> = {
  'Living Room': {
    idealDirections: ['North', 'East', 'North-East'],
    element: 'Air',
    colorRecommendations: ['White', 'Cream', 'Light Blue', 'Light Green'],
    avoidColors: ['Red', 'Black', 'Dark Brown'],
    remedies: {
      'North': ['Place heavy furniture in South-West corner', 'Keep North side open and clutter-free', 'Use light curtains on windows'],
      'East': ['Ensure morning sunlight enters the room', 'Place TV or electronics in South-East', 'Keep East wall light colored'],
      'North-East': ['Keep this corner absolutely clean', 'Avoid heavy furniture here', 'Place a Tulsi plant or copper kalash'],
      'South': ['Use green plants to balance fire energy', 'Place pyramids in South zone', 'Add yellow or cream colored decor'],
      'South-West': ['Avoid using as main living area', 'Place heavy items to ground energy', 'Use earthy tones for balance'],
      'West': ['Add metal decor items', 'Use white or silver accents', 'Ensure good artificial lighting'],
      'South-East': ['Keep area well-lit', 'Avoid water elements here', 'Use red or orange accents sparingly'],
      'North-West': ['Keep for guests seating area', 'Use light grey or white tones', 'Avoid storing valuables here']
    }
  },
  'Master Bedroom': {
    idealDirections: ['South-West'],
    element: 'Earth',
    colorRecommendations: ['Light Pink', 'Peach', 'Lavender', 'Cream'],
    avoidColors: ['Red', 'Dark Blue', 'Black'],
    remedies: {
      'South-West': ['Place bed with head towards South', 'Use wooden bed frame', 'Keep heavy almirah in South-West'],
      'North': ['Avoid placing bed here', 'If unavoidable, sleep with head towards South', 'Use heavy curtains on North wall'],
      'North-East': ['Not ideal - use as guest room instead', 'Place Shree Yantra for remediation', 'Keep minimal furniture'],
      'East': ['Sleep with head towards East', 'Good for children or young couples', 'Keep East wall clutter-free'],
      'South': ['Acceptable placement', 'Head towards South while sleeping', 'Use earthy colors'],
      'West': ['Keep bed in South-West corner of room', 'Use metal bed frame for balance', 'Avoid mirrors facing bed'],
      'South-East': ['Not recommended for master bedroom', 'Can cause disputes', 'Place a pair of elephants for harmony'],
      'North-West': ['Suitable for unmarried individuals', 'May cause instability for couples', 'Use grounding elements']
    }
  },
  'Bedroom': {
    idealDirections: ['South', 'South-West', 'West'],
    element: 'Earth',
    colorRecommendations: ['Light Green', 'Light Blue', 'Cream', 'Soft Pink'],
    avoidColors: ['Red', 'Orange', 'Black'],
    remedies: {
      'South': ['Ideal for peaceful sleep', 'Head towards South', 'Use calming artwork'],
      'South-West': ['Best for stability', 'Place heavy furniture here', 'Use earthy decor'],
      'West': ['Good for growing children', 'Metal elements for creativity', 'Avoid too much water imagery'],
      'North': ['Use thick South wall curtains', 'Place Vastu pyramid under mattress', 'Avoid sleeping with head towards North'],
      'North-East': ['Convert to study or meditation space', 'Keep very clean', 'Minimal dark furniture'],
      'East': ['Good for students', 'Head towards East', 'Promote learning with books'],
      'South-East': ['Can cause health issues', 'Place copper wire under bed', 'Use cooling colors'],
      'North-West': ['May cause restlessness', 'Use heavy bedding', 'Place rose quartz for calmness']
    }
  },
  'Kitchen': {
    idealDirections: ['South-East'],
    element: 'Fire',
    colorRecommendations: ['Orange', 'Red', 'Yellow', 'Green'],
    avoidColors: ['Blue', 'Black', 'Grey'],
    remedies: {
      'South-East': ['Cook facing East', 'Place stove in South-East corner', 'Keep fire element strong'],
      'North-West': ['Acceptable alternative', 'Cook facing North', 'Avoid red colors', 'Use white or cream tiles'],
      'North': ['Not ideal - causes financial loss', 'Place red tiles near stove', 'Keep lemon and green chillies at entrance'],
      'North-East': ['Very inauspicious', 'Can cause serious health issues', 'Place rock salt and copper items', 'Consider relocating if possible'],
      'South': ['Acceptable', 'Keep stove away from South wall', 'Use green plants for balance'],
      'South-West': ['Causes health and relationship issues', 'Place copper pyramid', 'Use yellow color scheme'],
      'East': ['Causes digestive issues', 'Face South-East while cooking', 'Place stove in South-East area of kitchen'],
      'West': ['May affect female health', 'Use more orange and red', 'Place Agni pyramid near stove']
    }
  },
  'Bathroom': {
    idealDirections: ['North-West', 'West'],
    element: 'Water',
    colorRecommendations: ['White', 'Light Blue', 'Grey', 'Cream'],
    avoidColors: ['Red', 'Orange', 'Dark colors'],
    remedies: {
      'North-West': ['Ideal placement', 'Keep drains functional', 'Use light colors', 'Ensure good ventilation'],
      'West': ['Good placement', 'Install exhaust fan', 'Keep area dry', 'Use white tiles'],
      'North': ['Avoid if possible', 'Always keep door closed', 'Place rock salt in corners', 'Fix all leaks immediately'],
      'North-East': ['Very inauspicious', 'Place sea salt and camphor', 'Keep sparkling clean', 'Use copper vessel with water'],
      'South': ['Causes health issues', 'Place green plants outside', 'Use heavy exhaust', 'Keep well-lit'],
      'South-West': ['Can cause financial loss', 'Place Vastu pyramid', 'Use yellow accents', 'Keep absolutely dry'],
      'South-East': ['Fire-water conflict', 'Causes disputes', 'Place green items', 'Use copper fixtures'],
      'East': ['Affects health and prosperity', 'Keep door always closed', 'Use green color', 'Place indoor plants']
    }
  },
  'Toilet': {
    idealDirections: ['North-West', 'West'],
    element: 'Water',
    colorRecommendations: ['White', 'Light Blue', 'Grey'],
    avoidColors: ['Red', 'Orange', 'Yellow'],
    remedies: {
      'North-West': ['Best placement', 'Keep lid closed', 'Use exhaust fan', 'Maintain hygiene'],
      'West': ['Good placement', 'Use white color scheme', 'Keep dry and clean', 'Proper drainage essential'],
      'North': ['Place rock salt bowl', 'Always close after use', 'Use heavy door', 'Add indoor plants outside'],
      'North-East': ['Most inauspicious placement', 'Place copper helix', 'Burn camphor daily', 'Keep 24x7 light if possible'],
      'South': ['Not ideal', 'Use green color tiles', 'Ensure no leakage', 'Place Vastu dosh nivaran yantra'],
      'South-West': ['Very problematic', 'Place heavy stone items', 'Use yellow and brown colors', 'Consider structural changes'],
      'South-East': ['Causes accidents and disputes', 'Avoid red completely', 'Use copper elements', 'Place green plants'],
      'East': ['Affects prosperity', 'Keep door heavy and closed', 'Use green and blue colors', 'Install bright light']
    }
  },
  'Pooja Room': {
    idealDirections: ['North-East'],
    element: 'Space',
    colorRecommendations: ['White', 'Light Yellow', 'Cream', 'Light Orange'],
    avoidColors: ['Black', 'Dark Blue', 'Grey'],
    remedies: {
      'North-East': ['Perfect placement', 'Face East while praying', 'Keep idols facing West', 'Light daily diya'],
      'North': ['Good alternative', 'Face East during prayers', 'Place idols at eye level', 'Keep flowers fresh'],
      'East': ['Acceptable', 'Face East or North', 'Keep this zone sacred', 'Avoid storing other items'],
      'West': ['Not ideal', 'Face East while praying', 'Place copper plate under idols', 'Use yellow cloth for altar'],
      'South': ['Inauspicious', 'Relocate if possible', 'If not, face North while praying', 'Place Shree Yantra'],
      'South-West': ['Very inauspicious', 'Immediate relocation advised', 'Place copper sun', 'Use saffron color extensively'],
      'South-East': ['Fire zone conflict', 'Creates obstacles', 'Use white marble for floor', 'Keep diya always lit'],
      'North-West': ['May cause instability in faith', 'Face East strictly', 'Use brass items', 'Keep Ganesha idol at entrance']
    }
  },
  'Dining Room': {
    idealDirections: ['East', 'West'],
    element: 'Fire',
    colorRecommendations: ['Light Green', 'Orange', 'Cream', 'Light Pink'],
    avoidColors: ['Black', 'Grey', 'Blue'],
    remedies: {
      'East': ['Face East while eating', 'Use square table', 'Keep fresh fruits on table', 'Morning sunlight beneficial'],
      'West': ['Face East while eating', 'Use rectangular table', 'Place mirror on East wall', 'Good for family bonding'],
      'North': ['Face East or North', 'Use warm colors', 'Keep salt on table', 'Avoid dark lighting'],
      'North-East': ['Too sacred for eating', 'If used, keep immaculately clean', 'Use minimal furniture', 'Face East strictly'],
      'South': ['Causes digestive issues', 'Use green table mats', 'Place plants in room', 'Avoid hot foods'],
      'South-West': ['May cause obesity', 'Use light furniture', 'Eat facing East', 'Keep room well-lit'],
      'South-East': ['Near kitchen is good', 'Face East', 'Use orange accents', 'Keep clutter-free'],
      'North-West': ['Causes hurried eating', 'Use heavier furniture', 'Face East', 'Avoid eating in rush']
    }
  },
  'Study Room': {
    idealDirections: ['North-East', 'East', 'North'],
    element: 'Air',
    colorRecommendations: ['Light Green', 'White', 'Cream', 'Light Yellow'],
    avoidColors: ['Red', 'Black', 'Dark Brown'],
    remedies: {
      'North-East': ['Best for concentration', 'Face East while studying', 'Keep Saraswati idol', 'Use crystal globe on desk'],
      'East': ['Excellent for students', 'Face East', 'Keep books organized', 'Use white desk lamp'],
      'North': ['Good for creative work', 'Face East or North', 'Place green plants', 'Keep water element on table'],
      'West': ['Acceptable', 'Face East strictly', 'Use more lighting', 'Place awards on South wall'],
      'South': ['Causes lack of focus', 'Face East only', 'Use green extensively', 'Place education tower'],
      'South-West': ['Not suitable for study', 'Convert to storage', 'If used, face East', 'Place heavy books in corners'],
      'South-East': ['Causes aggression', 'Use cooling colors', 'Face East', 'Avoid electronics here'],
      'North-West': ['Causes distraction', 'Use heavy curtains', 'Face North', 'Minimize phone usage here']
    }
  },
  'Store Room': {
    idealDirections: ['South-West', 'South', 'West'],
    element: 'Earth',
    colorRecommendations: ['Yellow', 'Brown', 'Cream'],
    avoidColors: ['Blue', 'Black'],
    remedies: {
      'South-West': ['Best for storage', 'Store heavy items here', 'Keep organized', 'Avoid empty containers'],
      'South': ['Good placement', 'Store grain and provisions', 'Keep clean', 'Avoid junk accumulation'],
      'West': ['Suitable for metal items', 'Store valuables here', 'Keep well-organized', 'Use proper shelving'],
      'North': ['Avoid storing here', 'If used, keep light items', 'Ensure air circulation', 'Avoid dampness'],
      'North-East': ['Never use for storage', 'Keep absolutely empty', 'If items present, relocate', 'Sacred space only'],
      'East': ['Avoid if possible', 'Only for books and papers', 'Keep very organized', 'Allow morning light'],
      'South-East': ['Fire risk zone', 'Avoid flammable items', 'Use fire extinguisher', 'Keep minimal items'],
      'North-West': ['For temporary storage only', 'Clear regularly', 'Avoid sentimental items', 'Keep moving items out']
    }
  },
  'Balcony': {
    idealDirections: ['North', 'East', 'North-East'],
    element: 'Air',
    colorRecommendations: ['White', 'Green', 'Light Blue'],
    avoidColors: ['Black', 'Dark Grey'],
    remedies: {
      'North': ['Keep open and airy', 'Place money plant', 'Use wind chimes', 'Keep clean always'],
      'East': ['Best for morning sun', 'Place Tulsi plant', 'Use green plants', 'Keep clutter-free'],
      'North-East': ['Sacred direction', 'Keep spotlessly clean', 'Place water feature', 'Avoid heavy planters'],
      'South': ['Use shade structures', 'Place fire-resistant plants', 'Avoid sitting long hours', 'Use green shade net'],
      'South-West': ['Keep heavy planters', 'Stone or concrete pots', 'Avoid water accumulation', 'Use earthy colors'],
      'West': ['Use white planters', 'Metal wind chimes', 'Evening sitting area', 'Avoid too much water'],
      'South-East': ['Place fire-safe items only', 'Use terracotta pots', 'Avoid water storage', 'Keep cooking items away'],
      'North-West': ['Good for guests', 'Use white or grey theme', 'Light furniture only', 'Metal decor items']
    }
  },
  'Entrance': {
    idealDirections: ['North', 'East', 'North-East'],
    element: 'Space',
    colorRecommendations: ['White', 'Light Yellow', 'Cream', 'Light Green'],
    avoidColors: ['Black', 'Dark Red', 'Grey'],
    remedies: {
      'North': ['Excellent for prosperity', 'Keep well-lit', 'Place Ganesha idol', 'Use brass nameplate'],
      'East': ['Best direction', 'Welcome morning energy', 'Keep threshold clean', 'Use toran decoration'],
      'North-East': ['Most auspicious', 'Keep absolutely clean', 'Place Om symbol', 'Use copper threshold'],
      'South': ['Place Hanuman image', 'Use heavy wooden door', 'Paint door brown or maroon', 'Keep well-lit always'],
      'South-West': ['Most inauspicious', 'Place lead pyramid below threshold', 'Use heavy door', 'Install bright light'],
      'West': ['Acceptable', 'Use metal door frame', 'Place metal tortoise', 'Keep footwear rack outside'],
      'South-East': ['Causes money outflow', 'Place red mat', 'Use Vastu pyramid', 'Keep bright lighting'],
      'North-West': ['Causes expenses', 'Use heavy door', 'Place grey mat', 'Keep minimal footwear']
    }
  },
  'Hall': {
    idealDirections: ['North', 'East'],
    element: 'Air',
    colorRecommendations: ['White', 'Cream', 'Light Blue'],
    avoidColors: ['Black', 'Dark Red'],
    remedies: {
      'North': ['Keep spacious', 'Use light colors', 'Place water element', 'Avoid heavy furniture'],
      'East': ['Allow natural light', 'Keep clutter-free', 'Use green plants', 'Place family photos'],
      'North-East': ['Keep empty or minimal', 'Use for prayer corner', 'Keep absolutely clean', 'Avoid dark colors'],
      'South': ['Use cooling colors', 'Place indoor plants', 'Avoid too much heat', 'Use proper ventilation'],
      'South-West': ['Heavy furniture here', 'Grounding elements', 'Earthy color scheme', 'Family patriarch seating'],
      'West': ['Metal accents', 'Use white theme', 'Good for evening gathering', 'Place TV here'],
      'South-East': ['Keep well-lit', 'Avoid water features', 'Use electronic items', 'Orange accents acceptable'],
      'North-West': ['Guest area', 'Keep light and airy', 'Avoid personal items', 'Use temporary seating']
    }
  },
  'Guest Room': {
    idealDirections: ['North-West'],
    element: 'Air',
    colorRecommendations: ['Light Blue', 'White', 'Cream'],
    avoidColors: ['Red', 'Black'],
    remedies: {
      'North-West': ['Ideal for guests', 'Use light bedding', 'Keep temporary feel', 'Minimal personal items'],
      'North': ['Good placement', 'Face East while sleeping', 'Use blue accents', 'Keep fresh flowers'],
      'East': ['Suitable', 'Use green theme', 'Morning sun beneficial', 'Keep windows open'],
      'West': ['Acceptable', 'Use metal bed frame', 'White color scheme', 'Good ventilation needed'],
      'South': ['For elderly guests', 'Head towards South', 'Use earthy colors', 'Heavy curtains helpful'],
      'South-West': ['Convert to master bedroom', 'Too stable for temporary use', 'Use for family instead', 'Heavy furniture suitable'],
      'South-East': ['Not ideal', 'Keep minimal stay', 'Use cooling colors', 'Ensure good ventilation'],
      'North-East': ['Too sacred for guests', 'Use for meditation instead', 'Keep clean always', 'Convert to pooja space']
    }
  }
};

export const STEP_INFO = {
  upload: {
    title: 'Upload Floor Plan',
    description: 'Just "Drag and Drop" or upload your floor plan file (JPEG, PNG) to our Vastu report generator.',
  },
  'room-tagging': {
    title: 'Tag Rooms',
    description: 'Click on each corner of a room to map its boundaries. Minimum 3 corners required per room.',
  },
  orientation: {
    title: 'Set Orientation',
    description: 'Align your floor plan\'s direction with the North pointer provided in our tool.',
  },
  center: {
    title: 'Verify Center Point',
    description: 'Verify center point of your building on map (also known as Brahmasthan in Vastu).',
  },
  report: {
    title: 'Get Report',
    description: 'Our advanced system generates your comprehensive Vastu report instantly, revealing energy blockers and optimization opportunities.',
  },
};

/**
 * Calculate room direction accounting for floor plan rotation
 * @param roomPoints - Array of points defining the room polygon
 * @param centerPoint - Center point of the floor plan (Brahmasthan)
 * @param rotation - Rotation angle in degrees (0-360, clockwise from north)
 * @returns Direction string (North, North-East, East, etc.)
 */
export function calculateRoomDirection(roomPoints: Point[], centerPoint: Point, rotation: number = 0): string {
  // Validate inputs
  if (!roomPoints || roomPoints.length === 0) {
    console.error('❌ calculateRoomDirection: No room points provided');
    return 'North'; // Default fallback
  }
  
  if (!centerPoint || typeof centerPoint.x !== 'number' || typeof centerPoint.y !== 'number') {
    console.error('❌ calculateRoomDirection: Invalid center point:', centerPoint);
    return 'North'; // Default fallback
  }

  // Calculate room centroid
  const centroid = roomPoints.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
  centroid.x /= roomPoints.length;
  centroid.y /= roomPoints.length;

  // Calculate vector from center to room centroid
  // In image coordinates: (0,0) is top-left, X increases right, Y increases down
  // For compass: North is up (smaller Y), East is right (larger X), South is down (larger Y), West is left (smaller X)
  const dx = centroid.x - centerPoint.x; // Positive = room is to the right (East), Negative = left (West)
  const dy = centroid.y - centerPoint.y; // Positive = room is below center (South), Negative = above (North)
  
  // Calculate angle in degrees using atan2
  // atan2(dx, -dy) gives angle from North (up) going clockwise:
  // - atan2(0, -positive) = atan2(0, -1) = 180° (South) ✓
  // - atan2(0, -negative) = atan2(0, 1) = 0° (North) ✓
  // - atan2(positive, 0) = 90° (East) ✓
  // - atan2(negative, 0) = -90° = 270° (West) ✓
  let angle = Math.atan2(dx, -dy) * (180 / Math.PI);
  if (angle < 0) angle += 360;

  // Account for floor plan rotation
  // rotation represents how much the floor plan is rotated CLOCKWISE from true north
  // The compass rotates COUNTER-CLOCKWISE (-rotation) to stay aligned
  // So if rotation = 270° (West at top), the image is rotated 270° clockwise
  // A room to the RIGHT in the rotated image is actually to the NORTH in real world
  // Therefore, we ADD the rotation to convert from image-relative to world-relative direction
  const adjustedAngle = (angle + rotation) % 360;

  // Map angle to direction (8 directions, 45 degrees each)
  let direction: string;
  if (adjustedAngle >= 337.5 || adjustedAngle < 22.5) {
    direction = 'North';
  } else if (adjustedAngle >= 22.5 && adjustedAngle < 67.5) {
    direction = 'North-East';
  } else if (adjustedAngle >= 67.5 && adjustedAngle < 112.5) {
    direction = 'East';
  } else if (adjustedAngle >= 112.5 && adjustedAngle < 157.5) {
    direction = 'South-East';
  } else if (adjustedAngle >= 157.5 && adjustedAngle < 202.5) {
    direction = 'South';
  } else if (adjustedAngle >= 202.5 && adjustedAngle < 247.5) {
    direction = 'South-West';
  } else if (adjustedAngle >= 247.5 && adjustedAngle < 292.5) {
    direction = 'West';
  } else {
    direction = 'North-West';
  }

  // Debug logging for direction calculation
  console.log('🧭 Direction calculation:', {
    centroid: { x: Math.round(centroid.x), y: Math.round(centroid.y) },
    centerPoint: { x: Math.round(centerPoint.x), y: Math.round(centerPoint.y) },
    dx: Math.round(dx),
    dy: Math.round(dy),
    rawAngle: Math.round(angle * 10) / 10,
    rotation,
    adjustedAngle: Math.round(adjustedAngle * 10) / 10,
    direction,
    explanation: `Room is ${dx > 0 ? 'right' : 'left'} and ${dy > 0 ? 'below' : 'above'} center. Image rotated ${rotation}° clockwise.`
  });

  return direction;
}

/**
 * Generate Vastu report for tagged rooms
 * @param taggedRooms - Array of tagged rooms
 * @param centerPoint - Center point of the floor plan
 * @param rotation - Rotation angle in degrees (0-360, clockwise from north)
 * @returns Complete Vastu report
 */
export function generateVastuReport(taggedRooms: TaggedRoom[], centerPoint: Point, rotation: number = 0): VastuReport {
  const roomAnalyses: RoomAnalysis[] = taggedRooms.map(room => {
    const detectedDirection = calculateRoomDirection(room.points, centerPoint, rotation);
    const baseRoomType = room.roomType.replace(/\s*\d+$/, ''); // Remove numbering like "Toilet 1" -> "Toilet"
    const rules = VASTU_RULES[baseRoomType] || VASTU_RULES['Living Room'];
    const idealDirections = rules.idealDirections;
    
    let vastuScore = 0;
    let vastuStatus: RoomAnalysis['vastuStatus'] = 'critical';
    
    // Calculate direction score based on Vastu principles (deterministic, not random)
    // Score thresholds: 0-24 Critical, 25-49 Attention, 50-74 Good, 75-100 Excellent
    
    if (idealDirections.includes(detectedDirection)) {
      // Perfect match - ideal direction
      vastuScore = 90; // High score for ideal placement
      vastuStatus = 'excellent';
    } else {
      // Check if direction is adjacent to ideal (e.g., North-East when ideal is North)
      const directionMap: Record<string, string[]> = {
        'North': ['North', 'North-East', 'North-West'],
        'North-East': ['North-East', 'North', 'East'],
        'East': ['East', 'North-East', 'South-East'],
        'South-East': ['South-East', 'East', 'South'],
        'South': ['South', 'South-East', 'South-West'],
        'South-West': ['South-West', 'South', 'West'],
        'West': ['West', 'South-West', 'North-West'],
        'North-West': ['North-West', 'West', 'North']
      };
      
      const isAdjacent = idealDirections.some(ideal => {
        const adjacent = directionMap[ideal] || [ideal];
        return adjacent.includes(detectedDirection);
      });
      
      if (isAdjacent) {
        // Adjacent direction - acceptable but not ideal
        vastuScore = 65; // Good score for adjacent placement
        vastuStatus = 'good';
      } else {
        // Check for opposite direction (most inauspicious)
        const opposites: Record<string, string> = {
          'North': 'South',
          'South': 'North',
          'East': 'West',
          'West': 'East',
          'North-East': 'South-West',
          'South-West': 'North-East',
          'North-West': 'South-East',
          'South-East': 'North-West'
        };
        
        const isOpposite = idealDirections.some(ideal => opposites[ideal] === detectedDirection);
        
        if (isOpposite) {
          // Opposite direction - critical issue
          vastuScore = 15; // Very low score for opposite placement
          vastuStatus = 'critical';
        } else {
          // Other direction - needs attention
          vastuScore = 40; // Moderate score requiring attention
          vastuStatus = 'needs-attention';
        }
      }
    }

    // Get direction-specific remedies
    const directionRemedies = rules.remedies[detectedDirection] || rules.remedies[idealDirections[0]] || [];

    return {
      roomId: room.id,
      roomType: room.roomType,
      detectedDirection,
      idealDirection: idealDirections.join(', '),
      vastuStatus,
      vastuScore: Math.round(vastuScore),
      colorElement: rules.element,
      recommendations: vastuStatus === 'critical' || vastuStatus === 'needs-attention' 
        ? [`Reposition ${room.roomType.toLowerCase()} activities towards ${idealDirections.join(' or ')}`, `Use ${rules.colorRecommendations.slice(0, 2).join(' and ')} colors`]
        : [`Excellent placement! Enhance with ${rules.colorRecommendations[0]} accents`, 'Maintain cleanliness for optimal energy'],
      remedies: directionRemedies.slice(0, 4),
      colorRemedies: [`Primary: ${rules.colorRecommendations.join(', ')}`, `Avoid: ${rules.avoidColors.join(', ')}`, `Element: ${rules.element} - ${ELEMENT_COLORS[rules.element]?.meaning || 'Balance and harmony'}`]
    };
  });

  const overallScore = Math.round(roomAnalyses.reduce((sum, r) => sum + r.vastuScore, 0) / roomAnalyses.length);
  const overallStatus: VastuReport['overallStatus'] = overallScore >= 75 ? 'excellent' : overallScore >= 50 ? 'good' : overallScore >= 25 ? 'needs-attention' : 'critical';

  return {
    overallScore,
    overallStatus,
    roomAnalyses,
    generalRecommendations: [
      'Keep Brahmasthan (center) open and clutter-free for positive energy flow',
      'Place Tulsi plant in North-East for health and prosperity',
      'Use camphor and dhoop for regular space cleansing',
      'Ensure main door opens clockwise and is well-lit',
      'Remove broken items and clutter from home immediately',
      'Place salt water bowls in corners to absorb negative energy'
    ],
    colorWheelAdvice: `Apply Panch Tatva colors: Yellow/Orange in South-East (Agni), Blue/Black in North (Jal), Green in East (Vayu), Brown/Beige in South-West (Prithvi), and White/Light shades in center (Akash) for elemental balance.`
  };
}
