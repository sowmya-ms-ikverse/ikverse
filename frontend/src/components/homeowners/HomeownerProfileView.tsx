import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, CheckCircle2, Calendar, ImageIcon, Palette, Home, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Token, UserAPI, LibraryAPI } from '@/lib/api';

export interface HomeownerProperty {
  id: string | number;
  name?: string;
  city?: string;
  state?: string;
  pincode?: string | number;
  addressLine1?: string;
}

export interface HomeownerProfile {
  id: string;
  name: string;
  location?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  designStyles?: string[];
  properties?: HomeownerProperty[];
  joinedDate?: string | Date;
  renders?: { id: string | number; thumbnail?: string; imageUrl?: string; title?: string; designStyle?: string }[];
  homeownerId?: string;
}

export function HomeownerProfileView({
  homeowner,
  onBack,
}: {
  homeowner: HomeownerProfile;
  onBack: () => void;
}) {
  const [profile, setProfile] = useState<HomeownerProfile>(homeowner);
  const [favoriteItems, setFavoriteItems] = useState<any[]>([]);
  const [renderItems, setRenderItems] = useState<any[]>([]);
  const [rendersLoading, setRendersLoading] = useState(false);
  const [rendersError, setRendersError] = useState<string | null>(null);
  const navigate = useNavigate();

  const initials = useMemo(() => {
    return profile.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }, [profile.name]);

  const properties = profile.properties || [];
  useEffect(() => {
    const fetchProfile = async () => {
      const token = Token.get();
      if (!token) return;
      try {
        const res = await UserAPI.getHomeownersWithProperties(token);
        const list = (res as any)?.homeowners || (res as any)?.data || [];
        const match = list.find((item: any) =>
          String(item.id) === String(homeowner.id) ||
          String(item.userId) === String(homeowner.id) ||
          String(item.homeownerId) === String(homeowner.id)
        );
        if (match) {
          setProfile((prev) => ({
            ...prev,
            ...match,
            name: match.name || prev.name,
            joinedDate:
              match.joinedDate ||
              match.createdAt ||
              match.created_at ||
              match.user?.createdAt ||
              match.user?.created_at ||
              prev.joinedDate,
            designStyles:
              match.designStyles ||
              match.preferences?.selectedStyles ||
              match.preferences?.designStyles ||
              match.designPreferences?.selectedStyles ||
              match.designPreferences?.designStyles ||
              match.preferredStyles ||
              match.selectedStyles ||
              match.user?.preferences?.selectedStyles ||
              match.user?.designPreferences?.selectedStyles ||
              prev.designStyles,
          }));
        }
      } catch {
        // ignore
      }
    };

    const fetchLibrary = async () => {
      const token = Token.get();
      if (!token) return;
      try {
        setRendersLoading(true);
        const [favRes, renderRes] = await Promise.all([
          LibraryAPI.getAll(token, { type: 'favorite', limit: 6, userId: homeowner.id }),
          LibraryAPI.getAll(token, { type: 'render', limit: 6, userId: homeowner.id }),
        ]);
        const favItems = (favRes as any)?.items || (favRes as any)?.data || [];
        const renderList = (renderRes as any)?.items || (renderRes as any)?.data || [];
        setFavoriteItems(favItems);
        setRenderItems(renderList);
      } catch (err: any) {
        setRendersError(err?.message || 'Failed to load renders');
      } finally {
        setRendersLoading(false);
      }
    };

    fetchProfile();
    fetchLibrary();
  }, [homeowner.id]);
  const memberSince =
    profile.joinedDate
      ? new Date(profile.joinedDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
      : null;
  const primaryProperty = properties[0];
  const firstName = profile.name.split(' ')[0] || profile.name;


  return (
    <div className="p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Profile Card */}
          <div className="lg:col-span-4 xl:col-span-3">
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm sticky top-6">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center mb-6">
                  <Avatar className="w-24 h-24 border-4 border-primary/20 mb-4">
                    <AvatarImage src={profile.avatar} alt={profile.name} />
                    <AvatarFallback className="bg-primary/10 text-primary text-2xl font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="text-xl font-bold text-foreground">{profile.name}</h2>
                  <Badge className="mt-2 bg-blue-500/10 text-blue-600 border-blue-500/20 flex items-center gap-1">
                    <Home className="w-3 h-3" />
                    Homeowner
                  </Badge>
                </div>

                <div className="space-y-3 text-sm text-muted-foreground">
                  {profile.location && (
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                  {memberSince && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>Member since {memberSince}</span>
                    </div>
                  )}
                  {primaryProperty && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Home className="w-4 h-4" />
                      <span>{primaryProperty.name || 'Property'}</span>
                    </div>
                  )}
                </div>
                <Button
                  variant="outline"
                  className="w-full mt-6 gap-2"
                  onClick={() => {
                    onBack();
                    const targetId =
                      (profile.homeownerId as string | undefined) ||
                      (profile.id as string | undefined) ||
                      (homeowner.id as string | undefined);
                    if (targetId) {
                      navigate(`/dashboard/messages?tab=chat&homeownerId=${encodeURIComponent(String(targetId))}`);
                    } else {
                      navigate('/dashboard/messages');
                    }
                  }}
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat with Homeowner
                </Button>

              </CardContent>
            </Card>
          </div>

          {/* Right: Stats + Design Prefs + Properties */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            <Card className="border-border/50 bg-card/60">
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-purple-100 text-purple-600">
                    <Palette className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-foreground">Design Preferences</p>
                    <p className="text-sm text-muted-foreground">Specialized design styles</p>
                  </div>
                </div>
                {profile.designStyles && profile.designStyles.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.designStyles.slice(0, 10).map((style) => (
                      <Badge key={style} variant="outline" className="text-xs px-3 py-1 rounded-full">
                        {style}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No design preferences provided.</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/60">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground">Properties</h3>
                  <Badge variant="secondary" className="text-xs">
                    {properties.length} {properties.length === 1 ? 'property' : 'properties'}
                  </Badge>
                </div>
                {properties.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No properties available.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {properties.map((prop) => (
                      <div
                        key={prop.id}
                        className="p-4 rounded-lg border border-border/50 bg-card/70"
                      >
                        <p className="font-semibold text-foreground truncate">
                          {prop.name || 'Property'}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          {[prop.addressLine1, prop.city, prop.state]
                            .filter(Boolean)
                            .join(', ')}
                          {prop.pincode ? ` • ${prop.pincode}` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/60">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">Favorite Styles</h3>
                  </div>
                  <Button variant="outline" size="sm" className="gap-2">
                    <ImageIcon className="w-4 h-4" />
                    View Album
                  </Button>
                </div>
                {rendersLoading ? (
                  <p className="text-muted-foreground text-sm">Loading renders...</p>
                ) : rendersError ? (
                  <p className="text-destructive text-sm">{rendersError}</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(favoriteItems.length > 0 ? favoriteItems.slice(0, 3) : [1, 2, 3]).map((item) => (
                      <div
                        key={typeof item === 'number' ? `placeholder-fav-${item}` : item.id}
                        className="rounded-2xl border border-border/50 bg-card/70 overflow-hidden"
                      >
                        <div className="aspect-square bg-muted flex items-center justify-center">
                          {typeof item !== 'number' && (item.thumbnail || item.fileUrl) ? (
                            <img
                              src={item.thumbnail || item.fileUrl}
                              alt={item.title || 'Favorite'}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-8 h-8 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/60">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">My Renders</h3>
                  </div>
                  <Button variant="outline" size="sm" className="gap-2">
                    <ImageIcon className="w-4 h-4" />
                    View Album
                  </Button>
                </div>
                {rendersLoading ? (
                  <p className="text-muted-foreground text-sm">Loading renders...</p>
                ) : rendersError ? (
                  <p className="text-destructive text-sm">{rendersError}</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(renderItems.length > 0 ? renderItems.slice(0, 3) : [1, 2, 3]).map((item) => (
                      <div
                        key={typeof item === 'number' ? `my-placeholder-${item}` : item.id}
                        className="rounded-2xl border border-border/50 bg-card/70 overflow-hidden"
                      >
                        <div className="aspect-square bg-muted flex items-center justify-center">
                          {typeof item !== 'number' && (item.thumbnail || item.fileUrl) ? (
                            <img
                              src={item.thumbnail || item.fileUrl}
                              alt={item.title || 'Render'}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-8 h-8 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
