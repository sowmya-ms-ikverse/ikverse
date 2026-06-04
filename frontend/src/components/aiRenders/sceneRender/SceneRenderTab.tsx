import { useEffect, useRef, useState } from 'react';
import { Upload, Plus, Trash2, Loader2, Sparkles, Download, ZoomIn, AlertTriangle, Image as ImageIcon, X, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useAiCredits } from '@/hooks/useAiCredits';
import { cn } from '@/lib/utils';

type FillMode = 'tint' | 'texture' | 'preserve';
type SceneTag = {
  id: string;
  scene_id: string;
  label: string;
  bbox: any;
  reference_image_url: string | null;
  swatch_image_url: string | null;
  mask_image_url: string | null;
  color_hex: string | null;
  fill_mode: FillMode;
  note: string | null;
  display_order: number;
};
type SceneProject = {
  id: string;
  title: string;
  scene_image_url: string;
  skp_file_url: string | null;
};
type SceneView = {
  id: string;
  scene_id: string;
  image_url: string;
  view_label: string;
  display_order: number;
};
type SceneRender = {
  id: string;
  prompt: string;
  style: string | null;
  lighting: string | null;
  result_image_url: string;
  resolution: string;
  upscaled: boolean;
  created_at: string;
};

const LIGHTING_OPTIONS = [
  { value: 'daylight', label: 'Daylight', frag: 'bright midday daylight, balanced shadows, 5500K' },
  { value: 'evening', label: 'Evening', frag: 'warm golden-hour, 3200K, soft long shadows' },
  { value: 'night', label: 'Night', frag: 'night scene with cosy lamps, layered cove lighting' },
  { value: 'natural', label: 'Natural', frag: 'soft diffused daylight, even ambient occlusion' },
  { value: 'indoor', label: 'Indoor', frag: 'balanced indoor 3000K downlights and accent spots' },
];

function buildAutoPrompt(values: string[], n: number) {
  const lights = LIGHTING_OPTIONS.filter((l) => values.includes(l.value));
  const lightingText = lights.length ? lights.map((l) => l.frag).join('; ') : 'realistic balanced lighting';
  return [
    'Photoreal interior render, V-Ray quality, physically based materials, accurate reflections, 35mm lens. Preserve scene geometry and camera angle exactly.',
    `Lighting: ${lightingText}.`,
    n > 0 ? 'Apply tagged colours and materials precisely on their tagged units; preserve hardware, glass and lights untouched.' : '',
    'Sharp focus, magazine-quality exposure.',
  ].filter(Boolean).join(' ');
}

async function getSignedUrl(path: string): Promise<string> {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  const { data } = await supabase.storage.from('ai-renders').createSignedUrl(path, 3600);
  return data?.signedUrl || '';
}

