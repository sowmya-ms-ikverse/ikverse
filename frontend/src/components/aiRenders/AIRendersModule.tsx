import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Coins, ShoppingCart, Wand2, Check, Download, ImageIcon, RefreshCw, Lightbulb, Loader2, IndianRupee, ChevronRight, FileSpreadsheet, Upload, Wand, X, ZoomIn } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { downloadWatermarkedPdf } from '@/lib/watermark';
import { supabase } from '@/integrations/supabase/client';
import { useAiCredits } from '@/hooks/useAiCredits';
import { useCreditPackages, type CreditPackage as DbCreditPackage } from '@/hooks/useCreditPackages';
import { InvoiceCheckoutDialog } from '@/components/shared/InvoiceCheckoutDialog';
import {
  RoomType,
  DesignStyle,
  RoomDimensions,
  ROOM_TYPES,
  DESIGN_STYLES,
  ROOM_UNITS,
  ROOM_PRESET_DIMENSIONS,
  CostEstimate,
  DetailedCostBreakdown,
  FINISHER_MATERIALS,
  unitNeedsFinisher,
} from '@/types/aiRenders';
import { SceneRenderTab } from './sceneRender/SceneRenderTab';

export function AIRendersModule() {
  const { getToken } = useAuth();
  const [roomType, setRoomType] = useState<RoomType | ''>('');
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [unitFinishes, setUnitFinishes] = useState<Record<string, string>>({});
  const [designStyle, setDesignStyle] = useState<DesignStyle | ''>('');
  const [dimensions, setDimensions] = useState<RoomDimensions>({
    width: 0,
    length: 0,
    ceilingHeight: 0,
  });
  const [prompt, setPrompt] = useState('');
  const { credits, deductCredits, refresh: refreshCredits } = useAiCredits(10);
  const { packages: dbPackages, loading: packagesLoading } = useCreditPackages({ type: 'ai_credits', activeOnly: true });
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<DbCreditPackage | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imageDescription, setImageDescription] = useState<string>('');
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([]);
  const [previousPrompts, setPreviousPrompts] = useState<string[]>([]);
  const [regenerateCount, setRegenerateCount] = useState(0);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [regenerateCooldownTime, setRegenerateCooldownTime] = useState(0);
  const [regenerateAttemptsLeft, setRegenerateAttemptsLeft] = useState(3);
  const [hasSuggestedPrompts, setHasSuggestedPrompts] = useState(false);
  
  // Cost estimation state
  const [costEstimate, setCostEstimate] = useState<CostEstimate | null>(null);
  const [detailedBreakdown, setDetailedBreakdown] = useState<DetailedCostBreakdown | null>(null);
  const [isLoadingBreakdown, setIsLoadingBreakdown] = useState(false);
  const [showBreakdownDialog, setShowBreakdownDialog] = useState(false);

  // Enhance Existing Render state
  const [activeTab, setActiveTab] = useState<'generate' | 'enhance' | 'scene'>('generate');
  const [enhanceMode, setEnhanceMode] = useState<'pure' | 'modify'>('pure');
  const [enhanceImageBase64, setEnhanceImageBase64] = useState<string | null>(null);
  const [enhanceImagePreview, setEnhanceImagePreview] = useState<string | null>(null);
  const [enhanceInstruction, setEnhanceInstruction] = useState('');
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ src: string; label: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { toast } = useToast();

  // Cooldown timer for regenerate prompts button
  useEffect(() => {
    if (regenerateCooldownTime <= 0) return;
    
    const interval = setInterval(() => {
      setRegenerateCooldownTime(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [regenerateCooldownTime]);

  // Helper to make authenticated API calls with Auth0 token
  const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
    const token = await getToken();
    if (!token) throw new Error('Not authenticated');
    
    const headers = {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
    
    return fetch(url, { ...options, headers });
  };

  const availableUnits = roomType ? ROOM_UNITS[roomType] : [];

  const handleRoomTypeChange = (value: RoomType) => {
    setRoomType(value);
    setSelectedUnits([]);
    setUnitFinishes({});
    setDimensions(ROOM_PRESET_DIMENSIONS[value]);
    // Reset suggested prompts when room type changes
    setSuggestedPrompts([]);
    setHasSuggestedPrompts(false);
    setRegenerateCooldownTime(0);
    setRegenerateAttemptsLeft(3);
  };

  const toggleUnit = (unit: string) => {
    setSelectedUnits(prev => {
      const isRemoving = prev.includes(unit);
      if (isRemoving) {
        // also drop any finisher for this unit
        setUnitFinishes(f => {
          const { [unit]: _, ...rest } = f;
          return rest;
        });
        return prev.filter(u => u !== unit);
      }
      return [...prev, unit];
    });
  };

  const selectAllUnits = () => {
    setSelectedUnits(availableUnits);
  };

  const deselectAllUnits = () => {
    setSelectedUnits([]);
    setUnitFinishes({});
  };

  const setFinisherForUnit = (unit: string, finisher: string) => {
    setUnitFinishes(prev => ({ ...prev, [unit]: finisher }));
  };

  const finisherUnitsSelected = selectedUnits.filter(unitNeedsFinisher);

  const isFormValid = roomType && designStyle && dimensions.width > 0 && 
    dimensions.length > 0 && dimensions.ceilingHeight > 0 && prompt.trim();

  const canSuggestPrompts = roomType && designStyle && dimensions.width > 0 && 
    dimensions.length > 0 && dimensions.ceilingHeight > 0;

  const handleSuggestPrompts = async () => {
    if (!canSuggestPrompts) {
      toast({ title: "Missing Information", description: "Please fill in room type, design style, and dimensions first.", variant: "destructive", duration: 2000 });
      return;
    }
    setIsLoadingSuggestions(true);
    setSuggestedPrompts([]);
    try {
      const response = await authenticatedFetch('/api/ai-renders/generate-prompt', {
        method: 'POST',
        body: JSON.stringify({ 
          roomType, 
          designStyle, 
          dimensions, 
          units: selectedUnits, 
        })
      });
      if (!response.ok) throw new Error('Failed to generate suggestions');
      const data = await response.json();
      if (data?.prompts && Array.isArray(data.prompts)) {
        const fresh = data.prompts.slice(0, 3).map((p: any) => p.prompt || p.title);
        setSuggestedPrompts(fresh);
        setHasSuggestedPrompts(true);
        setPreviousPrompts(prev => [...prev, ...fresh].slice(-15));
        setRegenerateCount(c => c + 1);
        
        // Start 30-second cooldown
        setRegenerateCooldownTime(30);
        
        // Decrement attempts left
        const newAttemptsLeft = regenerateAttemptsLeft - 1;
        setRegenerateAttemptsLeft(newAttemptsLeft);
        
        toast({ 
          title: `Fresh prompts generated (#${regenerateCount + 1})`, 
          description: newAttemptsLeft <= 0 ? "You've used all your regenerate attempts." : `Click on a suggestion to use it. (${newAttemptsLeft} regenerate${newAttemptsLeft === 1 ? '' : 's'} left)`, 
          duration: 2000 
        });
      }
    } catch (error) {
      console.error('Suggestion error:', error);
      toast({ title: "Suggestion Failed", description: error instanceof Error ? error.message : "Could not generate prompt suggestions.", variant: "destructive", duration: 2000 });
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setPrompt(suggestion);
    toast({ title: "Prompt Applied", description: "You can edit the prompt before generating.", duration: 2000 });
  };

  // === Enhance Existing Render ===
  const handleEnhanceFileSelect = (file: File | undefined) => {
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
      toast({ title: "Invalid file", description: "Please upload a JPG or PNG image.", variant: "destructive", duration: 2000 });
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 25MB.", variant: "destructive", duration: 2000 });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setEnhanceImageBase64(result);
      setEnhanceImagePreview(result);
      setEnhancedImage(null);
    };
    reader.readAsDataURL(file);
  };

  const handleClearEnhanceImage = () => {
    setEnhanceImageBase64(null);
    setEnhanceImagePreview(null);
    setEnhancedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const canEnhance = !!enhanceImageBase64 && (
    enhanceMode === 'pure' || (enhanceMode === 'modify' && (selectedUnits.length > 0 || enhanceInstruction.trim().length > 0))
  );

  const handleEnhance = async () => {
    // DEMO: Allow enhancement without credit check
    if (!enhanceImageBase64) {
      toast({ title: "No image", description: "Please upload an image to enhance.", variant: "destructive", duration: 2000 });
      return;
    }
    setIsEnhancing(true);
    setEnhancedImage(null);
    try {
      const response = await authenticatedFetch('/api/ai-renders/enhance-render', {
        method: 'POST',
        body: JSON.stringify({
          imageBase64: enhanceImageBase64,
          mode: enhanceMode,
          units: enhanceMode === 'modify' ? selectedUnits : [],
          unitFinishes: enhanceMode === 'modify' ? unitFinishes : {},
          instruction: enhanceInstruction.trim() || undefined,
          roomType: roomType || undefined,
          designStyle: designStyle || undefined,
        })
      });
      if (!response.ok) throw new Error('Failed to enhance render');
      const data = await response.json();
      if (data?.error) throw new Error(data.error);
      if (data?.imageUrl) {
        setEnhancedImage(data.imageUrl);
        const ok = await deductCredits(1);
        if (!ok) await refreshCredits();
        toast({
          title: "Enhanced!",
          description: data.saved 
            ? "Your enhanced render has been saved to your Design Library."
            : "Your enhanced render is ready.",
          duration: 2000
        });
      } else {
        throw new Error('No image was returned');
      }
    } catch (error) {
      console.error('Enhance error:', error);
      toast({ title: "Enhancement Failed", description: error instanceof Error ? error.message : "Failed to enhance. Please try again.", variant: "destructive", duration: 2000 });
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleDownloadEnhanced = async () => {
    if (!enhancedImage) return;
    try {
      // Download image as PNG
      const link = document.createElement('a');
      link.href = enhancedImage;
      link.download = `enhanced-render-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({ title: "Download Started", description: "Your enhanced render is being downloaded as PNG.", duration: 2000 });
    } catch (err) {
      console.error('Download failed:', err);
      toast({ title: "Download failed", description: "Could not download the render.", variant: "destructive", duration: 2000 });
    }
  };

  const handleGenerate = async () => {
    // DEMO: Allow generation without credit check
    setIsGenerating(true);
    setGeneratedImage(null);
    setCostEstimate(null);
    setDetailedBreakdown(null);
    
    try {
      const response = await authenticatedFetch('/api/ai-renders/generate', {
        method: 'POST',
        body: JSON.stringify({ roomType, designStyle, dimensions, units: selectedUnits, prompt, unitFinishes })
      });

      if (!response.ok) throw new Error('Failed to generate render');
      const data = await response.json();
      if (data?.error) throw new Error(data.error);

      if (data?.imageUrl) {
        setGeneratedImage(data.imageUrl);
        setImageDescription(data.description || '');
        const ok = await deductCredits(1);
        if (!ok) await refreshCredits();
        
        if (data.costEstimate) {
          setCostEstimate(data.costEstimate);
        }
        
        toast({
          title: "Render Generated!",
          description: data.saved 
            ? "Your AI render has been created and saved to your Design Library." 
            : "Your AI render has been created successfully.",
          duration: 2000
        });
      } else {
        throw new Error('No image was generated');
      }
    } catch (error) {
      console.error('Generation error:', error);
      toast({ title: "Generation Failed", description: error instanceof Error ? error.message : "Failed to generate render. Please try again.", variant: "destructive", duration: 2000 });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDetailedBreakdown = async () => {
    if (!generatedImage || !roomType || !designStyle) return;
    
    setIsLoadingBreakdown(true);
    try {
      const response = await authenticatedFetch('/api/ai-renders/estimate-render-cost', {
        method: 'POST',
        body: JSON.stringify({
          imageUrl: generatedImage,
          roomType,
          designStyle,
          dimensions,
          units: selectedUnits,
          unitFinishes,
          initialEstimate: costEstimate?.totalEstimate || null
        })
      });

      if (!response.ok) throw new Error('Failed to generate breakdown');
      const data = await response.json();
      if (data?.error) throw new Error(data.error);

      if (data?.breakdown) {
        setDetailedBreakdown(data.breakdown);
        setShowBreakdownDialog(true);
      }
    } catch (error) {
      console.error('Breakdown error:', error);
      toast({ title: "Breakdown Failed", description: error instanceof Error ? error.message : "Could not generate detailed breakdown.", variant: "destructive", duration: 2000 });
    } finally {
      setIsLoadingBreakdown(false);
    }
  };

  const handleDownloadBreakdown = () => {
    if (!detailedBreakdown) return;
    
    const headers = ['Category', 'Item', 'Material', 'Qty', 'Unit', 'Unit Price (₹)', 'Total (₹)'];
    const rows = detailedBreakdown.lineItems.map(item => 
      [item.category, item.item, item.material, item.quantity, item.unit, item.unitPrice, item.total].join(',')
    );
    rows.push('');
    rows.push(`,,,,,,Labour & Installation,${detailedBreakdown.labourCost || 0}`);
    if (detailedBreakdown.gstAmount) {
      rows.push(`,,,,,,GST (18%),${detailedBreakdown.gstAmount}`);
    }
    rows.push(`,,,,,,Grand Total,${detailedBreakdown.grandTotal}`);
    
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cost-breakdown-${roomType}-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({ title: "Download Started", description: "Cost breakdown CSV is being downloaded.", duration: 2000 });
  };

  const handleDownload = async () => {
    if (!generatedImage) return;
    try {
      // Download image as PNG
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = `ai-render-${roomType}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({ title: "Download Started", description: "Your render is being downloaded as PNG.", duration: 2000 });
    } catch (err) {
      console.error('Download failed:', err);
      toast({ title: "Download failed", description: "Could not download the render.", variant: "destructive", duration: 2000 });
    }
  };

  const handlePurchase = () => {
    if (!selectedPackage) return;
    setShowPurchaseModal(false);
    setShowCheckout(true);
  };

  const formatINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">AI Renders</h1>
              <p className="text-sm text-muted-foreground">
                Generate stunning interior design visualizations
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Card className="border-border/50 bg-card/50">
              <CardContent className="flex items-center gap-2 py-2 px-4">
                <Coins className="w-5 h-5 text-yellow-500" />
                <span className="font-semibold">{credits}</span>
                <span className="text-sm text-muted-foreground">credits</span>
              </CardContent>
            </Card>
            <Button variant="outline" size="sm" onClick={() => setShowPurchaseModal(true)}>
              <ShoppingCart className="w-4 h-4 mr-2" />
              Buy Credits
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {/* Form */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'generate' | 'enhance' | 'scene')} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="generate" className="gap-2">
                    <Wand2 className="w-4 h-4" />Generate
                  </TabsTrigger>
                  <TabsTrigger value="enhance" className="gap-2">
                    <Wand className="w-4 h-4" />Enhance
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="pt-3">
                <CardTitle className="text-lg">
                  {activeTab === 'generate' ? 'Room Configuration' : activeTab === 'enhance' ? 'Enhance Your Render' : 'Configuration'}
                </CardTitle>
                <CardDescription>
                  {activeTab === 'generate'
                    ? 'Fill in the details to generate your AI render'
                    : activeTab === 'enhance'
                    ? 'Upload an existing render and let AI optimize it or add units'
                    : 'Coming soon'}
                </CardDescription>
              </div>
            </CardHeader>
            {activeTab === 'generate' && (
            <CardContent className="space-y-6">
              {/* Room Type */}
              <div className="space-y-2">
                <Label htmlFor="room-type">Room Type</Label>
                <Select value={roomType} onValueChange={(v) => handleRoomTypeChange(v as RoomType)}>
                  <SelectTrigger id="room-type"><SelectValue placeholder="Select room type" /></SelectTrigger>
                  <SelectContent>
                    {ROOM_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Units */}
              {roomType && availableUnits.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <Label>Add Units</Label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {selectedUnits.length > 0 && (
                        <Badge variant="secondary" className="text-xs font-semibold">{selectedUnits.length} selected</Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 p-4 rounded-xl border border-border/50 bg-muted/20">
                    {availableUnits.map((unit) => {
                      const isSelected = selectedUnits.includes(unit);
                      return (
                        <motion.button key={unit} type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                          onClick={() => toggleUnit(unit)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
                            isSelected
                              ? "bg-primary text-primary-foreground border-primary shadow-sm"
                              : "bg-background text-foreground border-border/50 hover:border-primary/50 hover:bg-accent/50"
                          )}
                        >
                          <span className="flex items-center gap-1.5">
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                            {unit}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground">Select the furniture and elements you want in your render</p>
                </motion.div>
              )}

              {/* Finisher Material per Unit */}
              {finisherUnitsSelected.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <Label>Finisher Material per Unit</Label>
                    <Badge variant="outline" className="text-xs">Indian market finishes</Badge>
                  </div>
                  <div className="space-y-2 p-4 rounded-xl border border-border/50 bg-muted/20">
                    {finisherUnitsSelected.map((unit) => (
                      <div key={unit} className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2 items-center">
                        <span className="text-sm font-medium text-foreground/90">{unit}</span>
                        <Select
                          value={unitFinishes[unit] || ''}
                          onValueChange={(v) => setFinisherForUnit(unit, v)}
                        >
                          <SelectTrigger className="w-full sm:w-48 h-9 text-sm">
                            <SelectValue placeholder="Select finish" />
                          </SelectTrigger>
                          <SelectContent>
                            {FINISHER_MATERIALS.map((f) => (
                              <SelectItem key={f} value={f}>{f}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Choose the shutter/surface finish for each modular unit. Empty selections will be styled by the AI based on the design style.
                  </p>
                </motion.div>
              )}

              {/* Dimensions */}
              <div className="space-y-2">
                <Label>Room Dimensions (in feet)</Label>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="width" className="text-xs text-muted-foreground">Width</Label>
                    <Input id="width" type="number" placeholder="Width" value={dimensions.width || ''}
                      onChange={(e) => setDimensions(prev => ({ ...prev, width: parseFloat(e.target.value) || 0 }))} />
                  </div>
                  <div>
                    <Label htmlFor="length" className="text-xs text-muted-foreground">Length</Label>
                    <Input id="length" type="number" placeholder="Length" value={dimensions.length || ''}
                      onChange={(e) => setDimensions(prev => ({ ...prev, length: parseFloat(e.target.value) || 0 }))} />
                  </div>
                  <div>
                    <Label htmlFor="height" className="text-xs text-muted-foreground">Ceiling Height</Label>
                    <Input id="height" type="number" placeholder="Height" value={dimensions.ceilingHeight || ''}
                      onChange={(e) => setDimensions(prev => ({ ...prev, ceilingHeight: parseFloat(e.target.value) || 0 }))} />
                  </div>
                </div>
              </div>

              {/* Design Style */}
              <div className="space-y-2">
                <Label htmlFor="design-style">Design Style</Label>
                <Select value={designStyle} onValueChange={(v) => setDesignStyle(v as DesignStyle)}>
                  <SelectTrigger id="design-style"><SelectValue placeholder="Select design style" /></SelectTrigger>
                  <SelectContent>
                    {DESIGN_STYLES.map((style) => (
                      <SelectItem key={style.value} value={style.value}>{style.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Prompt */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="prompt">Design Prompt</Label>
                  
                  {!hasSuggestedPrompts ? (
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      onClick={handleSuggestPrompts}
                      disabled={!canSuggestPrompts || isLoadingSuggestions} 
                      className="gap-2 rounded-lg"
                    >
                      {isLoadingSuggestions ? (
                        <><Loader2 className="w-4 h-4 animate-spin" />Generating...</>
                      ) : (
                        <><Lightbulb className="w-4 h-4" />Suggest Prompts</>
                      )}
                    </Button>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center gap-2"
                    >
                      {/* Smooth animated border progress */}
                      <div className="relative">
                        {regenerateCooldownTime > 0 && (
                          <motion.svg
                            className="absolute -inset-0.5 w-full h-full pointer-events-none"
                            viewBox="0 0 120 44"
                            preserveAspectRatio="none"
                          >
                            <defs>
                              <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="1" />
                                <stop offset="50%" stopColor="hsl(var(--primary))" stopOpacity="1" />
                                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="1" />
                              </linearGradient>
                            </defs>
                            <motion.rect
                              x="2"
                              y="2"
                              width="116"
                              height="40"
                              fill="none"
                              stroke="url(#progressGradient)"
                              strokeWidth="2"
                              rx="6"
                              strokeDasharray="236"
                              strokeDashoffset={236 - (236 * (30 - regenerateCooldownTime) / 30)}
                              animate={{
                                strokeDashoffset: 236 - (236 * (30 - regenerateCooldownTime) / 30)
                              }}
                              transition={{ type: 'linear', duration: 1 }}
                            />
                          </motion.svg>
                        )}
                        
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleSuggestPrompts}
                          disabled={regenerateCooldownTime > 0 || regenerateAttemptsLeft <= 0}
                          className="gap-2 rounded-lg relative z-10 font-medium"
                          variant={regenerateCooldownTime > 0 ? "secondary" : "outline"}
                        >
                          {regenerateAttemptsLeft <= 0 ? (
                            <>✓ All Done</>
                          ) : (
                            <><RefreshCw className="w-4 h-4" />Regenerate</>
                          )}
                        </Button>
                      </div>
                      
                      {/* Small timer beside button */}
                      {regenerateCooldownTime > 0 && (
                        <motion.span 
                          className="text-xs font-semibold text-muted-foreground min-w-[30px]"
                          animate={{ opacity: [0.7, 1, 0.7] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        >
                          {regenerateCooldownTime}s
                        </motion.span>
                      )}
                    </motion.div>
                  )}
                </div>

                {suggestedPrompts.length > 0 && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                      <Lightbulb className="w-3 h-3" />Click a suggestion to use it:
                    </p>
                    <div className="space-y-2">
                      {suggestedPrompts.map((suggestion, idx) => (
                        <motion.button key={`${idx}-${suggestion.slice(0, 24)}`} type="button" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }} onClick={() => handleSelectSuggestion(suggestion)}
                          className={cn("w-full p-3 rounded-lg text-left text-sm border transition-colors duration-200",
                            "border-border/50 bg-muted/20", "hover:border-primary hover:bg-primary/5",
                            prompt === suggestion && "border-primary bg-primary/5 ring-1 ring-primary/20")}>
                          <span className="flex items-start gap-2">
                            <span className="shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-medium flex items-center justify-center mt-0.5">{idx + 1}</span>
                            <span className="text-foreground/90 leading-relaxed">{suggestion}</span>
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}

                <Textarea id="prompt" placeholder="Describe your vision including materials, finishes, colors, and atmosphere..."
                  value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} />
                <p className="text-xs text-muted-foreground">Be specific about finisher materials, colors, textures, and lighting for accurate renders.</p>
              </div>

              {/* Generate Button */}
              <Button className="w-full" size="lg" disabled={isGenerating} onClick={handleGenerate}>
                {isGenerating ? (
                  <><motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}><Sparkles className="w-5 h-5 mr-2" /></motion.div>Generating Render...</>
                ) : (
                  <><Wand2 className="w-5 h-5 mr-2" />Generate Render (1 Credit)</>
                )}
              </Button>

              {/* Generated Image Preview */}
              {(generatedImage || isGenerating) && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  <Separator />
                  <div className="space-y-3">
                    <Label className="flex items-center gap-2"><ImageIcon className="w-4 h-4" />Generated Render</Label>
                    
                    <div className="relative rounded-xl overflow-hidden border border-border/50 bg-muted/20">
                      {isGenerating ? (
                        <div className="aspect-video flex items-center justify-center">
                          <div className="flex flex-col items-center gap-3">
                            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
                              <Sparkles className="w-10 h-10 text-primary" />
                            </motion.div>
                            <p className="text-sm text-muted-foreground">Generating your render...</p>
                            <p className="text-xs text-muted-foreground">This may take 30-60 seconds</p>
                          </div>
                        </div>
                      ) : generatedImage && (
                        <img src={generatedImage} alt="AI Generated Interior Render" className="w-full aspect-video object-cover" />
                      )}
                    </div>

                    {generatedImage && !isGenerating && (
                      <div className="flex gap-2">
                        <Button variant="outline" className="flex-1" onClick={handleDownload}>
                          <Download className="w-4 h-4 mr-2" />Download
                        </Button>
                        <Button variant="outline" className="flex-1" onClick={handleGenerate} disabled={!isFormValid}>
                          <RefreshCw className="w-4 h-4 mr-2" />Regenerate
                        </Button>
                      </div>
                    )}

                    {imageDescription && !isGenerating && (
                      <p className="text-xs text-muted-foreground italic">{imageDescription}</p>
                    )}
                  </div>

                  {/* Cost Estimate Card */}
                  {costEstimate && !isGenerating && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base flex items-center gap-2">
                            <IndianRupee className="w-4 h-4 text-primary" />
                            Estimated Interior Cost
                          </CardTitle>
                          <CardDescription className="text-xs">{costEstimate.summary}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="text-3xl font-bold text-foreground">
                            {formatINR(costEstimate.totalEstimate)}
                          </div>
                          
                          <Separator />
                          
                          <Button variant="outline" className="w-full" onClick={handleDetailedBreakdown} disabled={isLoadingBreakdown}>
                            {isLoadingBreakdown ? (
                              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating Breakdown...</>
                            ) : (
                              <><FileSpreadsheet className="w-4 h-4 mr-2" />View Detailed Breakdown<ChevronRight className="w-4 h-4 ml-auto" /></>
                            )}
                          </Button>

                          <p className="text-[10px] text-muted-foreground leading-relaxed">
                            * Estimates based on mid-range brands in metro Indian cities. Actual costs may vary by ±20% based on location, brand choices, and market conditions. GST extra.
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </CardContent>
            )}

            {activeTab === 'enhance' && (
            <CardContent className="space-y-6">
              {/* Upload area */}
              <div className="space-y-2">
                <Label>Upload Existing Render</Label>
                {!enhanceImagePreview ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-border/60 hover:border-primary/60 rounded-xl p-8 flex flex-col items-center justify-center gap-3 transition-colors bg-muted/10 hover:bg-muted/20"
                  >
                    <div className="p-3 rounded-full bg-primary/10">
                      <Upload className="w-6 h-6 text-primary" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-foreground">Drop or click to upload</p>
                      <p className="text-xs text-muted-foreground mt-1">JPG or PNG, up to 25MB</p>
                    </div>
                  </button>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-border/50 bg-muted/20 group">
                    <button
                      type="button"
                      onClick={() => setPreviewImage({ src: enhanceImagePreview, label: 'Uploaded Render' })}
                      className="block w-full cursor-zoom-in"
                    >
                      <img src={enhanceImagePreview} alt="Uploaded render" className="w-full aspect-video object-cover" />
                      <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                        <ZoomIn className="w-8 h-8 text-foreground" />
                      </div>
                    </button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      onClick={handleClearEnhanceImage}
                      className="absolute top-2 right-2 h-8 w-8 z-10"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  className="hidden"
                  onChange={(e) => handleEnhanceFileSelect(e.target.files?.[0])}
                />
              </div>

              {/* Mode selector */}
              <div className="space-y-3">
                <Label>Enhancement Mode</Label>
                <RadioGroup value={enhanceMode} onValueChange={(v) => setEnhanceMode(v as 'pure' | 'modify')} className="grid grid-cols-1 gap-3">
                  <label
                    htmlFor="mode-pure"
                    className={cn(
                      "flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all",
                      enhanceMode === 'pure' ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "border-border/50 hover:border-border bg-muted/10"
                    )}
                  >
                    <RadioGroupItem value="pure" id="mode-pure" className="mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Pure Enhancement</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Keep layout, materials and placement IDENTICAL. Only improve lighting realism, sharpness, PBR materials and magazine-grade photo quality.
                      </p>
                    </div>
                  </label>
                  <label
                    htmlFor="mode-modify"
                    className={cn(
                      "flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all",
                      enhanceMode === 'modify' ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "border-border/50 hover:border-border bg-muted/10"
                    )}
                  >
                    <RadioGroupItem value="modify" id="mode-modify" className="mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Add / Modify Units</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Keep room shell intact (walls, ceiling, camera). Add or modify specific units using the unit + finisher pickers below.
                      </p>
                    </div>
                  </label>
                </RadioGroup>
              </div>

              {/* In modify mode, reuse room/style/units pickers */}
              {enhanceMode === 'modify' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="enh-room-type">Room Type (optional)</Label>
                      <Select value={roomType} onValueChange={(v) => handleRoomTypeChange(v as RoomType)}>
                        <SelectTrigger id="enh-room-type"><SelectValue placeholder="Select room type" /></SelectTrigger>
                        <SelectContent>
                          {ROOM_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="enh-design-style">Style (optional)</Label>
                      <Select value={designStyle} onValueChange={(v) => setDesignStyle(v as DesignStyle)}>
                        <SelectTrigger id="enh-design-style"><SelectValue placeholder="Select design style" /></SelectTrigger>
                        <SelectContent>
                          {DESIGN_STYLES.map((style) => (
                            <SelectItem key={style.value} value={style.value}>{style.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {roomType && availableUnits.length > 0 && (
                    <div className="space-y-2">
                      <Label>Units to Add / Modify</Label>
                      <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-border/50 bg-muted/20">
                        {availableUnits.map((unit) => {
                          const isSelected = selectedUnits.includes(unit);
                          return (
                            <button
                              key={unit}
                              type="button"
                              onClick={() => toggleUnit(unit)}
                              className={cn(
                                "px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
                                isSelected
                                  ? "bg-primary text-primary-foreground border-primary"
                                  : "bg-background text-foreground border-border/50 hover:border-primary/50"
                              )}
                            >
                              <span className="flex items-center gap-1.5">
                                {isSelected && <Check className="w-3.5 h-3.5" />}
                                {unit}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {finisherUnitsSelected.length > 0 && (
                    <div className="space-y-2">
                      <Label>Finisher per Unit</Label>
                      <div className="space-y-2 p-3 rounded-xl border border-border/50 bg-muted/20">
                        {finisherUnitsSelected.map((unit) => (
                          <div key={unit} className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2 items-center">
                            <span className="text-sm font-medium text-foreground/90">{unit}</span>
                            <Select
                              value={unitFinishes[unit] || ''}
                              onValueChange={(v) => setFinisherForUnit(unit, v)}
                            >
                              <SelectTrigger className="w-full sm:w-48 h-9 text-sm">
                                <SelectValue placeholder="Select finish" />
                              </SelectTrigger>
                              <SelectContent>
                                {FINISHER_MATERIALS.map((f) => (
                                  <SelectItem key={f} value={f}>{f}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Optional instruction */}
              <div className="space-y-2">
                <Label htmlFor="enh-instruction">Optional Instructions</Label>
                <Textarea
                  id="enh-instruction"
                  placeholder={enhanceMode === 'pure'
                    ? "e.g. warmer evening glow, slightly more contrast on the false ceiling..."
                    : "e.g. add a marble-topped console on the right wall, replace TV unit with a bigger one..."}
                  value={enhanceInstruction}
                  onChange={(e) => setEnhanceInstruction(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Enhance button */}
              <Button className="w-full" size="lg" disabled={!canEnhance || isEnhancing} onClick={handleEnhance}>
                {isEnhancing ? (
                  <><Loader2 className="w-5 h-5 mr-2 animate-spin" />Enhancing...</>
                ) : (
                  <><Wand className="w-5 h-5 mr-2" />Enhance Render (1 Credit)</>
                )}
              </Button>

              {/* Before / After preview */}
              {(enhancedImage || isEnhancing) && enhanceImagePreview && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  <Separator />
                  <Label className="flex items-center gap-2"><ImageIcon className="w-4 h-4" />Before / After</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-muted-foreground">Before</p>
                      <button
                        type="button"
                        onClick={() => setPreviewImage({ src: enhanceImagePreview, label: 'Before' })}
                        className="group relative w-full rounded-xl overflow-hidden border border-border/50 bg-muted/20 cursor-zoom-in"
                      >
                        <img src={enhanceImagePreview} alt="Before" className="w-full aspect-video object-cover" />
                        <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <ZoomIn className="w-8 h-8 text-foreground" />
                        </div>
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-muted-foreground">After</p>
                      <div className="rounded-xl overflow-hidden border border-primary/30 bg-muted/20">
                        {isEnhancing ? (
                          <div className="aspect-video flex items-center justify-center">
                            <div className="flex flex-col items-center gap-2">
                              <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
                                <Sparkles className="w-8 h-8 text-primary" />
                              </motion.div>
                              <p className="text-xs text-muted-foreground">Enhancing...</p>
                            </div>
                          </div>
                        ) : enhancedImage && (
                          <button
                            type="button"
                            onClick={() => setPreviewImage({ src: enhancedImage, label: 'After (Enhanced)' })}
                            className="group relative w-full cursor-zoom-in"
                          >
                            <img src={enhancedImage} alt="After" className="w-full aspect-video object-cover" />
                            <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                              <ZoomIn className="w-8 h-8 text-foreground" />
                            </div>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  {enhancedImage && !isEnhancing && (
                    <div className="flex gap-2">
                      <Button variant="outline" className="flex-1" onClick={handleDownloadEnhanced}>
                        <Download className="w-4 h-4 mr-2" />Download
                      </Button>
                      <Button variant="outline" className="flex-1" onClick={handleEnhance} disabled={credits < 1}>
                        <RefreshCw className="w-4 h-4 mr-2" />Enhance Again
                      </Button>
                    </div>
                  )}
                </motion.div>
              )}
            </CardContent>
            )}

            {activeTab === 'scene' && (
              <CardContent>
                <SceneRenderTab />
              </CardContent>
            )}
          </Card>

        </div>

        {/* Purchase Modal */}
        <Dialog open={showPurchaseModal} onOpenChange={setShowPurchaseModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Purchase Credits</DialogTitle>
              <DialogDescription>Select a credit package to continue</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {dbPackages.map((pkg) => (
                <motion.button key={pkg.id} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedPackage(pkg)}
                  className={cn("w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between",
                    selectedPackage?.id === pkg.id ? "border-primary bg-primary/5" : "border-border/50 hover:border-border")}>
                  <div className="flex items-center gap-3">
                    <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center",
                      selectedPackage?.id === pkg.id ? "border-primary bg-primary" : "border-muted-foreground")}>
                      {selectedPackage?.id === pkg.id && (<Check className="w-3 h-3 text-primary-foreground" />)}
                    </div>
                    <div>
                      <span className="font-semibold">{pkg.credits} Credits</span>
                      {pkg.featured && (<Badge variant="outline" className="ml-2 text-xs">{pkg.featured_label || 'Best Value'}</Badge>)}
                    </div>
                  </div>
                  <span className="font-bold">₹{Number(pkg.price).toLocaleString()}</span>
                </motion.button>
              ))}
            </div>
            <Separator />
            {selectedPackage && (
              <div className="space-y-4 pt-4">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Package</span><span>{selectedPackage.credits} Credits</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Price</span><span>₹{selectedPackage.price.toLocaleString()}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax (18% GST)</span><span>₹{Math.round(selectedPackage.price * 0.18).toLocaleString()}</span></div>
                <Separator />
                <div className="flex justify-between font-semibold"><span>Total</span><span>₹{Math.round(selectedPackage.price * 1.18).toLocaleString()}</span></div>
                <Button className="w-full" size="lg" onClick={handlePurchase}>Proceed to Payment</Button>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Detailed Breakdown Dialog */}
        <Dialog open={showBreakdownDialog} onOpenChange={setShowBreakdownDialog}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-primary" />
                Detailed Cost Breakdown
              </DialogTitle>
              <DialogDescription>Line-item cost analysis for your interior design</DialogDescription>
            </DialogHeader>

            {detailedBreakdown && (
              <div className="space-y-6 pt-2">
                {/* Line Items Table */}
                <div className="rounded-lg border border-border/50 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="text-xs">Category</TableHead>
                        <TableHead className="text-xs">Item</TableHead>
                        <TableHead className="text-xs">Material</TableHead>
                        <TableHead className="text-xs text-right">Qty</TableHead>
                        <TableHead className="text-xs text-right">Unit Price</TableHead>
                        <TableHead className="text-xs text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {detailedBreakdown.lineItems.map((item, idx) => (
                        <TableRow key={idx} className="text-xs">
                          <TableCell className="font-medium">{item.category}</TableCell>
                          <TableCell>{item.item}</TableCell>
                          <TableCell className="text-muted-foreground">{item.material}</TableCell>
                          <TableCell className="text-right">{item.quantity} {item.unit}</TableCell>
                          <TableCell className="text-right">{formatINR(item.unitPrice)}</TableCell>
                          <TableCell className="text-right font-medium">{formatINR(item.total)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Subtotals */}
                {detailedBreakdown.subtotals && Object.keys(detailedBreakdown.subtotals).length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Category Subtotals</p>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(detailedBreakdown.subtotals).map(([category, amount]) => (
                        <div key={category} className="flex items-center justify-between p-2 rounded-lg bg-muted/20 text-sm">
                          <span className="text-foreground/80">{category}</span>
                          <span className="font-medium">{formatINR(amount)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Separator />

                {/* Totals */}
                <div className="space-y-2">
                  {detailedBreakdown.labourCost > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Labour & Installation</span>
                      <span>{formatINR(detailedBreakdown.labourCost)}</span>
                    </div>
                  )}
                  {detailedBreakdown.gstAmount && detailedBreakdown.gstAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">GST (18%)</span>
                      <span>{formatINR(detailedBreakdown.gstAmount)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Grand Total</span>
                    <span className="text-primary">{formatINR(detailedBreakdown.grandTotal)}</span>
                  </div>
                </div>

                {/* Notes */}
                {detailedBreakdown.notes && (
                  <p className="text-[11px] text-muted-foreground bg-muted/20 p-3 rounded-lg leading-relaxed">
                    📝 {detailedBreakdown.notes}
                  </p>
                )}

                {/* Download */}
                <Button variant="outline" className="w-full" onClick={handleDownloadBreakdown}>
                  <Download className="w-4 h-4 mr-2" />
                  Download as CSV
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Image Preview Dialog */}
        <Dialog open={!!previewImage} onOpenChange={(open) => !open && setPreviewImage(null)}>
          <DialogContent className="max-w-6xl p-0 bg-background border-border/50 overflow-hidden">
            <DialogHeader className="px-6 pt-5 pb-3">
              <DialogTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                {previewImage?.label ?? 'Preview'}
              </DialogTitle>
              <DialogDescription>Click outside or press Esc to close.</DialogDescription>
            </DialogHeader>
            {previewImage && (
              <div className="px-6 pb-6">
                <div className="rounded-xl overflow-hidden border border-border/50 bg-muted/20 max-h-[75vh] flex items-center justify-center">
                  <img
                    src={previewImage.src}
                    alt={previewImage.label}
                    className="max-w-full max-h-[75vh] object-contain"
                  />
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Invoice Checkout */}
        {selectedPackage && (
          <InvoiceCheckoutDialog
            open={showCheckout}
            onOpenChange={setShowCheckout}
            title="Buy AI Render Credits"
            ctaLabel={`Pay ₹${Math.round(selectedPackage.price * 1.18).toLocaleString('en-IN')} & receive credits`}
            source_type="ai_credits"
            source_id={`ai-credits-${selectedPackage.id}-${Date.now()}`}
            source_metadata={{ package_id: selectedPackage.id, credits: selectedPackage.credits }}
            line_items={[{
              description: `AI Render Credits — ${selectedPackage.credits} credits`,
              hsn_sac: '998314',
              qty: 1,
              unit_price: selectedPackage.price,
              tax_rate: 18,
            }]}
            hideShipping
          />
        )}
      </motion.div>
    </div>
  );
}
