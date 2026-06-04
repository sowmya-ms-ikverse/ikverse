import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ZoomIn, Check, X, AlertTriangle, Star, ArrowLeft, Download, Sparkles, Home, FileText, Clock, Target, Lightbulb, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { RoomAnalysis, TaggedRoom, generateVastuReport, VastuReport, ELEMENT_COLORS } from '@/types/vastu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import jsPDF from 'jspdf';

interface ReportStepProps {
  floorPlanImage: string;
  rotation: number;
  taggedRooms: TaggedRoom[];
  centerPosition: { x: number; y: number };
  onBack: () => void;
}

function StatusLabel({ status }: { status: RoomAnalysis['vastuStatus'] }) {
  const config = {
    excellent: { label: 'Highly Auspicious', bg: 'bg-green-500/15', text: 'text-green-600', border: 'border-green-500/30' },
    good: { label: 'Auspicious', bg: 'bg-blue-500/15', text: 'text-blue-600', border: 'border-blue-500/30' },
    'needs-attention': { label: 'Unfavourable', bg: 'bg-amber-500/15', text: 'text-amber-600', border: 'border-amber-500/30' },
    critical: { label: 'Highly Unfavourable', bg: 'bg-red-500/15', text: 'text-red-600', border: 'border-red-500/30' }
  };
  
  const { label, bg, text, border } = config[status];
  
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap", bg, text, border)}>
      {label}
    </span>
  );
}

function StatusIcon({ status }: { status: RoomAnalysis['vastuStatus'] }) {
  switch (status) {
    case 'excellent':
      return <Check className="w-4 h-4 text-green-500" />;
    case 'good':
      return <Check className="w-4 h-4 text-blue-500" />;
    case 'needs-attention':
      return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    case 'critical':
      return <X className="w-4 h-4 text-red-500" />;
  }
}

function getStatusColor(status: RoomAnalysis['vastuStatus']) {
  switch (status) {
    case 'excellent': return 'text-green-500';
    case 'good': return 'text-blue-500';
    case 'needs-attention': return 'text-amber-500';
    case 'critical': return 'text-red-500';
  }
}

function getStatusBorderColor(status: RoomAnalysis['vastuStatus']) {
  switch (status) {
    case 'excellent': return 'border-l-green-500';
    case 'good': return 'border-l-blue-500';
    case 'needs-attention': return 'border-l-amber-500';
    case 'critical': return 'border-l-red-500';
  }
}

function getScoreColor(score: number) {
  if (score >= 75) return '#16a34a'; // green (highly auspicious)
  if (score >= 50) return '#3b82f6'; // blue (auspicious)
  if (score >= 25) return '#f97316'; // orange (unfavourable)
  return '#ef4444'; // red (highly unfavourable)
}

function getScoreColorClass(score: number) {
  if (score >= 75) return 'bg-green-600'; // green
  if (score >= 50) return 'bg-blue-500'; // blue
  if (score >= 25) return 'bg-orange-500'; // orange
  return 'bg-red-500'; // red
}

function getStatusFromScore(score: number): RoomAnalysis['vastuStatus'] {
  if (score >= 75) return 'excellent';
  if (score >= 50) return 'good';
  if (score >= 25) return 'needs-attention';
  return 'critical';
}

