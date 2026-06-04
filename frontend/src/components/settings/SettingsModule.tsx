import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, 
  User, 
  Shield, 
  Bell, 
  HelpCircle, 
  FileText, 
  CreditCard,
  Lock,
  Mail,
  Globe,
  Trash2,
  LogOut,
  ChevronRight,
  ExternalLink,
  Ticket,
  RefreshCw,
  Camera,
  Upload,
  PencilLine
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useContextPath } from '@/hooks/useContextPath';
import { detectContextFromUrl } from '@/lib/context';
import { SupportTicketForm } from '@/components/support/SupportTicketForm';
import { AuthAPI, UserAPI, Token, TicketAPI, BillingAPI } from '@/lib/api';
import { transformUser, transformTicket } from '@/lib/apiTransformers';
import { SupportTicket } from '@/types/dashboard';
import { CitySearchInput } from '@/components/auth/CitySearchInput';
import { COUNTRY_CODES } from '@/types/auth';
import { ChangePasswordModal } from './ChangePasswordModal';

type SettingsTab = 'profile' | 'notifications' | 'privacy' | 'billing' | 'support';

export function SettingsModule() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [showBillingAddressModal, setShowBillingAddressModal] = useState(false);
  const { toast } = useToast();
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { buildPath } = useContextPath();
  
  // Detect context from current URL
  const context = detectContextFromUrl(window.location.href);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [billingAddress, setBillingAddress] = useState({
    door: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const GEOAPIFY_KEY = import.meta.env.VITE_GEOAPIFY_KEY as string | undefined;
  const [billingSuggestions, setBillingSuggestions] = useState<GeoapifySuggestion[]>([]);
  const [billingSuggestionsError, setBillingSuggestionsError] = useState<string | null>(null);
  const [isBillingSuggesting, setIsBillingSuggesting] = useState(false);
  const billingAbortRef = useRef<AbortController | null>(null);
  const [billingSuppressSuggestions, setBillingSuppressSuggestions] = useState(false);

  // Profile state
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    phoneCountryCode: '+91',
    phoneNumber: '',
    city: '',
    language: 'en',
    avatar: '',
    role: 'homeowner',
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const avatarInputRef = useRef<HTMLInputElement>(null);

  interface GeoapifySuggestion {
    id: string;
    label: string;
    name?: string;
    addressLine1?: string;
    city?: string;
    state?: string;
    postcode?: string;
  }

  // Listen for custom event to set active tab (from Header dropdown)
  useEffect(() => {
    const handleSetTab = (event: CustomEvent) => {
      const tab = event.detail as SettingsTab;
      if (tab && ['profile', 'notifications', 'privacy', 'billing', 'support'].includes(tab)) {
        setActiveTab(tab);
      }
    };

    window.addEventListener('setSettingsTab', handleSetTab as EventListener);
    return () => {
      window.removeEventListener('setSettingsTab', handleSetTab as EventListener);
    };
  }, []);

  // Fetch user data on mount
  useEffect(() => {
    const fetchUserData = async () => {
      const token = Token.get();
      if (!token) return;

      setIsLoading(true);
      try {
        const response = await AuthAPI.me(token);
        if (response?.success && response?.user) {
          const user = transformUser(response.user);
          
          // Parse phone number to extract country code and number
          let phoneCountryCode = '+91';
          let phoneNumber = user.phone || '';
          
          // Try to extract country code from phone
          for (const country of COUNTRY_CODES) {
            if (phoneNumber.startsWith(country.code)) {
              phoneCountryCode = country.code;
              phoneNumber = phoneNumber.substring(country.code.length).trim();
              break;
            }
          }

          const sanitizedPhoneNumber = phoneNumber.replace(/\D/g, '').slice(0, 10);

          setProfile({
            name: user.name,
            email: user.email,
            phone: user.phone,
            phoneCountryCode,
            phoneNumber: sanitizedPhoneNumber,
            city: user.location || '',
            language: 'en', // Default, can be extended later
            avatar: user.avatar || '',
            role: user.role,
          });
          setAvatarPreview(user.avatar || '');
        }
      } catch (error: any) {
        console.error('Error fetching user data:', error);
        toast({
          title: 'Error',
          description: 'Failed to load profile data',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, [toast]);

  useEffect(() => {
    const fetchBillingAddress = async () => {
      const token = Token.get();
      if (!token) return;

      try {
        const response = await BillingAPI.get(token);
        const data = response?.billingAddress || response?.data?.billingAddress || response?.data || null;
        if (data) {
          setBillingAddress({
            door: data.door || '',
            address: data.address || '',
            city: data.city || '',
            state: data.state || '',
            pincode: data.pincode || '',
          });
        }
      } catch (error: any) {
        console.error('Error fetching billing address:', error);
      }
    };

    fetchBillingAddress();
  }, []);

  // Fetch notification preferences when notifications tab is active
  useEffect(() => {
    const fetchNotificationPreferences = async () => {
      if (activeTab !== 'notifications') return;
      
      const token = Token.get();
      if (!token) return;

      setNotificationsLoading(true);
      try {
        const response = await UserAPI.getNotificationPreferences(token);
        if (response?.success && response?.preferences) {
          setNotifications(response.preferences);
        }
      } catch (error: any) {
        console.error('Error fetching notification preferences:', error);
        // Keep default values on error
      } finally {
        setNotificationsLoading(false);
      }
    };

    fetchNotificationPreferences();
  }, [activeTab]);

  useEffect(() => {
    const query = billingAddress.address.trim();
    if (billingSuppressSuggestions) {
      setBillingSuggestions([]);
      setBillingSuggestionsError(null);
      return;
    }

    if (!query || query.length < 3) {
      setBillingSuggestions([]);
      setBillingSuggestionsError(null);
      if (billingAbortRef.current) {
        billingAbortRef.current.abort();
      }
      return;
    }

    if (!GEOAPIFY_KEY) {
      setBillingSuggestionsError('Geoapify API key missing. Set VITE_GEOAPIFY_KEY in .env.local and restart.');
      setBillingSuggestions([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      try {
        if (billingAbortRef.current) {
          billingAbortRef.current.abort();
        }
        const controller = new AbortController();
        billingAbortRef.current = controller;
        setIsBillingSuggesting(true);
        setBillingSuggestionsError(null);

        const url =
          `https://api.geoapify.com/v1/geocode/autocomplete` +
          `?text=${encodeURIComponent(query)}` +
          `&lang=en` +
          `&limit=5` +
          `&filter=countrycode:in` +
          `&apiKey=${encodeURIComponent(GEOAPIFY_KEY)}`;

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          const body = await res.text();
          throw new Error(`Status ${res.status}: ${body || res.statusText}`);
        }
        const data = await res.json();
        const features = Array.isArray(data.features) ? data.features : [];
        const parsed: GeoapifySuggestion[] = features.map((f: any) => {
          const p = f.properties ?? {};
          const buildAddressLine1 = () => {
            const segments: string[] = [];
            const street = `${p.housenumber ? `${p.housenumber} ` : ''}${p.street ?? p.road ?? ''}`.trim();
            if (street) segments.push(street);
            if (p.suburb) segments.push(p.suburb);
            if (p.locality) segments.push(p.locality);
            if (p.neighbourhood) segments.push(p.neighbourhood);
            return segments.filter(Boolean).join(', ');
          };
          const addressLine1 = buildAddressLine1() || p.formatted;
          return {
            id: f.place_id ?? `${p.place_id ?? p.lat ?? ''}-${p.lon ?? ''}`,
            label: p.formatted ?? addressLine1 ?? p.name ?? query,
            name: p.name ?? p.address_line1 ?? '',
            addressLine1,
            city: p.city ?? p.town ?? p.village ?? '',
            state: p.state ?? p.state_code ?? '',
            postcode: p.postcode ?? '',
          };
        }).filter((item: GeoapifySuggestion) => item.label);
        setBillingSuggestions(parsed);
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
        setBillingSuggestionsError(err?.message || 'Could not fetch suggestions');
        setBillingSuggestions([]);
      } finally {
        setIsBillingSuggesting(false);
      }
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [billingAddress.address, billingSuppressSuggestions, GEOAPIFY_KEY]);

  // Fetch tickets when support tab is active
  useEffect(() => {
    const fetchTickets = async () => {
      if (activeTab !== 'support') return;
      
      const token = Token.get();
      if (!token) return;

      setTicketsLoading(true);
      try {
        const ticketsRes = await TicketAPI.getAll(token).catch(() => null);
        if (ticketsRes?.success && ticketsRes?.tickets) {
          setTickets(ticketsRes.tickets.map(transformTicket));
        } else if (ticketsRes?.tickets) {
          setTickets(ticketsRes.tickets.map(transformTicket));
        } else {
          setTickets([]);
        }
      } catch (error: any) {
        console.error('Error fetching tickets:', error);
        setTickets([]);
      } finally {
        setTicketsLoading(false);
      }
    };

    fetchTickets();
  }, [activeTab]);

  const handleRefreshTickets = async () => {
    const token = Token.get();
    if (!token) return;

    setTicketsLoading(true);
    try {
      const ticketsRes = await TicketAPI.getAll(token).catch(() => null);
      if (ticketsRes?.success && ticketsRes?.tickets) {
        setTickets(ticketsRes.tickets.map(transformTicket));
      } else if (ticketsRes?.tickets) {
        setTickets(ticketsRes.tickets.map(transformTicket));
      } else {
        setTickets([]);
      }
      toast({
        title: 'Tickets Refreshed',
        description: 'Your ticket list has been updated.',
      });
    } catch (error: any) {
      console.error('Error fetching tickets:', error);
      toast({
        title: 'Error',
        description: 'Failed to refresh tickets. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setTicketsLoading(false);
    }
  };

  // Notification settings
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    marketing: false,
    bookingReminders: true,
    orderUpdates: true,
  });
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  // Privacy settings
  const [privacy, setPrivacy] = useState({
    profileVisibility: 'private',
    dataSharing: false,
    analytics: true,
  });

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Image must be 5MB or smaller.",
        variant: "destructive",
      });
      return;
    }

    setAvatarFile(file);
    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;

    const token = Token.get();
    if (!token) {
      toast({
        title: "Error",
        description: "Please login to upload avatar",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const response = await UserAPI.uploadAvatar(avatarFile, token);

      if (response?.success && response?.avatar) {
        toast({
          title: "Avatar Updated",
          description: "Your profile picture has been updated successfully.",
        });
        
        setProfile(p => ({ ...p, avatar: response.avatar }));
        setAvatarFile(null);
        
        // Update local storage if user data is returned
        if (response?.user) {
          localStorage.setItem("ik_user", JSON.stringify(response.user));
          // Dispatch event to update Header
          window.dispatchEvent(new Event('userUpdated'));
        }
      }
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload avatar. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    const token = Token.get();
    if (!token) {
      toast({
        title: "Error",
        description: "Please login to update your profile",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      // Upload avatar first if a new one was selected
      if (avatarFile) {
        const avatarResponse = await UserAPI.uploadAvatar(avatarFile, token);
        if (avatarResponse?.success && avatarResponse?.avatar) {
          setProfile(p => ({ ...p, avatar: avatarResponse.avatar }));
          setAvatarFile(null);
          
          // Update local storage if user data is returned
          if (avatarResponse?.user) {
            localStorage.setItem("ik_user", JSON.stringify(avatarResponse.user));
            // Dispatch event to update Header
            window.dispatchEvent(new Event('userUpdated'));
          }
        }
      }

      const fullPhone = `${profile.phoneCountryCode}${profile.phoneNumber}`;
      
      const response = await UserAPI.updateMe({
        name: profile.name.trim(),
        city: profile.city.trim(),
        phone: fullPhone,
      }, token);

      if (response?.success || response?.user) {
        toast({
          title: "Profile Updated",
          description: "Your profile has been saved successfully.",
        });
        
        // Update local storage if user data is returned
        if (response?.user) {
          localStorage.setItem("ik_user", JSON.stringify(response.user));
          // Dispatch event to update Header
          window.dispatchEvent(new Event('userUpdated'));
        }
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    const token = Token.get();
    if (!token) {
      toast({
        title: "Error",
        description: "Please login to update notification preferences",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const response = await UserAPI.saveNotificationPreferences(notifications, token);

      if (response?.success || response?.preferences) {
        toast({
          title: "Notifications Updated",
          description: "Your notification preferences have been saved.",
        });
        
        // Update local state with response
        if (response?.preferences) {
          setNotifications(response.preferences);
        }
      }
    } catch (error: any) {
      console.error('Error saving notification preferences:', error);
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update notification preferences. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const token = Token.get();
    if (!token) {
      toast({
        title: 'Session expired',
        description: 'Please login again to delete your account.',
        variant: 'destructive',
      });
      return;
    }

    if (deleteConfirmationText.trim().toUpperCase() !== 'DELETE') {
      toast({
        title: 'Confirmation required',
        description: 'Please type DELETE to confirm account deletion.',
        variant: 'destructive',
      });
      return;
    }

    setIsDeletingAccount(true);
    try {
      await UserAPI.deleteAccount({ confirmationText: deleteConfirmationText.trim() }, token);
      toast({
        title: 'Account Deleted',
        description: 'Your account has been permanently deleted.',
        variant: 'destructive',
      });
      setShowDeleteDialog(false);
      setDeleteConfirmationText('');
      await signOut();
      // For staff context, redirect to login since signup is not available for staff
      if (context === 'staff') {
        navigate(buildPath('/login'));
      } else {
        navigate(buildPath('/signup'));
      }
    } catch (error: any) {
      toast({
        title: 'Delete failed',
        description: error.message || 'Could not delete account. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      
      toast({
        title: "Logged Out",
        description: "You have been logged out successfully.",
      });
      
      setShowLogoutDialog(false);
      
      // Redirect to home page
      window.location.href = "/";
    } catch (err) {
      console.error("Logout error:", err);
      toast({
        title: "Logout Error",
        description: "An error occurred while logging out.",
        variant: "destructive",
      });
      // Still redirect even if logout fails
      window.location.href = "/";
    }
  };

  const tabItems = [
    { id: 'profile' as const, label: 'Profile', icon: User },
    { id: 'notifications' as const, label: 'Notifications', icon: Bell },
    { id: 'privacy' as const, label: 'Privacy', icon: Shield },
    { id: 'billing' as const, label: 'Billing', icon: CreditCard },
    { id: 'support' as const, label: 'Support', icon: HelpCircle },
  ];

  return (
    <div className="p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto"
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-xl bg-primary/10">
            <Settings className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Settings</h1>
            <p className="text-sm text-muted-foreground">
              Manage your account and preferences
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <Card className="lg:col-span-1 border-border/50 bg-card/50 backdrop-blur-sm h-fit">
            <CardContent className="p-2">
              <nav className="space-y-1">
                {tabItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                      activeTab === item.id 
                        ? "bg-primary/10 text-primary font-medium" 
                        : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                    )}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                    <ChevronRight className={cn(
                      "w-4 h-4 ml-auto transition-transform",
                      activeTab === item.id && "rotate-90"
                    )} />
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>

          {/* Content Area */}
          <Card className="lg:col-span-3 border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-6">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-lg font-semibold mb-1">Profile Information</h2>
                    <p className="text-sm text-muted-foreground">Update your personal details</p>
                  </div>

                  {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <p className="text-muted-foreground">Loading profile...</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Profile Picture Section */}
                      <div className="flex flex-col items-center gap-4 pb-6 border-b border-border/50">
                        <div className="relative">
                          <Avatar className="w-24 h-24 border-4 border-primary/20">
                            <AvatarImage src={avatarPreview || profile.avatar} alt={profile.name} />
                            <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                              {profile.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="absolute bottom-0 right-0 w-8 h-8 rounded-full shadow-md"
                            onClick={() => avatarInputRef.current?.click()}
                          >
                            <Camera className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-medium mb-1">Profile Picture</p>
                          <p className="text-xs text-muted-foreground mb-3">
                            JPG, PNG or GIF. Max size 5MB
                          </p>
                          <input
                            ref={avatarInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarChange}
                            className="hidden"
                          />
                          {avatarFile && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleAvatarUpload}
                              disabled={isSaving}
                              className="mt-2"
                            >
                              <Upload className="w-4 h-4 mr-2" />
                              {isSaving ? 'Uploading...' : 'Upload Avatar'}
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input
                            id="name"
                            value={profile.name}
                            onChange={(e) => setProfile(p => ({ ...p, name: e.target.value }))}
                            disabled={isSaving}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email Address</Label>
                          <Input
                            id="email"
                            type="email"
                            value={profile.email}
                            disabled
                            className="bg-muted cursor-not-allowed"
                          />
                          <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <div className="flex gap-2">
                            <Select 
                              value={profile.phoneCountryCode} 
                              onValueChange={(v) => setProfile(p => ({ ...p, phoneCountryCode: v }))}
                              disabled={isSaving}
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {COUNTRY_CODES.map((country) => (
                                  <SelectItem key={country.code} value={country.code}>
                                    {country.flag} {country.code}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Input
                              id="phone"
                              value={(profile.phoneNumber || '').replace(/\D/g, '').slice(0, 10)}
                              placeholder="9876543210"
                              disabled
                              inputMode="numeric"
                              pattern="[0-9]*"
                              maxLength={10}
                              className="flex-1 bg-muted cursor-not-allowed"
                            />
                          </div>
                          <p className="text-xs text-muted-foreground">Phone number cannot be changed</p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="city">City</Label>
                          <CitySearchInput
                            value={profile.city}
                            onChange={(value) => setProfile(p => ({ ...p, city: value }))}
                            countryCode={profile.phoneCountryCode}
                          />
                        </div>
                      </div>

{/* commented for now by - AG */}
                      {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="language">Language</Label>
                          <Select value={profile.language} onValueChange={(v) => setProfile(p => ({ ...p, language: v }))} disabled={isSaving}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="en">English</SelectItem>
                              <SelectItem value="hi">Hindi</SelectItem>
                              <SelectItem value="ta">Tamil</SelectItem>
                              <SelectItem value="te">Telugu</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div> */}
                      </div>
                    </div>
                  )}

                  <Separator />

                  <div>
                    <h3 className="text-sm font-medium mb-3">Password & Security</h3>
                    <Button variant="outline" onClick={() => setShowChangePasswordModal(true)}>
                      <Lock className="w-4 h-4 mr-2" />
                      Change Password
                    </Button>
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={handleSaveProfile} disabled={isSaving || isLoading}>
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-lg font-semibold mb-1">Notification Preferences</h2>
                    <p className="text-sm text-muted-foreground">Choose how you want to be notified</p>
                  </div>

                  {notificationsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <p className="text-muted-foreground">Loading notification preferences...</p>
                    </div>
                  ) : (
                    <>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg border border-border/50">
                      <div className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-sm">Email Notifications</p>
                          <p className="text-xs text-muted-foreground">Receive updates via email</p>
                        </div>
                      </div>
                      <Switch
                        checked={notifications.email}
                        onCheckedChange={(v) => setNotifications(n => ({ ...n, email: v }))}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg border border-border/50">
                      <div className="flex items-center gap-3">
                        <Bell className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-sm">Push Notifications</p>
                          <p className="text-xs text-muted-foreground">Browser and app notifications</p>
                        </div>
                      </div>
                      <Switch
                        checked={notifications.push}
                        onCheckedChange={(v) => setNotifications(n => ({ ...n, push: v }))}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg border border-border/50">
                      <div className="flex items-center gap-3">
                        <Bell className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-sm">SMS Notifications</p>
                          <p className="text-xs text-muted-foreground">Receive text messages</p>
                        </div>
                      </div>
                      <Switch
                        checked={notifications.sms}
                        onCheckedChange={(v) => setNotifications(n => ({ ...n, sms: v }))}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="text-sm font-medium mb-3">Activity Notifications</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Booking Reminders</span>
                        <Switch
                          checked={notifications.bookingReminders}
                          onCheckedChange={(v) => setNotifications(n => ({ ...n, bookingReminders: v }))}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Order Updates</span>
                        <Switch
                          checked={notifications.orderUpdates}
                          onCheckedChange={(v) => setNotifications(n => ({ ...n, orderUpdates: v }))}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Marketing & Promotions</span>
                        <Switch
                          checked={notifications.marketing}
                          onCheckedChange={(v) => setNotifications(n => ({ ...n, marketing: v }))}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={handleSaveNotifications} disabled={isSaving || notificationsLoading}>
                      {isSaving ? 'Saving...' : 'Save Preferences'}
                    </Button>
                  </div>
                  </>
                  )}
                </motion.div>
              )}

              {/* Privacy Tab */}
              {activeTab === 'privacy' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-lg font-semibold mb-1">Privacy Settings</h2>
                    <p className="text-sm text-muted-foreground">Control your data and privacy</p>
                  </div>

                  <div className="space-y-4">
                    {/* Profile Visibility (hidden for now)
                    <div className="space-y-2">
                      <Label>Profile Visibility</Label>
                      <Select value={privacy.profileVisibility} onValueChange={(v) => setPrivacy(p => ({ ...p, profileVisibility: v }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="private">Private - Only you</SelectItem>
                          <SelectItem value="designers">Designers Only</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    */}

                    <div className="flex items-center justify-between p-4 rounded-lg border border-border/50">
                      <div>
                        <p className="font-medium text-sm">Data Sharing</p>
                        <p className="text-xs text-muted-foreground">Share usage data to improve our services</p>
                      </div>
                      <Switch
                        checked={privacy.dataSharing}
                        onCheckedChange={(v) => setPrivacy(p => ({ ...p, dataSharing: v }))}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-lg border border-border/50">
                      <div>
                        <p className="font-medium text-sm">Analytics Cookies</p>
                        <p className="text-xs text-muted-foreground">Allow analytics to improve experience</p>
                      </div>
                      <Switch
                        checked={privacy.analytics}
                        onCheckedChange={(v) => setPrivacy(p => ({ ...p, analytics: v }))}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Data Management</h3>
                    <div className="flex flex-wrap gap-3">
                      <Button variant="outline" size="sm">
                        <FileText className="w-4 h-4 mr-2" />
                        Download My Data
                      </Button>
                      <Button variant="outline" size="sm">
                        <Globe className="w-4 h-4 mr-2" />
                        Privacy Policy
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                    <h3 className="text-sm font-medium text-destructive mb-2">Danger Zone</h3>
                    <p className="text-xs text-muted-foreground mb-3">
                      Once you delete your account, there is no going back. Please be certain.
                    </p>
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => setShowDeleteDialog(true)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Account
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Billing Tab */}
              {activeTab === 'billing' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-lg font-semibold mb-1">Billing & Payments</h2>
                    <p className="text-sm text-muted-foreground">Manage your payment methods and billing</p>
                  </div>

                  {profile.role === 'designer' && (
                    <div className="p-4 rounded-lg border border-border/50 bg-accent/30">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Current Plan</p>
                        <p className="text-sm text-muted-foreground">Free Plan</p>
                      </div>
                      <Button size="sm">Upgrade</Button>
                    </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Billing Address</h3>
                    <div className="p-4 rounded-lg border border-border/50 text-foreground">
                      {billingAddress.address ? (
                        <div className="grid grid-cols-[1fr_auto] gap-3 text-sm leading-tight">
                          <div className="space-y-0">
                            <p className="m-0 font-normal">{billingAddress.door || 'Billing Address'}</p>
                            <p className="m-0">{billingAddress.address}</p>
                            <p className="m-0">
                              {billingAddress.city}
                              {billingAddress.state ? `, ${billingAddress.state}` : ''}
                              {billingAddress.pincode ? ` - ${billingAddress.pincode}` : ''}
                            </p>
                          </div>
                          <div className="flex items-start gap-2 pt-0.5">
                            <button
                              type="button"
                              className="p-1.5 rounded-md hover:bg-primary/10 text-foreground transition-colors"
                              title="Edit billing address"
                              onClick={() => setShowBillingAddressModal(true)}
                            >
                              <PencilLine className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              className="p-1.5 rounded-md hover:bg-destructive/10 text-foreground hover:text-destructive transition-colors"
                              title="Delete billing address"
                              onClick={async () => {
                                const token = Token.get();
                                if (!token) return;
                                if (!window.confirm('Delete billing address?')) return;
                                try {
                                  await BillingAPI.remove(token);
                                  setBillingAddress({
                                    door: '',
                                    address: '',
                                    city: '',
                                    state: '',
                                    pincode: '',
                                  });
                                  toast({
                                    title: 'Billing Address Removed',
                                    description: 'Your billing address has been deleted.',
                                  });
                                } catch (error: any) {
                                  console.error('Error deleting billing address:', error);
                                  toast({
                                    title: 'Delete Failed',
                                    description: error?.message || 'Failed to delete billing address.',
                                    variant: 'destructive',
                                  });
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm">No billing address on file</p>
                      )}
                      {!billingAddress.address && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3"
                          onClick={() => setShowBillingAddressModal(true)}
                        >
                          Add Billing Address
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Payment Methods</h3>
                    <div className="p-4 rounded-lg border border-border/50 text-center text-muted-foreground">
                      <CreditCard className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No payment methods added</p>
                      <Button variant="outline" size="sm" className="mt-3">
                        Add Payment Method
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Billing History</h3>
                    <p className="text-sm text-muted-foreground">
                      View your billing history in the{' '}
                      <button
                        type="button"
                        className="text-primary hover:underline"
                        onClick={() => navigate('/dashboard/orders')}
                      >
                        Orders
                      </button>{' '}
                      section.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Support Tab */}
              {activeTab === 'support' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-lg font-semibold mb-1">Help & Support</h2>
                    <p className="text-sm text-muted-foreground">Get help and find answers</p>
                  </div>

                  {/* My Tickets List - Shown First */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-medium">My Tickets</h3>
                        <p className="text-xs text-muted-foreground">View all your support tickets</p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleRefreshTickets}
                        disabled={ticketsLoading}
                      >
                        <RefreshCw className={`w-4 h-4 mr-2 ${ticketsLoading ? 'animate-spin' : ''}`} />
                        Refresh
                      </Button>
                    </div>

                    {ticketsLoading && tickets.length === 0 ? (
                      <div className="flex items-center justify-center py-8">
                        <p className="text-muted-foreground">Loading tickets...</p>
                      </div>
                    ) : tickets.length === 0 ? (
                      <Card>
                        <CardContent className="pt-6">
                          <div className="flex flex-col items-center justify-center py-8 text-center">
                            <div className="p-4 rounded-full bg-muted mb-3">
                              <Ticket className="w-6 h-6 text-muted-foreground" />
                            </div>
                            <p className="text-muted-foreground mb-2">No support tickets yet</p>
                            <p className="text-xs text-muted-foreground mb-4">Click "Raise a ticket" to create your first support ticket</p>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setShowTicketModal(true)}
                            >
                              <Ticket className="w-4 h-4 mr-2" />
                              Raise a ticket
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="space-y-3">
                        {tickets.map((ticket) => {
                          const STATUS_LABELS: Record<SupportTicket['status'], string> = {
                            'open': 'Open',
                            'in-progress': 'In Progress',
                            'closed': 'Closed',
                          };
                          const STATUS_COLORS: Record<SupportTicket['status'], string> = {
                            'open': 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
                            'in-progress': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
                            'closed': 'bg-green-500/10 text-green-600 border-green-500/20',
                          };
                          const PRIORITY_COLORS: Record<SupportTicket['priority'], string> = {
                            'low': 'bg-gray-500/10 text-gray-600 border-gray-500/20',
                            'medium': 'bg-orange-500/10 text-orange-600 border-orange-500/20',
                            'high': 'bg-red-500/10 text-red-600 border-red-500/20',
                          };

                          return (
                            <Card key={ticket.id} className="border-border/50">
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between gap-4">
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-sm text-foreground mb-1">{ticket.title}</h4>
                                    <p className="text-xs text-muted-foreground">
                                      Created {format(ticket.createdAt, 'MMM d, yyyy')} • 
                                      Updated {format(ticket.lastUpdated, 'MMM d, yyyy')}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 flex-shrink-0">
                                    <Badge variant="outline" className={`text-xs ${PRIORITY_COLORS[ticket.priority]}`}>
                                      {ticket.priority}
                                    </Badge>
                                    <Badge variant="outline" className={`text-xs ${STATUS_COLORS[ticket.status]}`}>
                                      {STATUS_LABELS[ticket.status]}
                                    </Badge>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <Separator />

                  {/* Quick Support Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button className="p-4 rounded-lg border border-border/50 hover:bg-accent/30 transition-colors text-left">
                      <FileText className="w-6 h-6 text-primary mb-2" />
                      <h3 className="font-medium">FAQs</h3>
                      <p className="text-xs text-muted-foreground mt-1">Find answers to common questions</p>
                    </button>

                    <button 
                      className="p-4 rounded-lg border border-border/50 hover:bg-accent/30 transition-colors text-left"
                      onClick={() => setShowTicketModal(true)}
                    >
                      <Ticket className="w-6 h-6 text-primary mb-2" />
                      <h3 className="font-medium">Raise a ticket</h3>
                      <p className="text-xs text-muted-foreground mt-1">Submit a support ticket</p>
                    </button>

                    <button className="p-4 rounded-lg border border-border/50 hover:bg-accent/30 transition-colors text-left">
                      <HelpCircle className="w-6 h-6 text-primary mb-2" />
                      <h3 className="font-medium">Help Center</h3>
                      <p className="text-xs text-muted-foreground mt-1">Browse our knowledge base</p>
                    </button>

                    <button className="p-4 rounded-lg border border-border/50 hover:bg-accent/30 transition-colors text-left">
                      <ExternalLink className="w-6 h-6 text-primary mb-2" />
                      <h3 className="font-medium">Documentation</h3>
                      <p className="text-xs text-muted-foreground mt-1">Learn how to use ikVerse</p>
                    </button>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Quick Actions</h3>
                    <div className="flex flex-wrap gap-3">
                      <Button variant="outline" size="sm">
                        Report a Bug
                      </Button>
                      <Button variant="outline" size="sm">
                        Request a Feature
                      </Button>
                      <Button variant="outline" size="sm">
                        Give Feedback
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  {/* <div className="flex items-center justify-between p-4 rounded-lg border border-border/50">
                    <div>
                      <p className="font-medium text-sm">Sign Out</p>
                      <p className="text-xs text-muted-foreground">Log out of your account</p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setShowLogoutDialog(true)}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </Button>
                  </div> */}
                </motion.div>
              )}

              <Dialog open={showBillingAddressModal} onOpenChange={setShowBillingAddressModal}>
                <DialogContent className="max-w-xl">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      Billing Address
                    </DialogTitle>
                    <DialogDescription>Enter the billing address details</DialogDescription>
                  </DialogHeader>
                  <form
                    className="space-y-4"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const token = Token.get();
                      if (!token) {
                        toast({
                          title: 'Error',
                          description: 'Please login to save your billing address.',
                          variant: 'destructive',
                        });
                        return;
                      }

                      setIsSaving(true);
                      try {
                        const response = await BillingAPI.save(billingAddress, token);
                        const saved = response?.billingAddress || response?.data?.billingAddress || response?.data || null;
                        if (saved) {
                          setBillingAddress({
                            door: saved.door || '',
                            address: saved.address || '',
                            city: saved.city || '',
                            state: saved.state || '',
                            pincode: saved.pincode || '',
                          });
                        }
                        setShowBillingAddressModal(false);
                        toast({
                          title: 'Billing Address Saved',
                          description: 'Your billing address has been updated.',
                        });
                      } catch (error: any) {
                        console.error('Error saving billing address:', error);
                        toast({
                          title: 'Save Failed',
                          description: error?.message || 'Failed to save billing address. Please try again.',
                          variant: 'destructive',
                        });
                      } finally {
                        setIsSaving(false);
                      }
                    }}
                  >
                    <div className="space-y-2">
                      <Label htmlFor="billing-door">Door / Society Name</Label>
                      <Input
                        id="billing-door"
                        placeholder="e.g., Block B, Sunshine Residency"
                        value={billingAddress.door}
                        onChange={(e) => setBillingAddress((prev) => ({ ...prev, door: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="billing-address">Address</Label>
                      <div className="relative">
                        <Input
                          id="billing-address"
                          placeholder="e.g., Street, locality"
                          value={billingAddress.address}
                          onChange={(e) => {
                            setBillingAddress((prev) => ({ ...prev, address: e.target.value }));
                            setBillingSuppressSuggestions(false);
                          }}
                          required
                        />
                        {(billingSuggestions.length > 0 || isBillingSuggesting || billingSuggestionsError) && (
                          <div className="absolute z-20 mt-1 w-full rounded-lg border border-border/60 bg-background shadow-lg overflow-hidden">
                            {isBillingSuggesting && (
                              <div className="px-3 py-2 text-xs text-muted-foreground">Loading suggestions...</div>
                            )}
                            {billingSuggestionsError && (
                              <div className="px-3 py-2 text-xs text-destructive">{billingSuggestionsError}</div>
                            )}
                            {billingSuggestions.map((s) => (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => {
                                  const sourceLabel = s.name || s.addressLine1 || s.label || '';
                                  setBillingAddress((prev) => ({
                                    ...prev,
                                    address: s.addressLine1 || sourceLabel,
                                    city: s.city ?? prev.city,
                                    state: s.state ?? prev.state,
                                    pincode: s.postcode ?? prev.pincode,
                                  }));
                                  setBillingSuggestions([]);
                                  setBillingSuppressSuggestions(true);
                                }}
                                className="w-full text-left px-3 py-2 text-sm rounded-md transition-colors hover:bg-primary/10 focus-visible:bg-primary/10 focus-visible:outline-none"
                              >
                                <div className="font-medium text-foreground">{s.label}</div>
                                <div className="text-xs text-muted-foreground">
                                  {[s.city, s.state, s.postcode].filter(Boolean).join(', ')}
                                </div>
                              </button>
                            ))}
                            {!isBillingSuggesting && !billingSuggestionsError && billingSuggestions.length === 0 && billingAddress.address.trim().length >= 3 && (
                              <div className="px-3 py-2 text-xs text-muted-foreground">No matches</div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="billing-city">City</Label>
                        <Input
                          id="billing-city"
                          placeholder="e.g., Hyderabad"
                          value={billingAddress.city}
                          onChange={(e) => setBillingAddress((prev) => ({ ...prev, city: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="billing-state">State</Label>
                        <Input
                          id="billing-state"
                          placeholder="e.g., Telangana"
                          value={billingAddress.state}
                          onChange={(e) => setBillingAddress((prev) => ({ ...prev, state: e.target.value }))}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="billing-pincode">Pincode</Label>
                      <Input
                        id="billing-pincode"
                        placeholder="e.g., 500001"
                        value={billingAddress.pincode}
                        onChange={(e) => setBillingAddress((prev) => ({ ...prev, pincode: e.target.value }))}
                        required
                      />
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="ghost" onClick={() => setShowBillingAddressModal(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isSaving}>
                        Save
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>

        {/* Delete Account Dialog */}
        <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Account</DialogTitle>
              <DialogDescription>
                Type DELETE to confirm. This permanently deletes your account and cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="delete-confirmation">Type DELETE to confirm</Label>
              <Input
                id="delete-confirmation"
                value={deleteConfirmationText}
                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                placeholder="DELETE"
                autoComplete="off"
              />
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setShowDeleteDialog(false);
                  setDeleteConfirmationText('');
                }}
                disabled={isDeletingAccount}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteAccount}
                disabled={isDeletingAccount || deleteConfirmationText.trim().toUpperCase() !== 'DELETE'}
              >
                Delete Account
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Logout Dialog */}
        <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Sign Out</DialogTitle>
              <DialogDescription>
                Are you sure you want to sign out of your account?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowLogoutDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleLogout}>
                Sign Out
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Change Password Modal */}
        <ChangePasswordModal
          open={showChangePasswordModal}
          onOpenChange={setShowChangePasswordModal}
        />

        {/* Support Ticket Modal */}
        <Dialog open={showTicketModal} onOpenChange={setShowTicketModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
            <div className="p-6">
              <SupportTicketForm 
                onTicketCreated={() => {
                  handleRefreshTickets();
                  setShowTicketModal(false);
                }}
              />
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  );
}