export function SceneRenderTab() {
  const { user, getToken } = useAuth();
  const { credits, refresh: refreshCredits } = useAiCredits();
  const { toast } = useToast();

  const [scene, setScene] = useState<SceneProject | null>(null);
  const [sceneSignedUrl, setSceneSignedUrl] = useState<string>('');
  const [tags, setTags] = useState<SceneTag[]>([]);
  const [maskUrls, setMaskUrls] = useState<Record<string, string>>({});
  const [views, setViews] = useState<SceneView[]>([]);
  const [viewUrls, setViewUrls] = useState<Record<string, string>>({});
  const [renders, setRenders] = useState<SceneRender[]>([]);
  const [renderUrls, setRenderUrls] = useState<Record<string, string>>({});

  const [lightingModes, setLightingModes] = useState<string[]>(['daylight']);
  const [prompt, setPrompt] = useState(() => buildAutoPrompt(['daylight'], 0));
  const [promptDirty, setPromptDirty] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [segmenting, setSegmenting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [upscalingId, setUpscalingId] = useState<string | null>(null);
  const [addingView, setAddingView] = useState(false);
  const viewFileRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      const { data } = await supabase
        .from('ai_scene_projects')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) await loadScene(data as SceneProject);
    })();
    // eslint-disable-next-line
  }, [user?.id]);

  async function loadScene(s: SceneProject) {
    setScene(s);
    setSceneSignedUrl(await getSignedUrl(s.scene_image_url));
    const [{ data: t }, { data: r }, { data: v }] = await Promise.all([
      supabase.from('ai_scene_tags').select('*').eq('scene_id', s.id).order('display_order'),
      supabase.from('ai_scene_renders').select('*').eq('scene_id', s.id).order('created_at', { ascending: false }),
      supabase.from('ai_scene_views').select('*').eq('scene_id', s.id).order('display_order'),
    ]);
    const tagList = (t || []) as unknown as SceneTag[];
    setTags(tagList);
    const m: Record<string, string> = {};
    await Promise.all(tagList.map(async (tg) => {
      if (tg.mask_image_url) m[tg.id] = await getSignedUrl(tg.mask_image_url);
    }));
    setMaskUrls(m);

    const viewList = (v || []) as SceneView[];
    setViews(viewList);
    const vu: Record<string, string> = {};
    await Promise.all(viewList.map(async (vv) => { vu[vv.id] = await getSignedUrl(vv.image_url); }));
    setViewUrls(vu);

    const rendersList = (r || []) as SceneRender[];
    setRenders(rendersList);
    const urls: Record<string, string> = {};
    await Promise.all(rendersList.map(async (rr) => {
      urls[rr.id] = await getSignedUrl(rr.result_image_url);
    }));
    setRenderUrls(urls);
  }

  async function handleSceneUpload(file: File, skpFile: File | null) {
    if (!user?.id) return;
    setUploading(true);
    try {
      const sceneId = crypto.randomUUID();
      const ext = file.name.split('.').pop() || 'png';
      const path = `scenes/${user.id}/${sceneId}/scene.${ext}`;
      const { error: upErr } = await supabase.storage.from('ai-renders').upload(path, file, { upsert: false, contentType: file.type });
      if (upErr) throw upErr;

      let skpPath: string | null = null;
      if (skpFile) {
        skpPath = `scenes/${user.id}/${sceneId}/source.skp`;
        await supabase.storage.from('ai-renders').upload(skpPath, skpFile, { upsert: false });
      }

      const { data, error } = await supabase
        .from('ai_scene_projects')
        .insert({
          id: sceneId,
          user_id: user.id,
          title: file.name.replace(/\.[^.]+$/, ''),
          scene_image_url: path,
          skp_file_url: skpPath,
        })
        .select()
        .single();
      if (error) throw error;
      await loadScene(data as SceneProject);
      toast({ title: 'Scene uploaded', description: 'Click "Auto-detect units" to extract surfaces.' });
    } catch (e: any) {
      toast({ title: 'Upload failed', description: e.message, variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  }

  async function handleAutoDetect() {
    if (!scene) return;
    if (views.length === 0 && tags.length > 0) {
      if (!confirm('This will replace AI-detected tags with a fresh scan. Continue?')) return;
    }
    setSegmenting(true);
    try {
      const response = await authenticatedFetch('/api/ai-renders/segment-scene', {
        method: 'POST',
        body: JSON.stringify({ sceneId: scene.id }),
      });
      if (!response.ok) throw new Error('Failed to segment scene');
      const data = await response.json();
      if (data?.error) throw new Error(data.error);
      toast({ title: `Detected ${data.count} units`, description: 'Review colours and fill modes below.' });
      await loadScene(scene);
    } catch (e: any) {
      toast({ title: 'Auto-detect failed', description: e.message, variant: 'destructive' });
    } finally {
      setSegmenting(false);
    }
  }

  async function uploadView(file: File) {
    if (!scene || !user?.id) return;
    if (views.length >= 3) {
      toast({ title: 'Limit reached', description: 'Up to 3 secondary views.', variant: 'destructive' });
      return;
    }
    setAddingView(true);
    try {
      const id = crypto.randomUUID();
      const ext = file.name.split('.').pop() || 'png';
      const path = `scenes/${user.id}/${scene.id}/views/${id}.${ext}`;
      const { error: upErr } = await supabase.storage.from('ai-renders').upload(path, file, { contentType: file.type });
      if (upErr) throw upErr;
      const { error } = await supabase.from('ai_scene_views').insert({
        id,
        scene_id: scene.id,
        image_url: path,
        view_label: `Angle ${views.length + 1}`,
        display_order: views.length,
      });
      if (error) throw error;
      await loadScene(scene);
    } catch (e: any) {
      toast({ title: 'View upload failed', description: e.message, variant: 'destructive' });
    } finally {
      setAddingView(false);
    }
  }

  async function deleteView(v: SceneView) {
    await supabase.storage.from('ai-renders').remove([v.image_url]);
    await supabase.from('ai_scene_views').delete().eq('id', v.id);
    setViews(views.filter((x) => x.id !== v.id));
  }

  async function updateTag(id: string, patch: Partial<SceneTag>) {
    setTags(tags.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    await supabase.from('ai_scene_tags').update(patch as any).eq('id', id);
  }

  async function deleteTag(id: string) {
    const t = tags.find((x) => x.id === id);
    if (t?.mask_image_url) await supabase.storage.from('ai-renders').remove([t.mask_image_url]);
    await supabase.from('ai_scene_tags').delete().eq('id', id);
    setTags(tags.filter((x) => x.id !== id));
  }

  async function handleGenerate() {
    if (!scene || !prompt.trim()) {
      toast({ title: 'Add a prompt first', variant: 'destructive' });
      return;
    }
    setGenerating(true);
    try {
      const response = await authenticatedFetch('/api/ai-renders/generate-scene-render', {
        method: 'POST',
        body: JSON.stringify({ sceneId: scene.id, prompt, lighting: lightingModes.join(',') }),
      });
      if (!response.ok) throw new Error('Failed to generate render');
      const data = await response.json();
      if (data?.error) throw new Error(data.error);
      toast({ title: 'Render ready' });
      await loadScene(scene);
      await refreshCredits();
    } catch (e: any) {
      toast({ title: 'Render failed', description: e.message, variant: 'destructive' });
    } finally {
      setGenerating(false);
    }
  }

  async function handleUpscale(renderId: string) {
    setUpscalingId(renderId);
    try {
      const response = await authenticatedFetch('/api/ai-renders/upscale-scene-render', {
        method: 'POST',
        body: JSON.stringify({ renderId }),
      });
      if (!response.ok) throw new Error('Failed to upscale');
      const data = await response.json();
      if (data?.error) throw new Error(data.error);
      toast({ title: 'Upscaled to 2K' });
      if (scene) await loadScene(scene);
      await refreshCredits();
    } catch (e: any) {
      toast({ title: 'Upscale failed', description: e.message, variant: 'destructive' });
    } finally {
      setUpscalingId(null);
    }
  }

  function startNewScene() {
    setScene(null);
    setSceneSignedUrl('');
    setTags([]);
    setMaskUrls({});
    setViews([]);
    setViewUrls({});
    setRenders([]);
    setRenderUrls({});
  }

  async function deleteRender(r: SceneRender) {
    if (!confirm('Delete this render?')) return;
    try {
      await supabase.storage.from('ai-renders').remove([r.result_image_url]);
      await supabase.from('ai_scene_renders').delete().eq('id', r.id);
      setRenders((rs) => rs.filter((x) => x.id !== r.id));
    } catch (e: any) {
      toast({ title: 'Failed to delete', description: e.message, variant: 'destructive' });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 p-3 rounded-lg border border-amber-500/30 bg-amber-500/5">
        <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
        <div className="text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">Multi-view geometry-locked render (Beta).</span>{' '}
          Upload 1–4 SketchUp angles. Auto-detect units, lock colours per surface — handles, glass and cove lights are preserved. Renders use a deterministic colour composite plus a Gemini enhance pass.
        </div>
      </div>

      {!scene ? (
        <UploadCard onUpload={handleSceneUpload} uploading={uploading} />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">{scene.title}</h3>
              <p className="text-xs text-muted-foreground">{tags.length} unit{tags.length === 1 ? '' : 's'} · {views.length} extra view{views.length === 1 ? '' : 's'}</p>
            </div>
            <Button variant="outline" size="sm" onClick={startNewScene}>
              <Plus className="w-4 h-4 mr-2" />New Scene
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Primary view + secondary views */}
            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-muted-foreground">Primary view</p>
                    <Button size="sm" onClick={handleAutoDetect} disabled={segmenting}>
                      {segmenting ? <Loader2 className="w-3 h-3 mr-2 animate-spin" /> : <Wand2 className="w-3 h-3 mr-2" />}
                      Auto-detect units
                    </Button>
                  </div>
                  {sceneSignedUrl && (
                    <img src={sceneSignedUrl} alt="Scene" className="w-full h-auto rounded border border-border" />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">Secondary views ({views.length}/3)</p>
                      <p className="text-[11px] text-muted-foreground">Optional. Upload other camera angles of the same room to give the AI better geometry context.</p>
                    </div>
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      ref={viewFileRef}
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadView(f);
                        if (viewFileRef.current) viewFileRef.current.value = '';
                      }}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={addingView || views.length >= 3}
                      onClick={() => viewFileRef.current?.click()}
                    >
                      {addingView ? <Loader2 className="w-3 h-3 mr-2 animate-spin" /> : <Plus className="w-3 h-3 mr-2" />}
                      Add view
                    </Button>
                  </div>
                  {views.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      {views.map((v) => (
                        <div key={v.id} className="relative group">
                          {viewUrls[v.id] && (
                            <img src={viewUrls[v.id]} alt={v.view_label} className="w-full aspect-video object-cover rounded border border-border" />
                          )}
                          <Button
                            variant="destructive"
                            size="icon"
                            className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100"
                            onClick={() => deleteView(v)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                          <p className="text-[10px] text-muted-foreground mt-1 truncate">{v.view_label}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right: Render controls */}
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4 space-y-3">
                  <p className="text-sm font-semibold">Render</p>
                  <div>
                    <Label className="text-xs mb-2 block">Lighting (multi-select)</Label>
                    <div className="flex flex-wrap gap-2">
                      {LIGHTING_OPTIONS.map((o) => {
                        const active = lightingModes.includes(o.value);
                        return (
                          <button
                            type="button"
                            key={o.value}
                            onClick={() => {
                              const next = active ? lightingModes.filter((v) => v !== o.value) : [...lightingModes, o.value];
                              setLightingModes(next);
                              if (!promptDirty) setPrompt(buildAutoPrompt(next, tags.length));
                            }}
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border transition',
                              active ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border hover:border-primary/50',
                            )}
                          >
                            {o.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <Label className="text-xs">Prompt (auto-generated)</Label>
                      <Button
                        type="button" variant="ghost" size="sm" className="h-6 text-[10px]"
                        onClick={() => { setPrompt(buildAutoPrompt(lightingModes, tags.length)); setPromptDirty(false); }}
                      >Regenerate</Button>
                    </div>
                    <Textarea rows={5} value={prompt} onChange={(e) => { setPrompt(e.target.value); setPromptDirty(true); }} />
                  </div>
                  <Button className="w-full" onClick={handleGenerate} disabled={generating || credits < 1}>
                    {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                    Render (1 credit)
                  </Button>
                  <p className="text-[10px] text-muted-foreground text-center">Geometry locked. Tagged colours composited first, then enhanced.</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Detected units */}
          {tags.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Detected units ({tags.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {tags.map((t, i) => (
                  <Card key={t.id}>
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="relative w-12 h-12 rounded border border-border overflow-hidden bg-muted shrink-0">
                          {sceneSignedUrl && (
                            <img src={sceneSignedUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-50" />
                          )}
                          {maskUrls[t.id] && (
                            <img src={maskUrls[t.id]} alt="" className="absolute inset-0 w-full h-full object-cover mix-blend-screen opacity-90" style={{ filter: t.color_hex ? `drop-shadow(0 0 0 ${t.color_hex})` : undefined }} />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <Input
                            value={t.label}
                            onChange={(e) => updateTag(t.id, { label: e.target.value })}
                            className="h-7 text-xs font-medium"
                          />
                          <p className="text-[10px] text-muted-foreground mt-0.5">#{i + 1}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => deleteTag(t.id)}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={t.color_hex || '#888888'}
                          onChange={(e) => updateTag(t.id, { color_hex: e.target.value })}
                          disabled={t.fill_mode === 'preserve'}
                          className="h-8 w-10 rounded border border-input bg-background cursor-pointer disabled:opacity-40"
                        />
                        <Input
                          value={t.color_hex || ''}
                          onChange={(e) => updateTag(t.id, { color_hex: e.target.value })}
                          disabled={t.fill_mode === 'preserve'}
                          className="font-mono text-[10px] h-8"
                          maxLength={7}
                        />
                      </div>
                      <div className="flex gap-1">
                        {(['tint', 'texture', 'preserve'] as FillMode[]).map((m) => (
                          <button
                            key={m}
                            onClick={() => updateTag(t.id, { fill_mode: m })}
                            className={cn(
                              'flex-1 text-[10px] py-1 rounded border transition',
                              t.fill_mode === m ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border hover:border-primary/50',
                            )}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Renders gallery */}
          {renders.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3">Renders</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {renders.map((r) => (
                  <Card key={r.id} className="overflow-hidden">
                    {renderUrls[r.id] && (
                      <img src={renderUrls[r.id]} alt="Render" className="w-full aspect-video object-cover" />
                    )}
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px]">{r.resolution}px</Badge>
                        {r.upscaled && <Badge className="text-[10px]">2K</Badge>}
                        <span className="text-[10px] text-muted-foreground ml-auto">{new Date(r.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{r.prompt}</p>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="flex-1" asChild>
                          <a href={renderUrls[r.id]} download={`scene-render-${r.id}.png`} target="_blank" rel="noreferrer">
                            <Download className="w-3 h-3 mr-1" />Download
                          </a>
                        </Button>
                        {!r.upscaled && (
                          <Button size="sm" variant="outline" onClick={() => handleUpscale(r.id)} disabled={upscalingId === r.id || credits < 1}>
                            {upscalingId === r.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <ZoomIn className="w-3 h-3" />}
                            <span className="ml-1">2K (+1)</span>
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => deleteRender(r)} title="Delete">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function UploadCard({ onUpload, uploading }: { onUpload: (file: File, skpFile: File | null) => void; uploading: boolean }) {
  const [sceneFile, setSceneFile] = useState<File | null>(null);
  const [skpFile, setSkpFile] = useState<File | null>(null);
  return (
    <Card>
      <CardContent className="p-8">
        <div className="text-center space-y-4 mb-6">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <Upload className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">Upload your primary SketchUp angle</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Export a viewport screenshot (PNG/JPG). After upload, you can attach up to 3 more angles for context. The .skp file is optional and stored as archive only.
            </p>
          </div>
        </div>
        <div className="space-y-3 max-w-md mx-auto">
          <div>
            <Label className="text-xs">Primary view (required, PNG/JPG, ≤10MB)</Label>
            <Input type="file" accept="image/png,image/jpeg" onChange={(e) => setSceneFile(e.target.files?.[0] || null)} />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">SketchUp file (.skp) — optional, archival only</Label>
            <Input type="file" accept=".skp" onChange={(e) => setSkpFile(e.target.files?.[0] || null)} />
          </div>
          <Button className="w-full" disabled={!sceneFile || uploading} onClick={() => sceneFile && onUpload(sceneFile, skpFile)}>
            {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            Upload Scene
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
