import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Image, Grid, Heart, Folder, Plus, Upload, X, Trash2, Loader2, Edit2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Token, LibraryAPI, AlbumAPI } from '@/lib/api';
import { transformLibraryItem } from '@/lib/apiTransformers';
import { DesignLibraryItem, Album } from '@/types/dashboard';

interface DesignLibraryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onItemsChange?: () => void;
}

type LibraryType = 'render' | 'moodboard' | 'favorite';

const TYPE_ICONS: Record<LibraryType, React.ElementType> = {
  'render': Image,
  'moodboard': Grid,
  'favorite': Heart,
};

const TYPE_LABELS: Record<LibraryType, string> = {
  'render': 'My Renders',
  'moodboard': 'Moodboards',
  'favorite': 'Favorites',
};

type ViewMode = 'albums' | 'album-detail' | 'upload' | 'create-album';

export function DesignLibraryDialog({ open, onOpenChange, onItemsChange }: DesignLibraryDialogProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('albums');
  const [selectedType, setSelectedType] = useState<LibraryType | null>(null);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [items, setItems] = useState<DesignLibraryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Fetch albums and items when dialog opens
  useEffect(() => {
    if (open) {
      fetchAlbums();
      fetchItems();
    } else {
      // Reset state when dialog closes
      setViewMode('albums');
      setSelectedType(null);
      setSelectedAlbum(null);
    }
  }, [open]);

  const fetchAlbums = async () => {
    const token = Token.get();
    if (!token) return;

    try {
      setLoading(true);
      const res = await AlbumAPI.getAll(token);
      if (res?.success && res?.albums) {
        setAlbums(res.albums);
      } else if (res?.albums) {
        setAlbums(res.albums);
      } else {
        setAlbums([]);
      }
    } catch (err: any) {
      console.error('Error fetching albums:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async () => {
    const token = Token.get();
    if (!token) return;

    try {
      const res = await LibraryAPI.getAll(token);
      if (res?.success && res?.items) {
        setItems(res.items.map(transformLibraryItem));
      } else if (res?.items) {
        setItems(res.items.map(transformLibraryItem));
      } else {
        setItems([]);
      }
    } catch (err: any) {
      console.error('Error fetching items:', err);
    }
  };

  const fetchAlbumDetails = async (albumId: number) => {
    const token = Token.get();
    if (!token) return;

    try {
      setLoading(true);
      const res = await AlbumAPI.getById(String(albumId), token);
      if (res?.success && res?.album) {
        setSelectedAlbum({
          ...res.album,
          itemCount: res.album.items.length,
        });
        // Update items with album items
        const albumItems = res.album.items.map(transformLibraryItem);
        setItems(prev => {
          const otherItems = prev.filter(item => item.albumId !== albumId);
          return [...otherItems, ...albumItems];
        });
      }
    } catch (err: any) {
      console.error('Error fetching album details:', err);
      toast({
        title: 'Error',
        description: 'Failed to load album details',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (viewMode === 'album-detail') {
      setViewMode('albums');
      setSelectedAlbum(null);
      fetchItems(); // Refresh items
    } else if (viewMode === 'upload' || viewMode === 'create-album') {
      setViewMode('albums');
    }
  };

  const handleAlbumClick = async (album: Album) => {
    setSelectedAlbum(album);
    setSelectedType(album.type as LibraryType);
    setViewMode('album-detail');
    await fetchAlbumDetails(album.id);
  };

  const handleCreateAlbum = async (name: string, type: LibraryType) => {
    const token = Token.get();
    if (!token) return;

    try {
      const res = await AlbumAPI.create({ name, type }, token);
      if (res?.success && res?.album) {
        toast({
          title: 'Success',
          description: 'Album created successfully',
        });
        await fetchAlbums();
        setViewMode('albums');
      }
    } catch (err: any) {
      console.error('Error creating album:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to create album',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteAlbum = async (albumId: number) => {
    if (!confirm('Are you sure you want to delete this album? Items in the album will be moved to unorganized.')) {
      return;
    }

    const token = Token.get();
    if (!token) return;

    try {
      await AlbumAPI.delete(String(albumId), token);
      toast({
        title: 'Success',
        description: 'Album deleted successfully',
      });
      await fetchAlbums();
      await fetchItems();
      if (selectedAlbum?.id === albumId) {
        setViewMode('albums');
        setSelectedAlbum(null);
      }
      onItemsChange?.();
    } catch (err: any) {
      console.error('Error deleting album:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to delete album',
        variant: 'destructive',
      });
    }
  };

  const handleAddItemToAlbum = async (itemId: string) => {
    if (!selectedAlbum) return;

    const token = Token.get();
    if (!token) return;

    try {
      await AlbumAPI.addItem(String(selectedAlbum.id), itemId, token);
      toast({
        title: 'Success',
        description: 'Item added to album',
      });
      await fetchAlbumDetails(selectedAlbum.id);
      await fetchItems();
      onItemsChange?.();
    } catch (err: any) {
      console.error('Error adding item to album:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to add item to album',
        variant: 'destructive',
      });
    }
  };

  const handleRemoveItemFromAlbum = async (itemId: string) => {
    if (!selectedAlbum) return;

    const token = Token.get();
    if (!token) return;

    try {
      await LibraryAPI.delete(itemId, token);
      toast({
        title: 'Success',
        description: 'Item deleted from library',
      });
      await fetchAlbumDetails(selectedAlbum.id);
      await fetchItems();
      onItemsChange?.();
    } catch (err: any) {
      console.error('Error deleting library item:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to delete item',
        variant: 'destructive',
      });
    }
  };

  const handleUploadComplete = async () => {
    await fetchItems();
    if (selectedAlbum) {
      await fetchAlbumDetails(selectedAlbum.id);
    }
    setViewMode(selectedAlbum ? 'album-detail' : 'albums');
    onItemsChange?.();
  };

  const filteredAlbums = selectedType 
    ? albums.filter(album => album.type === selectedType)
    : albums;

  const renderAlbums = albums.filter(a => a.type === 'render');
  const moodboardAlbums = albums.filter(a => a.type === 'moodboard');
  const favoriteAlbums = albums.filter(a => a.type === 'favorite');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "max-h-[85vh] overflow-hidden flex flex-col",
          viewMode === "create-album" ? "max-w-xl" : "max-w-4xl"
        )}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {viewMode === 'album-detail' && selectedAlbum ? (
              <>
                <Button variant="ghost" size="sm" onClick={handleBack} className="mr-2">
                  ← Back
                </Button>
                {(() => {
                  const Icon = TYPE_ICONS[selectedAlbum.type as LibraryType];
                  return <Icon className="w-5 h-5 text-primary" />;
                })()}
                {selectedAlbum.name}
              </>
            ) : viewMode === 'upload' ? (
              <>
                <Button variant="ghost" size="sm" onClick={handleBack} className="mr-2">
                  ← Back
                </Button>
                Upload New Item
              </>
            ) : viewMode === 'create-album' ? (
              <>
                <Button variant="ghost" size="sm" onClick={handleBack} className="mr-2">
                  ← Back
                </Button>
                Create New Album
              </>
            ) : (
              <>
                <Folder className="w-5 h-5 text-primary" />
                Design Library
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          {viewMode === 'albums' && (
            <AlbumsView
              renderAlbums={renderAlbums}
              moodboardAlbums={moodboardAlbums}
              favoriteAlbums={favoriteAlbums}
              onAlbumClick={handleAlbumClick}
              onCreateAlbum={() => setViewMode('create-album')}
              onUpload={() => setViewMode('upload')}
              onDeleteAlbum={handleDeleteAlbum}
              loading={loading}
            />
          )}

          {viewMode === 'album-detail' && selectedAlbum && (
            <AlbumDetailView
              album={selectedAlbum}
              items={items.filter(item => item.albumId === selectedAlbum.id)}
              allItems={items.filter(item => 
                item.type === selectedAlbum.type && !item.albumId
              )}
              onUpload={() => setViewMode('upload')}
              onDeleteItem={handleRemoveItemFromAlbum}
              onAddItem={handleAddItemToAlbum}
              onDeleteAlbum={handleDeleteAlbum}
              loading={loading}
            />
          )}

          {viewMode === 'upload' && (
            <UploadDialog
              onUploadComplete={handleUploadComplete}
              onCancel={handleBack}
              albumId={selectedAlbum?.id}
              albumType={selectedAlbum?.type as LibraryType}
            />
          )}

          {viewMode === 'create-album' && (
            <CreateAlbumDialog
              onCreate={handleCreateAlbum}
              onCancel={handleBack}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AlbumsView({
  renderAlbums,
  moodboardAlbums,
  favoriteAlbums,
  onAlbumClick,
  onCreateAlbum,
  onUpload,
  onDeleteAlbum,
  loading,
}: {
  renderAlbums: Album[];
  moodboardAlbums: Album[];
  favoriteAlbums: Album[];
  onAlbumClick: (album: Album) => void;
  onCreateAlbum: () => void;
  onUpload: () => void;
  onDeleteAlbum: (id: number) => void;
  loading: boolean;
}) {
  return (
    <div className="space-y-6 p-2">
      <AlbumSection
        title="My Renders"
        albums={renderAlbums}
        type="render"
        icon={Image}
        onAlbumClick={onAlbumClick}
        onCreateAlbum={onCreateAlbum}
        onDeleteAlbum={onDeleteAlbum}
        loading={loading}
      />
      <AlbumSection
        title="Moodboards"
        albums={moodboardAlbums}
        type="moodboard"
        icon={Grid}
        onAlbumClick={onAlbumClick}
        onCreateAlbum={onCreateAlbum}
        onDeleteAlbum={onDeleteAlbum}
        loading={loading}
      />
      <AlbumSection
        title="Favorites"
        albums={favoriteAlbums}
        type="favorite"
        icon={Heart}
        onAlbumClick={onAlbumClick}
        onCreateAlbum={onCreateAlbum}
        onDeleteAlbum={onDeleteAlbum}
        loading={loading}
      />
      
      <div className="pt-4 border-t">
        <Button onClick={onUpload} className="w-full">
          <Plus className="w-4 h-4 mr-2" />
          Upload New Item (Without Album)
        </Button>
      </div>
    </div>
  );
}

function AlbumSection({
  title,
  albums,
  type,
  icon: Icon,
  onAlbumClick,
  onCreateAlbum,
  onDeleteAlbum,
  loading,
}: {
  title: string;
  albums: Album[];
  type: LibraryType;
  icon: React.ElementType;
  onAlbumClick: (album: Album) => void;
  onCreateAlbum: () => void;
  onDeleteAlbum: (id: number) => void;
  loading: boolean;
}) {
  return (
    <div>
      <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
        <Icon className="w-4 h-4" />
        {title} ({albums.length})
      </h3>
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {albums.map((album, index) => {
            const AlbumIcon = TYPE_ICONS[type];
            return (
              <motion.div
                key={album.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "aspect-square rounded-xl border border-border/50 bg-muted/30",
                  "hover:border-primary/50 transition-all cursor-pointer",
                  "overflow-hidden relative group"
                )}
                onClick={() => onAlbumClick(album)}
              >
                {album.thumbnail ? (
                  <img 
                    src={album.thumbnail} 
                    alt={album.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4">
                    <div className="p-3 rounded-full bg-primary/10">
                      <AlbumIcon className="w-6 h-6 text-primary" />
                    </div>
                    <p className="text-xs text-center text-foreground font-medium line-clamp-2">
                      {album.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {album.itemCount} items
                    </p>
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                  <p className="text-white text-xs font-medium truncate">{album.name}</p>
                  <p className="text-white text-xs opacity-80">{album.itemCount} items</p>
                </div>
              </motion.div>
            );
          })}
          
          {/* Create New Album */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: albums.length * 0.05 }}
            onClick={onCreateAlbum}
            className={cn(
              "aspect-square rounded-xl border border-dashed border-border/50",
              "hover:border-primary/50 transition-all cursor-pointer",
              "flex flex-col items-center justify-center gap-2 p-4"
            )}
          >
            <div className="p-3 rounded-full bg-muted">
              <Plus className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Create Album
            </p>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function AlbumDetailView({
  album,
  items,
  allItems,
  onUpload,
  onDeleteItem,
  onAddItem,
  onDeleteAlbum,
  loading,
}: {
  album: Album;
  items: DesignLibraryItem[];
  allItems: DesignLibraryItem[];
  onUpload: () => void;
  onDeleteItem: (id: string) => void;
  onAddItem: (id: string) => void;
  onDeleteAlbum: (id: number) => void;
  loading: boolean;
}) {
  const [showAddItems, setShowAddItems] = useState(false);
  const Icon = TYPE_ICONS[album.type as LibraryType];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-2">
          <Button onClick={onUpload} size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Upload to Album
          </Button>
          {allItems.length > 0 && (
            <Button 
              onClick={() => setShowAddItems(!showAddItems)} 
              variant="outline" 
              size="sm"
            >
              {showAddItems ? 'Cancel' : 'Add Existing Items'}
            </Button>
          )}
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDeleteAlbum(album.id)}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Album
        </Button>
      </div>

      {showAddItems && allItems.length > 0 && (
        <div className="mb-6 p-4 border rounded-lg bg-muted/30">
          <h4 className="text-sm font-medium mb-3">Add Items to Album</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {allItems.map((item) => (
              <div
                key={item.id}
                className="aspect-square rounded-xl overflow-hidden border border-border/50 relative group"
              >
                {item.thumbnail ? (
                  <img 
                    src={item.thumbnail} 
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted">
                    <Icon className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <Button
                    size="sm"
                    onClick={() => {
                      onAddItem(item.id);
                      setShowAddItems(false);
                    }}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="p-4 rounded-full bg-muted mb-4">
            <Icon className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground mb-4">No items in this album yet</p>
          <Button onClick={onUpload}>
            <Upload className="w-4 h-4 mr-2" />
            Upload Item
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="aspect-square rounded-xl overflow-hidden border border-border/50 relative group"
            >
              {item.thumbnail ? (
                <img 
                  src={item.thumbnail} 
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-muted">
                  <Icon className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                <p className="text-white text-xs font-medium truncate">{item.title}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function UploadDialog({
  onUploadComplete,
  onCancel,
  albumId,
  albumType,
}: {
  onUploadComplete: () => void;
  onCancel: () => void;
  albumId?: number;
  albumType?: LibraryType;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<LibraryType>(albumType || 'render');
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(selectedFile.type)) {
        toast({
          title: 'Invalid file type',
          description: 'Please select an image file (JPEG, PNG, GIF, or WebP)',
          variant: 'destructive',
        });
        return;
      }

      if (selectedFile.size > 10 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Maximum file size is 10MB',
          variant: 'destructive',
        });
        return;
      }

      setFile(selectedFile);
      if (!title) {
        setTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleUpload = async () => {
    if (!file || !title.trim()) {
      toast({
        title: 'Missing information',
        description: 'Please select a file and enter a title',
        variant: 'destructive',
      });
      return;
    }

    const token = Token.get();
    if (!token) {
      toast({
        title: 'Error',
        description: 'Not authenticated',
        variant: 'destructive',
      });
      return;
    }

    try {
      setUploading(true);
      await LibraryAPI.upload(file, title.trim(), type, token, albumId);
      toast({
        title: 'Success',
        description: 'Item uploaded successfully',
      });
      onUploadComplete();
    } catch (err: any) {
      console.error('Error uploading item:', err);
      toast({
        title: 'Error',
        description: err.message || 'Failed to upload item',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="file">Image File</Label>
        <Input
          id="file"
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
        />
        {file && (
          <p className="text-xs text-muted-foreground">
            Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter item title"
          disabled={uploading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Type</Label>
        <Select value={type} onValueChange={(v) => setType(v as LibraryType)} disabled={uploading || !!albumType}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="render">My Renders</SelectItem>
            <SelectItem value="moodboard">Moodboards</SelectItem>
            <SelectItem value="favorite">Favorites</SelectItem>
          </SelectContent>
        </Select>
        {albumType && (
          <p className="text-xs text-muted-foreground">
            Type is set to match the album type
          </p>
        )}
      </div>

      {file && (
        <div className="space-y-2">
          <Label>Preview</Label>
          <div className="aspect-[4/3] max-h-72 w-full rounded-xl overflow-hidden border border-border/50 bg-muted/30">
            <img
              src={URL.createObjectURL(file)}
              alt="Preview"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      )}

      <div className="flex gap-2 pt-4">
        <Button
          onClick={handleUpload}
          disabled={!file || !title.trim() || uploading}
          className="flex-1"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </>
          )}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={uploading}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

function CreateAlbumDialog({
  onCreate,
  onCancel,
}: {
  onCreate: (name: string, type: LibraryType) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState<LibraryType>('render');
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      return;
    }
    setCreating(true);
    await onCreate(name.trim(), type);
    setCreating(false);
    setName('');
  };

  return (
    <div className="p-4 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="album-name">Album Name</Label>
        <Input
          id="album-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter album name"
          disabled={creating}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="album-type">Type</Label>
        <Select value={type} onValueChange={(v) => setType(v as LibraryType)} disabled={creating}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="render">My Renders</SelectItem>
            <SelectItem value="moodboard">Moodboards</SelectItem>
            <SelectItem value="favorite">Favorites</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2 pt-4">
        <Button
          onClick={handleCreate}
          disabled={!name.trim() || creating}
          className="flex-1"
        >
          {creating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 mr-2" />
              Create Album
            </>
          )}
        </Button>
        <Button variant="outline" onClick={onCancel} disabled={creating}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