function ScoreBar({ score }: { score: number }) {
  return (
    <div className="h-2 w-12 bg-muted rounded-full overflow-hidden">
      <div 
        className={cn("h-full rounded-full transition-all", getScoreColorClass(score))}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}

function ScoreRing({ score, status }: { score: number; status: VastuReport['overallStatus'] }) {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;
  
  const colors = {
    excellent: '#22c55e', // green
    good: '#3b82f6', // blue
    'needs-attention': '#f97316', // orange
    critical: '#ef4444' // red
  };

  return (
    <div className="relative w-28 h-28">
      <svg className="w-full h-full transform -rotate-90">
        <circle
          cx="56"
          cy="56"
          r="45"
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth="8"
        />
        <circle
          cx="56"
          cy="56"
          r="45"
          fill="none"
          stroke={colors[status]}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold">{score}%</span>
        <span className="text-xs text-muted-foreground">Compliant</span>
      </div>
    </div>
  );
}

// Generate room introduction based on room type and direction
function generateRoomIntroduction(roomType: string, direction: string, score: number): string {
  const baseRoomType = roomType.replace(/\s*\d+$/, '');
  
  const introductions: Record<string, Record<string, string>> = {
    'Master Bedroom': {
      'South-West': 'The Master Bedroom is perfectly located in the Southwest direction. This is the ideal placement as per Vaastu Shastra, as the Southwest is governed by the Earth element, which imparts stability, strength, and dominance. This position empowers the head of the family, ensuring their good health, decisive leadership, and control over household affairs. It promotes a strong marital bond, restful sleep, and overall prosperity.',
      'North-East': 'Placing a bedroom in the Northeast (Ishaan Kona) is a serious Vastu flaw. This direction is considered the most sacred, representing the spiritual center of the home. Using this space for sleeping, especially by the head of the family, can lead to severe health problems and instability in life.',
      'default': `The Master Bedroom in the ${direction} direction requires careful Vastu alignment. The ideal placement for master bedrooms is the Southwest, which provides stability and grounding energy for the household head.`
    },
    'Bedroom': {
      'North-West': 'The placement of a bedroom in the Northwest direction, governed by Vayu (the Air element), is generally favorable. This location is particularly suitable for daughters of marriageable age or for guests, as the energies of this zone promote movement and change. It can enhance social connections and is conducive to creative pursuits.',
      'South-West': 'A bedroom in the Southwest is an excellent placement, providing stability and grounding energy. This direction is governed by the Earth element and is ideal for rest and rejuvenation.',
      'default': `The Bedroom placement in the ${direction} direction needs to be evaluated carefully. The ideal directions for bedrooms are South, Southwest, or West for optimal rest and stability.`
    },
    'Kitchen': {
      'South-East': 'The kitchen\'s location in the Southeast, the \'Agni Kona\' or corner of Fire, is the most auspicious and highly recommended placement in Vaastu. This perfect alignment of the fire element (cooking) with the fire direction ensures the well-being, health, and prosperity of the residents. It promotes proper digestion and metabolism.',
      'North-East': 'A kitchen in the Northeast is very inauspicious according to Vastu. This sacred direction should never house cooking activities as it creates severe elemental conflicts that can cause health issues and obstacles in life.',
      'default': `The Kitchen in the ${direction} direction requires remedial measures. The ideal placement is Southeast (Agni Kona) for alignment with the fire element.`
    },
    'Living Room': {
      'East': 'Having a living room in the East is an excellent and highly beneficial Vastu placement. The East, as the direction of the rising sun and ruled by Lord Indra, floods the space with positive, life-giving solar energy (Prana). This energizes the entire home, promoting health, vitality, creativity, and intellectual growth.',
      'North': 'A living room in the North direction is highly auspicious. This zone is governed by Lord Kuber, the lord of wealth, and promotes prosperity and opportunities. The magnetic energies of this direction support financial growth and social connections.',
      'West': 'A living room in the West direction is a good placement. This direction is ruled by Varuna, the god of rain and oceans, and is associated with gains and fulfillment. The energy of the West is powerful in the evening, making it suitable for relaxation and socializing after a day\'s work.',
      'default': `The Living Room in the ${direction} direction has mixed Vastu implications. Ideal placements are North, East, or Northeast for optimal energy flow.`
    },
    'Toilet': {
      'North-West': 'A toilet in the Northwest direction is an excellent placement according to Vaastu Shastra. This zone, associated with the Air element (Vayu), governs movement and removal. Locating a toilet here effectively facilitates the elimination of waste and negative energies from the home.',
      'North': 'The presence of a toilet in the North direction constitutes a significant Vastu dosha (defect). The North is governed by Kuber, the lord of wealth. Placing a toilet here symbolizes flushing away wealth, career opportunities, and financial stability.',
      'North-East': 'A toilet in the Northeast is the most inauspicious placement. This sacred direction (Ishaan Kona) should be kept pure and light. A toilet here severely contaminates the spiritual energies and can cause major life obstacles.',
      'default': `The Toilet in the ${direction} direction requires attention. The ideal placements are Northwest or West to ensure proper elimination of waste energies.`
    },
    'Bathroom': {
      'North-West': 'A bathroom in the Northwest is an ideal placement. This direction supports the water element while ensuring proper drainage of negative energies. It promotes cleanliness and hygiene without affecting the home\'s prosperity zones.',
      'default': `The Bathroom in the ${direction} direction needs Vastu remedies. Northwest and West are the preferred locations for bathrooms.`
    },
    'Pooja Room': {
      'North-East': 'The Pooja Room is perfectly located in the Northeast, the most auspicious direction. This \'Ishaan Kona\' is considered the abode of the divine and allows the free flow of positive cosmic energies during prayers and meditation.',
      'South': 'The location of the Pooja Room in the South direction is a critical and severe Vastu defect. The South is the direction of Yama, the lord of death, and is associated with heavy, draining energies. This placement requires immediate remediation.',
      'default': `The Pooja Room in the ${direction} direction is not ideal. The sacred space should ideally be in the Northeast, East, or North for proper spiritual connection.`
    },
    'Dining Room': {
      'East': 'A dining room in the East is excellent, allowing the nourishing morning sun energy to enhance meals. The family absorbs positive pranic energy while eating, promoting health and digestion.',
      'West': 'A dining room in the West is a good placement, supporting family bonding during evening meals. This direction promotes gains and fulfillment.',
      'South': 'The dining room\'s placement in the South is considered favorable. The South direction carries the fire element\'s energy, which aids in proper digestion and assimilation of food.',
      'default': `The Dining Room in the ${direction} direction has specific Vastu implications. East and West are ideal for dining areas.`
    },
    'Balcony': {
      'North-East': 'A balcony in the Northeast is the most auspicious placement possible. The Northeast (Ishaan Kona) is the spiritual quadrant, and keeping it open allows the free inflow of divine cosmic energies, particularly from the morning sun.',
      'North-West': 'A balcony in the Northwest is a good feature. This position aligns with the Air element (Vayu), ensuring excellent cross-ventilation and a constant flow of fresh energy into the home.',
      'default': `The Balcony in the ${direction} direction should be kept clean and clutter-free. North, East, and Northeast are ideal for open spaces.`
    }
  };

  const roomIntros = introductions[baseRoomType] || introductions['Living Room'];
  return roomIntros[direction] || roomIntros['default'];
}

// Generate considerations based on room type and score
function generateConsiderations(roomType: string, direction: string, score: number): string[] {
  const baseRoomType = roomType.replace(/\s*\d+$/, '');
  
  if (score >= 75) {
    return [
      'Ensure the space remains clean and clutter-free at all times.',
      'Placement of furniture should follow directional guidelines.',
      'Color schemes should complement the governing element of this zone.',
      'Regular maintenance ensures continued positive energy flow.',
      'Avoid introducing conflicting elements that may disturb the harmony.'
    ];
  } else if (score >= 50) {
    return [
      'Some adjustments needed to optimize energy flow.',
      'Furniture placement may require repositioning for better alignment.',
      'Color therapy can help balance any elemental conflicts.',
      'Regular cleansing with salt and camphor recommended.',
      'Consider adding remedial elements like plants or yantras.'
    ];
  } else if (score >= 25) {
    return [
      'Significant energy imbalance detected in this zone.',
      'Current placement creates obstacles and challenges.',
      'May affect health, relationships, or financial stability.',
      'Immediate remedial measures are strongly recommended.',
      'Consider consulting a Vastu expert for structural solutions.'
    ];
  } else {
    return [
      'Critical Vastu defect that requires immediate attention.',
      'This placement can cause serious health and financial issues.',
      'Creates major obstacles in career and personal growth.',
      'Blocks the flow of positive cosmic energy.',
      'Structural relocation should be considered if possible.'
    ];
  }
}

// Generate phased remedial plan
function generateRemedialPlan(roomAnalyses: RoomAnalysis[]): {
  immediate: string[];
  shortTerm: string[];
  mediumTerm: string[];
  longTerm: string[];
} {
  const critical = roomAnalyses.filter(r => r.vastuStatus === 'critical');
  const attention = roomAnalyses.filter(r => r.vastuStatus === 'needs-attention');
  const good = roomAnalyses.filter(r => r.vastuStatus === 'good');
  const excellent = roomAnalyses.filter(r => r.vastuStatus === 'excellent');

  const immediate: string[] = [];
  const shortTerm: string[] = [];
  const mediumTerm: string[] = [];
  const longTerm: string[] = [];

  // Critical issues - Immediate action
  critical.forEach(room => {
    room.remedies.slice(0, 2).forEach(remedy => {
      immediate.push(`${room.roomType}: ${remedy}`);
    });
  });
  if (immediate.length === 0) {
    immediate.push('No critical issues requiring immediate action. Continue with regular Vastu maintenance.');
  }

  // Attention issues - Short term
  attention.forEach(room => {
    room.remedies.slice(0, 2).forEach(remedy => {
      shortTerm.push(`${room.roomType}: ${remedy}`);
    });
  });
  if (shortTerm.length === 0) {
    shortTerm.push('Apply color therapy across rooms to enhance elemental energies.');
    shortTerm.push('Review and optimize furniture placement in all zones.');
  }

  // Good placements - Medium term enhancements
  good.forEach(room => {
    mediumTerm.push(`${room.roomType}: Enhance positive energy with ${room.colorElement} element decor.`);
  });
  if (mediumTerm.length === 0) {
    mediumTerm.push('Introduce Vastu yantras in appropriate zones for enhanced protection.');
    mediumTerm.push('Install proper lighting in all corners, especially during evening hours.');
  }

  // Long term - Structural and maintenance
  longTerm.push('Conduct annual Vastu review to ensure remedies remain effective.');
  longTerm.push('Consider structural changes during renovations for non-ideal placements.');
  longTerm.push('Perform regular energy clearing with salt, camphor, and dhoop.');
  if (excellent.length > 0) {
    longTerm.push(`Preserve and protect excellent zones: ${excellent.map(r => r.roomType).join(', ')}.`);
  }

  return { immediate, shortTerm, mediumTerm, longTerm };
}

// Generate property overview
function generatePropertyOverview(report: VastuReport): string {
  const excellent = report.roomAnalyses.filter(r => r.vastuStatus === 'excellent');
  const critical = report.roomAnalyses.filter(r => r.vastuStatus === 'critical');
  
  let overview = `This comprehensive Vaastu Shastra evaluation reveals a property with `;
  
  if (report.overallScore >= 75) {
    overview += `a strong positive energetic profile, achieving an overall compliance score of ${report.overallScore}%. `;
    overview += `The home possesses exceptionally positive placements that form a robust foundation for stability, health, and prosperity. `;
  } else if (report.overallScore >= 50) {
    overview += `a mixed energetic profile, achieving an overall compliance score of ${report.overallScore}%. `;
    overview += `While there are positive aspects to build upon, certain areas require attention for optimal energy flow. `;
  } else if (report.overallScore >= 25) {
    overview += `several areas requiring attention, with an overall compliance score of ${report.overallScore}%. `;
    overview += `The remedial measures outlined in this report are designed to neutralize negative influences and enhance positive aspects. `;
  } else {
    overview += `critical issues that need immediate attention, with an overall compliance score of ${report.overallScore}%. `;
    overview += `Urgent remedial action is recommended to restore energetic balance and prevent further negative impacts. `;
  }

  if (excellent.length > 0) {
    overview += `Positive placements include ${excellent.map(r => r.roomType).slice(0, 3).join(', ')}. `;
  }

  if (critical.length > 0) {
    overview += `Critical areas requiring attention: ${critical.map(r => r.roomType).join(', ')}.`;
  }

  return overview;
}

// Generate expected benefits
function generateExpectedBenefits(report: VastuReport): string {
  const criticalCount = report.roomAnalyses.filter(r => r.vastuStatus === 'critical').length;
  
  let benefits = 'Upon successful implementation of the recommended remedies, a significant positive transformation in the home\'s environment can be expected. ';
  
  if (criticalCount > 0) {
    benefits += 'Correcting the critical defects will directly address issues of instability and obstacles, paving the way for increased prosperity and new opportunities. ';
  }
  
  benefits += 'Strengthening the positive zones will amplify relationship harmony, leadership qualities, and physical vitality. ';
  benefits += 'Overall, the residents can anticipate a marked reduction in stress, fewer health concerns, improved financial inflow, and a greater sense of harmony, happiness, and success in their personal and professional lives.';
  
  return benefits;
}

export function ReportStep({ floorPlanImage, rotation, taggedRooms, centerPosition, onBack }: ReportStepProps) {
  const [showFullReport, setShowFullReport] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<RoomAnalysis | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);

  // Load image to get original dimensions for coordinate conversion
  useEffect(() => {
    if (!floorPlanImage || imageDimensions) return;
    
    const img = new Image();
    img.onload = () => {
      setImageDimensions({ width: img.width, height: img.height });
      console.log('📐 Image dimensions loaded:', { width: img.width, height: img.height });
    };
    img.onerror = () => {
      console.error('⚠️ Failed to load image for dimension detection');
      // Fallback: try to estimate from room points if available
      if (taggedRooms.length > 0) {
        const allX = taggedRooms.flatMap(r => r.points.map(p => p.x));
        const allY = taggedRooms.flatMap(r => r.points.map(p => p.y));
        const estimatedWidth = Math.max(...allX) * 1.1; // Add 10% margin
        const estimatedHeight = Math.max(...allY) * 1.1;
        setImageDimensions({ width: estimatedWidth, height: estimatedHeight });
        console.warn('⚠️ Using estimated dimensions from room points:', { width: estimatedWidth, height: estimatedHeight });
      }
    };
    img.src = floorPlanImage;
  }, [floorPlanImage, imageDimensions, taggedRooms]);

  // Generate report based on tagged rooms (accounting for rotation)
  const report = useMemo(() => {
    if (taggedRooms.length === 0) {
      return {
        overallScore: 0,
        overallStatus: 'critical' as const,
        roomAnalyses: [],
        generalRecommendations: [],
        colorWheelAdvice: ''
      };
    }

    // CRITICAL: Convert centerPosition from percentage (0-100) to original image pixel coordinates
    // Room points are in original image pixel coordinates, so center must match
    let centerPointInPixels = centerPosition;
    
    if (imageDimensions) {
      // Convert percentage to pixels
      centerPointInPixels = {
        x: (centerPosition.x / 100) * imageDimensions.width,
        y: (centerPosition.y / 100) * imageDimensions.height
      };
      
      console.log('🔄 Center point conversion:', {
        percentage: centerPosition,
        pixels: centerPointInPixels,
        imageDimensions
      });
    } else {
      // If image dimensions not loaded yet, try to estimate from room points
      if (taggedRooms.length > 0) {
        const allX = taggedRooms.flatMap(r => r.points.map(p => p.x));
        const allY = taggedRooms.flatMap(r => r.points.map(p => p.y));
        const estimatedWidth = Math.max(...allX) * 1.1;
        const estimatedHeight = Math.max(...allY) * 1.1;
        
        centerPointInPixels = {
          x: (centerPosition.x / 100) * estimatedWidth,
          y: (centerPosition.y / 100) * estimatedHeight
        };
        
        console.warn('⚠️ Using estimated dimensions for center point conversion:', {
          estimatedDimensions: { width: estimatedWidth, height: estimatedHeight },
          centerPointInPixels
        });
      } else {
        console.error('❌ Cannot convert center point: image dimensions unknown and no rooms available');
        // Fallback: assume center point is already in pixels (incorrect but better than crash)
        centerPointInPixels = centerPosition;
      }
    }

    return generateVastuReport(taggedRooms, centerPointInPixels, rotation);
  }, [taggedRooms, centerPosition, rotation, imageDimensions]);

  const remedialPlan = useMemo(() => generateRemedialPlan(report.roomAnalyses), [report.roomAnalyses]);

  // PDF Download function
  const handleDownloadPDF = () => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 20;
    let yPos = margin;

    const addNewPageIfNeeded = (requiredSpace: number) => {
      if (yPos + requiredSpace > pageHeight - margin) {
        pdf.addPage();
        yPos = margin;
        return true;
      }
      return false;
    };

    // Header
    pdf.setFillColor(255, 140, 0);
    pdf.rect(0, 0, pageWidth, 40, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Comprehensive Vaastu Shastra Evaluation Report', pageWidth / 2, 25, { align: 'center' });
    yPos = 55;

    // Executive Summary
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Executive Summary', margin, yPos);
    yPos += 12;

    // Score box - Green (75+), Blue (50-74), Orange (25-49), Red (1-24)
    const scoreColor = report.overallScore >= 75 ? [22, 163, 74] : report.overallScore >= 50 ? [59, 130, 246] : report.overallScore >= 25 ? [249, 115, 22] : [239, 68, 68];
    pdf.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
    pdf.roundedRect(margin, yPos, 50, 25, 3, 3, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(18);
    pdf.text(`${report.overallScore}%`, margin + 25, yPos + 16, { align: 'center' });

    const statusText = report.overallStatus === 'excellent' ? 'Highly Auspicious' : report.overallStatus === 'good' ? 'Auspicious' : report.overallStatus === 'needs-attention' ? 'Unfavourable' : 'Highly Unfavourable';
    pdf.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
    pdf.setFontSize(12);
    pdf.text(`Overall Compliance: ${statusText}`, margin + 60, yPos + 12);
    pdf.setTextColor(100, 100, 100);
    pdf.setFontSize(10);
    pdf.text(`Assessment Date: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, margin + 60, yPos + 20);
    yPos += 40;

    // Property Overview
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Property Overview', margin, yPos);
    yPos += 8;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    const overview = generatePropertyOverview(report);
    const overviewLines = pdf.splitTextToSize(overview, pageWidth - 2 * margin);
    pdf.text(overviewLines, margin, yPos);
    yPos += overviewLines.length * 5 + 10;

    // Room-wise Compliance Table
    addNewPageIfNeeded(60);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Room-wise Vaastu Compliance Overview', margin, yPos);
    yPos += 10;

    // Table header
    pdf.setFillColor(240, 240, 240);
    pdf.rect(margin, yPos, pageWidth - 2 * margin, 8, 'F');
    pdf.setFontSize(9);
    pdf.setTextColor(0, 0, 0);
    pdf.text('No.', margin + 3, yPos + 5);
    pdf.text('Room Type', margin + 15, yPos + 5);
    pdf.text('Direction', margin + 55, yPos + 5);
    pdf.text('Analysis', margin + 85, yPos + 5);
    pdf.text('Score', margin + 130, yPos + 5);
    yPos += 10;

    report.roomAnalyses.forEach((room, index) => {
      addNewPageIfNeeded(10);
      const rowColor = index % 2 === 0 ? [255, 255, 255] : [248, 248, 248];
      pdf.setFillColor(rowColor[0], rowColor[1], rowColor[2]);
      pdf.rect(margin, yPos - 2, pageWidth - 2 * margin, 7, 'F');
      
      pdf.setFontSize(9);
      pdf.setTextColor(0, 0, 0);
      pdf.text(String(index + 1), margin + 3, yPos + 3);
      pdf.text(room.roomType.substring(0, 20), margin + 15, yPos + 3);
      pdf.text(room.detectedDirection, margin + 55, yPos + 3);
      
      const analysisLabel = room.vastuStatus === 'excellent' ? 'Highly Auspicious' : room.vastuStatus === 'good' ? 'Auspicious' : room.vastuStatus === 'needs-attention' ? 'Unfavourable' : 'Highly Unfavourable';
      const analysisColor = room.vastuStatus === 'excellent' ? [22, 163, 74] : room.vastuStatus === 'good' ? [59, 130, 246] : room.vastuStatus === 'needs-attention' ? [249, 115, 22] : [239, 68, 68];
      pdf.setTextColor(analysisColor[0], analysisColor[1], analysisColor[2]);
      pdf.text(analysisLabel, margin + 85, yPos + 3);
      
      pdf.setTextColor(0, 0, 0);
      pdf.text(`${room.vastuScore}%`, margin + 130, yPos + 3);
      yPos += 8;
    });
    yPos += 10;

    // Room-by-Room Detailed Analysis
    report.roomAnalyses.forEach((room, index) => {
      addNewPageIfNeeded(80);
      
      // Room header
      pdf.setFontSize(13);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0, 0, 0);
      pdf.text(`Room ${index + 1}: ${room.roomType} Assessment (Score: ${room.vastuScore}/100)`, margin, yPos);
      yPos += 10;

      // Room Introduction
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Room Introduction', margin, yPos);
      yPos += 6;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      const intro = generateRoomIntroduction(room.roomType, room.detectedDirection, room.vastuScore);
      const introLines = pdf.splitTextToSize(intro, pageWidth - 2 * margin);
      pdf.text(introLines, margin, yPos);
      yPos += introLines.length * 4 + 8;

      // Considerations
      addNewPageIfNeeded(40);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Considerations', margin, yPos);
      yPos += 6;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      const considerations = generateConsiderations(room.roomType, room.detectedDirection, room.vastuScore);
      considerations.slice(0, 4).forEach(consideration => {
        pdf.text(`• ${consideration}`, margin, yPos);
        yPos += 5;
      });
      yPos += 4;

      // Recommendations
      addNewPageIfNeeded(40);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Recommendations', margin, yPos);
      yPos += 6;
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      room.remedies.slice(0, 5).forEach(remedy => {
        const remedyLines = pdf.splitTextToSize(`• ${remedy}`, pageWidth - 2 * margin);
        pdf.text(remedyLines, margin, yPos);
        yPos += remedyLines.length * 4 + 2;
      });
      yPos += 10;
    });

    // Expected Benefits
    addNewPageIfNeeded(50);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Expected Benefits & Practical Applications', margin, yPos);
    yPos += 10;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    const benefits = generateExpectedBenefits(report);
    const benefitLines = pdf.splitTextToSize(benefits, pageWidth - 2 * margin);
    pdf.text(benefitLines, margin, yPos);
    yPos += benefitLines.length * 5 + 10;

    // Footer on last page
    pdf.setFontSize(8);
    pdf.setTextColor(150, 150, 150);
    pdf.text('Generated by Vastu Analyser | For personal use only', pageWidth / 2, pageHeight - 10, { align: 'center' });

    // Save
    pdf.save('vastu-analysis-report.pdf');
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Header with overall score */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-primary/5 to-primary/10">
        <div className="flex items-center gap-4">
          <ScoreRing score={report.overallScore} status={report.overallStatus} />
          <div>
            <h3 className="text-lg font-semibold">Overall Vaastu Compliance</h3>
            <p className={cn("text-sm font-medium capitalize", getStatusColor(report.overallStatus))}>
              {report.overallStatus === 'excellent' ? 'Highly Auspicious' : report.overallStatus === 'good' ? 'Auspicious' : report.overallStatus === 'needs-attention' ? 'Unfavourable' : 'Highly Unfavourable'}
            </p>
          </div>
        </div>
        {/* <Button variant="outline" size="sm" className="gap-2">
          <ZoomIn className="w-4 h-4" />
          Zoom
        </Button> */}
      </div>

      <div className="flex-1 flex gap-6 p-6 overflow-hidden">
        {/* Floor plan with compass */}
        <div className="flex-1 flex items-center justify-center">
          <div className="relative w-full max-w-md aspect-square flex items-center justify-center">
            {/* Modern Compass Ring */}
            <motion.div 
              className="absolute w-full h-full"
              animate={{ rotate: -rotation }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
            >
              <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-lg">
                <defs>
                  <linearGradient id="reportOuterRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.1" />
                    <stop offset="50%" stopColor="hsl(var(--primary))" stopOpacity="0.05" />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.1" />
                  </linearGradient>
                  <linearGradient id="reportNorthPointerGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="hsl(var(--destructive))" />
                    <stop offset="100%" stopColor="hsl(var(--destructive))" stopOpacity="0.7" />
                  </linearGradient>
                  <linearGradient id="reportSouthPointerGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="hsl(var(--muted-foreground))" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="hsl(var(--muted-foreground))" stopOpacity="0.3" />
                  </linearGradient>
                  <filter id="reportGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                
                <circle cx="200" cy="200" r="195" fill="none" stroke="hsl(var(--border))" strokeWidth="1" opacity="0.5" />
                <circle cx="200" cy="200" r="180" fill="url(#reportOuterRingGradient)" stroke="hsl(var(--primary))" strokeWidth="2" opacity="0.8" />
                <circle cx="200" cy="200" r="160" fill="none" stroke="hsl(var(--border))" strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />

                {Array.from({ length: 72 }, (_, i) => i * 5).filter(d => ![0, 45, 90, 135, 180, 225, 270, 315].includes(d)).map((degree) => (
                  <line
                    key={`report-minor-${degree}`}
                    x1="200" y1="25" x2="200" y2="32"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth="1" opacity="0.3"
                    transform={`rotate(${degree} 200 200)`}
                  />
                ))}

                {[0, 45, 90, 135, 180, 225, 270, 315].map((degree) => (
                  <g key={`report-major-${degree}`} transform={`rotate(${degree} 200 200)`}>
                    <line
                      x1="200" y1="22" x2="200" y2="38"
                      stroke={degree === 0 ? "hsl(var(--destructive))" : "hsl(var(--primary))"}
                      strokeWidth={degree % 90 === 0 ? "2.5" : "1.5"}
                      strokeLinecap="round"
                    />
                  </g>
                ))}

                {[0, 45, 90, 135, 180, 225, 270, 315].map((degree) => {
                  const labels: Record<number, string> = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
                  const label = labels[degree] || '';
                  const isCardinal = degree % 90 === 0;
                  const radius = 155;
                  const angle = (degree - 90) * (Math.PI / 180);
                  const x = 200 + radius * Math.cos(angle);
                  const y = 200 + radius * Math.sin(angle);
                  
                  return (
                    <text
                      key={`report-label-${degree}`}
                      x={x} y={y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={`font-bold ${degree === 0 ? 'fill-destructive text-base' : isCardinal ? 'fill-primary text-sm' : 'fill-muted-foreground text-xs'}`}
                    >
                      {label}
                    </text>
                  );
                })}

                {[0, 90, 180, 270].map((degree) => {
                  const radius = 138;
                  const angle = (degree - 90) * (Math.PI / 180);
                  const x = 200 + radius * Math.cos(angle);
                  const y = 200 + radius * Math.sin(angle);
                  
                  return (
                    <text
                      key={`report-degree-${degree}`}
                      x={x}
                      y={y + (degree === 0 ? 12 : degree === 180 ? -12 : 0)}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="fill-muted-foreground text-[10px]"
                    >
                      {degree}°
                    </text>
                  );
                })}

                <g filter="url(#reportGlow)">
                  <polygon points="200,60 193,200 200,190 207,200" fill="url(#reportNorthPointerGradient)" stroke="hsl(var(--destructive))" strokeWidth="1" />
                  <polygon points="200,340 207,200 200,210 193,200" fill="url(#reportSouthPointerGradient)" stroke="hsl(var(--muted-foreground))" strokeWidth="0.5" opacity="0.6" />
                  <circle cx="200" cy="200" r="12" fill="hsl(var(--background))" stroke="hsl(var(--primary))" strokeWidth="2" />
                  <circle cx="200" cy="200" r="4" fill="hsl(var(--primary))" />
                </g>
              </svg>
            </motion.div>

            {/* Floor plan in center */}
            <div className="relative z-10 w-[40%] aspect-square bg-card rounded-xl shadow-xl overflow-hidden border-2 border-primary/20">
              <img src={floorPlanImage} alt="Floor plan" className="w-full h-full object-contain p-2" />
            </div>
          </div>
        </div>

        {/* Analysis panel */}
        <div className="w-96 flex flex-col bg-card rounded-2xl border border-border overflow-hidden flex-shrink-0">
          {/* Home Vastu Average Score */}
          <div className="p-3 bg-gradient-to-r from-primary/10 to-primary/5 border-b border-border flex-shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <Home className="w-4 h-4 text-primary flex-shrink-0" />
              <span className="font-semibold text-sm whitespace-nowrap">Home Vastu Average Score</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold flex-shrink-0" style={{ color: getScoreColor(report.overallScore) }}>
                {report.overallScore}%
              </div>
              <div className="flex-1 min-w-0">
                <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${report.overallScore}%`,
                      backgroundColor: getScoreColor(report.overallScore)
                    }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                  {report.overallStatus === 'excellent' ? 'Highly Auspicious' : report.overallStatus === 'good' ? 'Auspicious' : report.overallStatus === 'needs-attention' ? 'Unfavourable' : 'Highly Unfavourable'} • {report.roomAnalyses.length} rooms
                </p>
              </div>
            </div>
          </div>

          {/* Room analysis header */}
          <div className="grid grid-cols-4 gap-1 px-2 py-1.5 bg-muted/50 border-b border-border text-[10px] font-semibold text-muted-foreground flex-shrink-0">
            <span>Room</span>
            <span>Direction</span>
            <span>Score</span>
            <span>Analysis</span>
          </div>

          {/* Room rows - compact for no scroll */}
          <div className="flex-1 overflow-hidden">
            {report.roomAnalyses.map((room, index) => (
              <motion.div 
                key={room.roomId}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.02 }}
                onClick={() => setSelectedRoom(room)}
                className={cn(
                  "grid grid-cols-4 gap-1 px-2 py-1 text-[11px] border-l-3 cursor-pointer hover:bg-muted/50 transition-colors",
                  getStatusBorderColor(room.vastuStatus),
                  index % 2 === 0 && "bg-muted/20"
                )}
              >
                <span className="font-medium text-foreground truncate text-[11px]">{room.roomType}</span>
                <span className="text-muted-foreground text-[10px] truncate">{room.detectedDirection}</span>
                <div className="flex items-center gap-0.5">
                  <div className="h-1.5 w-8 bg-muted rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full rounded-full transition-all", getScoreColorClass(room.vastuScore))}
                      style={{ width: `${room.vastuScore}%` }}
                    />
                  </div>
                  <span className="text-[10px]">{room.vastuScore}%</span>
                </div>
                <div className="flex items-center">
                  <span className={cn(
                    "px-1.5 py-0.5 rounded-full text-[8px] font-semibold border whitespace-nowrap",
                    room.vastuStatus === 'excellent' && "bg-green-500/15 text-green-600 border-green-500/30",
                    room.vastuStatus === 'good' && "bg-blue-500/15 text-blue-600 border-blue-500/30",
                    room.vastuStatus === 'needs-attention' && "bg-orange-500/15 text-orange-600 border-orange-500/30",
                    room.vastuStatus === 'critical' && "bg-red-500/15 text-red-600 border-red-500/30"
                  )}>
                    {room.vastuStatus === 'excellent' ? 'Highly Auspicious' : room.vastuStatus === 'good' ? 'Auspicious' : room.vastuStatus === 'needs-attention' ? 'Unfavourable' : 'Highly Unfavourable'}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Unlock button */}
          <button 
            onClick={() => setShowFullReport(true)}
            className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold hover:from-orange-600 hover:to-red-600 transition-all flex items-center justify-center gap-2"
          >
            <FileText className="w-5 h-5" />
            View Full Report
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-start p-6 border-t border-border">
        <Button variant="outline" size="lg" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
      </div>

      {/* Room detail dialog */}
      <Dialog open={!!selectedRoom} onOpenChange={() => setSelectedRoom(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <StatusIcon status={selectedRoom?.vastuStatus || 'good'} />
              {selectedRoom?.roomType} - Vastu Analysis
            </DialogTitle>
          </DialogHeader>
          
          {selectedRoom && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Current Direction</p>
                  <p className="font-semibold">{selectedRoom.detectedDirection}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ideal Direction</p>
                  <p className="font-semibold text-primary">{selectedRoom.idealDirection}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Score</p>
                  <p className="font-semibold">{selectedRoom.vastuScore}%</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-sm mb-2">Element & Colors</h4>
                <div className="p-3 rounded-lg" style={{ backgroundColor: `${ELEMENT_COLORS[selectedRoom.colorElement]?.primary}20` }}>
                  <p className="font-medium">{selectedRoom.colorElement} Element</p>
                  <p className="text-xs text-muted-foreground">{ELEMENT_COLORS[selectedRoom.colorElement]?.meaning}</p>
                </div>
                <ul className="mt-2 space-y-1">
                  {selectedRoom.colorRemedies.map((remedy, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                      {remedy}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-sm mb-2">Remedies</h4>
                <ul className="space-y-2">
                  {selectedRoom.remedies.map((remedy, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <Check className="w-4 h-4 text-green-500 mt-0.5" />
                      {remedy}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Full Report Modal - Comprehensive Vastu Report */}
      <Dialog open={showFullReport} onOpenChange={setShowFullReport}>
        <DialogContent className="max-w-5xl max-h-[90vh] flex flex-col p-0 gap-0 rounded-lg overflow-hidden">
          {/* Report Header */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white flex-shrink-0 rounded-t-lg">
            <h1 className="text-2xl font-bold mb-2">Comprehensive Vaastu Shastra Evaluation Report</h1>
            <p className="text-sm opacity-90">
              This report provides an in-depth assessment of your property based on the principles of Vaastu Shastra — 
              the ancient Indian science of harmonizing living spaces with natural energies.
            </p>
          </div>
          
          <ScrollArea className="flex-1 overflow-y-auto">
            <div className="space-y-8 p-6">
              {/* Executive Summary */}
              <section>
                <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-orange-500" />
                  Executive Summary
                </h2>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="p-4 rounded-xl bg-muted/50 border border-border">
                    <p className="text-xs text-muted-foreground mb-1">Assessment Date</p>
                    <p className="font-semibold">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 border border-border">
                    <p className="text-xs text-muted-foreground mb-1">Rooms Analyzed</p>
                    <p className="font-semibold">{report.roomAnalyses.length} Rooms</p>
                  </div>
                  <div className="p-4 rounded-xl border border-border" style={{ backgroundColor: `${getScoreColor(report.overallScore)}15` }}>
                    <p className="text-xs text-muted-foreground mb-1">Overall Compliance</p>
                    <p className="text-2xl font-bold" style={{ color: getScoreColor(report.overallScore) }}>{report.overallScore}%</p>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-card border border-border">
                  <h3 className="font-semibold mb-2">Property Overview</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {generatePropertyOverview(report)}
                  </p>
                </div>
              </section>

              {/* Room-wise Compliance Table */}
              <section>
                <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                  <Home className="w-5 h-5 text-orange-500" />
                  Room-wise Vaastu Compliance Overview
                </h2>
                <div className="border border-border rounded-xl overflow-hidden">
                  <div className="grid grid-cols-5 gap-2 p-3 bg-muted/50 text-xs font-semibold text-muted-foreground">
                    <span>Room No.</span>
                    <span>Room Type</span>
                    <span>Detected Direction</span>
                    <span>Room Analysis</span>
                    <span>Room Score</span>
                  </div>
                  {report.roomAnalyses.map((room, index) => (
                    <div 
                      key={room.roomId}
                      className={cn(
                        "grid grid-cols-5 gap-2 p-3 text-sm border-t border-border",
                        index % 2 === 0 && "bg-muted/20"
                      )}
                    >
                      <span className="font-medium">{index + 1}</span>
                      <span className="font-medium">{room.roomType}</span>
                      <span className="text-muted-foreground">{room.detectedDirection}</span>
                      <StatusLabel status={room.vastuStatus} />
                      <span className="font-semibold" style={{ color: getScoreColor(room.vastuScore) }}>{room.vastuScore}%</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Phased Remedial Plan */}
              <section>
                <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                  <Target className="w-5 h-5 text-orange-500" />
                  Phase-Wise Remedial Implementation Plan
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border-2 border-red-500/30 bg-red-500/5">
                    <h3 className="font-bold text-red-600 flex items-center gap-2 mb-3">
                      <AlertTriangle className="w-4 h-4" />
                      Immediate Action Required
                    </h3>
                    <ul className="space-y-2">
                      {remedialPlan.immediate.map((item, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl border-2 border-amber-500/30 bg-amber-500/5">
                    <h3 className="font-bold text-amber-600 flex items-center gap-2 mb-3">
                      <Clock className="w-4 h-4" />
                      Short Term (1-3 Months)
                    </h3>
                    <ul className="space-y-2">
                      {remedialPlan.shortTerm.map((item, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl border-2 border-blue-500/30 bg-blue-500/5">
                    <h3 className="font-bold text-blue-600 flex items-center gap-2 mb-3">
                      <Lightbulb className="w-4 h-4" />
                      Medium Term (3-6 Months)
                    </h3>
                    <ul className="space-y-2">
                      {remedialPlan.mediumTerm.map((item, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl border-2 border-green-500/30 bg-green-500/5">
                    <h3 className="font-bold text-green-600 flex items-center gap-2 mb-3">
                      <Shield className="w-4 h-4" />
                      Long Term (Annual Review)
                    </h3>
                    <ul className="space-y-2">
                      {remedialPlan.longTerm.map((item, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* Room-by-Room Detailed Analysis */}
              <section>
                <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                  <FileText className="w-5 h-5 text-orange-500" />
                  Room-by-Room Detailed Analysis
                </h2>
                <div className="space-y-6">
                  {report.roomAnalyses.map((room, index) => (
                    <motion.div 
                      key={room.roomId}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-6 rounded-xl bg-card border border-border"
                    >
                      {/* Room Header */}
                      <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-lg">
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold">{room.roomType} Assessment</h3>
                            <p className="text-sm text-muted-foreground">Located in {room.detectedDirection} direction</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-3xl font-bold" style={{ color: getScoreColor(room.vastuScore) }}>
                            {room.vastuScore}<span className="text-sm font-normal text-muted-foreground">/100</span>
                          </p>
                          <StatusLabel status={room.vastuStatus} />
                        </div>
                      </div>

                      {/* Room Introduction */}
                      <div className="mb-4">
                        <h4 className="font-bold text-sm mb-2 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-primary" />
                          Room Introduction
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {generateRoomIntroduction(room.roomType, room.detectedDirection, room.vastuScore)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {/* Considerations */}
                        <div className="p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
                          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                            Considerations
                          </h4>
                          <ul className="space-y-2">
                            {generateConsiderations(room.roomType, room.detectedDirection, room.vastuScore).slice(0, 5).map((consideration, i) => (
                              <li key={i} className="text-sm flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                                {consideration}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Recommendations */}
                        <div className="p-4 rounded-lg bg-green-500/5 border border-green-500/20">
                          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
                            <Check className="w-4 h-4 text-green-500" />
                            Recommendations
                          </h4>
                          <ul className="space-y-2">
                            {room.remedies.slice(0, 5).map((remedy, i) => (
                              <li key={i} className="text-sm flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                                {remedy}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* Expected Benefits */}
              <section>
                <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                  <Lightbulb className="w-5 h-5 text-orange-500" />
                  Expected Benefits & Practical Applications
                </h2>
                <div className="p-5 rounded-xl bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/20">
                  <p className="text-sm leading-relaxed">
                    {generateExpectedBenefits(report)}
                  </p>
                </div>
              </section>

              {/* Conclusion */}
              <section className="pb-6">
                <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
                  <Star className="w-5 h-5 text-orange-500" />
                  Conclusion
                </h2>
                <div className="p-5 rounded-xl bg-muted/50 border border-border">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    This Vaastu evaluation identifies a residence with {report.overallScore >= 50 ? 'a favorable mix of positive placements' : 'areas requiring attention'}. 
                    By systematically following the phased remedial plan, starting with the immediate and most critical actions, 
                    the negative influences can be effectively neutralized. This will allow the positive Vastu aspects of the home to flourish, 
                    creating a balanced, supportive, and nurturing environment for all residents to thrive.
                  </p>
                </div>
              </section>
            </div>
          </ScrollArea>

          {/* Footer Actions */}
          <div className="border-t border-border p-4 flex items-center justify-between bg-slate-400">
            <Button variant="outline" onClick={() => setShowFullReport(false)}>
              Close Report
            </Button>
            <Button onClick={handleDownloadPDF} className="gap-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
              <Download className="w-4 h-4" />
              Pay & Download PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
