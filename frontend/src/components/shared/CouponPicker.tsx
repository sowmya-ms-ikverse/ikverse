// Reusable coupon picker.
// Lists active promo codes from marketing's Promo Engine that apply to the
// current checkout's service AND the current user's role audience, then lets
// the user apply / remove one. Auto-applies on selection and exposes the
// resulting discount via onChange.
import { useEffect, useMemo, useState } from 'react';
import { Tag, Check, X, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export interface PromoCode {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_value: number | null;
  max_discount_amount: number | null;
  /** Audience: 'all' | 'homeowner' | 'designer' | 'factory' or comma-list. */
  applicable_to: string;
  /** Service labels e.g. ["AI Credits","Shop"]. Empty = all services. */
  applicable_services: string[] | null;
  expires_at: string | null;
}

export interface AppliedCoupon {
  promo: PromoCode;
  discount: number; // INR amount
}

interface Props {
  /** Pre-discount subtotal. Used to compute discount + min_order checks. */
  subtotal: number;
  /** Internal source key from the checkout (e.g. "ai_credits"). Mapped to a service label below. */
  serviceKey?: string;
  /** Current user's app role (homeowner / designer / factory / staff role). */
  userRole?: string;
  applied: AppliedCoupon | null;
  onChange: (next: AppliedCoupon | null) => void;
}

// Map InvoiceCheckoutDialog source_type → Promo Engine service label.
const SERVICE_LABEL_MAP: Record<string, string[]> = {
  ai_credits: ['AI Credits'],
  ik_coins: ['IK Coins'],
  shop_order: ['Shop'],
  shop: ['Shop'],
  store_order: ['Shop'],
  lead_purchase: ['IK Coins'],
  consultation: ['Design Consultation'],
  vastu: ['Vastu Consultation'],
  design_consultation: ['Design Consultation'],
  vastu_consultation: ['Vastu Consultation'],
  project: ['Interior Project'],
  project_milestone: ['Interior Project'],
  booking: ['Design Consultation', 'Vastu Consultation'],
};

function serviceLabelsFor(key?: string): string[] {
  if (!key) return [];
  return SERVICE_LABEL_MAP[key] || [];
}

function computeDiscount(promo: PromoCode, subtotal: number): number {
  if (promo.discount_type === 'percentage') {
    let d = (subtotal * Number(promo.discount_value)) / 100;
    if (promo.max_discount_amount) d = Math.min(d, Number(promo.max_discount_amount));
    return Math.round(d);
  }
  return Math.round(Math.min(Number(promo.discount_value), subtotal));
}

function audienceMatches(applicable_to: string, userRole?: string): boolean {
  if (!applicable_to || applicable_to === 'all') return true;
  if (!userRole) return true; // unknown role → don't hide; let user try
  const list = applicable_to.split(',').map((s) => s.trim().toLowerCase());
  return list.includes(userRole.toLowerCase());
}

function serviceMatches(applicable_services: string[] | null, serviceLabels: string[]): boolean {
  // Empty/null = applies to all services.
  if (!applicable_services || applicable_services.length === 0) return true;
  if (serviceLabels.length === 0) return true; // unknown service key → show
  const norm = (s: string) => s.trim().toLowerCase();
  const allowed = applicable_services.map(norm);
  return serviceLabels.some((l) => allowed.includes(norm(l)));
}

export function CouponPicker({ subtotal, serviceKey, userRole, applied, onChange }: Props) {
  const { toast } = useToast();
  const [allPromos, setAllPromos] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(false);
  const [manual, setManual] = useState('');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('promo_codes')
        .select('id, code, description, discount_type, discount_value, min_order_value, max_discount_amount, applicable_to, applicable_services, expires_at, starts_at')
        .eq('is_active', true)
        .order('discount_value', { ascending: false });
      if (cancelled) return;
      setLoading(false);
      if (error) { console.error('promo load', error); return; }
      const now = Date.now();
      const live = ((data || []) as any[]).filter((p) => {
        if (p.expires_at && new Date(p.expires_at).getTime() < now) return false;
        if (p.starts_at && new Date(p.starts_at).getTime() > now) return false;
        return true;
      });
      setAllPromos(live as PromoCode[]);
    })();
    return () => { cancelled = true; };
  }, []);

  const serviceLabels = useMemo(() => serviceLabelsFor(serviceKey), [serviceKey]);

  const promos = useMemo(
    () => allPromos.filter((p) =>
      audienceMatches(p.applicable_to, userRole) &&
      serviceMatches(p.applicable_services, serviceLabels)
    ),
    [allPromos, userRole, serviceLabels],
  );

  // Re-validate / re-compute when subtotal changes for an already-applied coupon.
  useEffect(() => {
    if (!applied) return;
    if (applied.promo.min_order_value && subtotal < Number(applied.promo.min_order_value)) {
      onChange(null);
      toast({ title: 'Coupon removed', description: 'Order no longer meets minimum value.' });
      return;
    }
    const d = computeDiscount(applied.promo, subtotal);
    if (d !== applied.discount) onChange({ promo: applied.promo, discount: d });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const apply = (promo: PromoCode) => {
    if (promo.min_order_value && subtotal < Number(promo.min_order_value)) {
      toast({
        title: 'Minimum order not met',
        description: `Add ₹${(Number(promo.min_order_value) - subtotal).toLocaleString('en-IN')} more to use ${promo.code}.`,
        variant: 'destructive',
      });
      return;
    }
    const d = computeDiscount(promo, subtotal);
    onChange({ promo, discount: d });
    toast({ title: 'Coupon applied', description: `${promo.code} — you saved ₹${d.toLocaleString('en-IN')}` });
  };

  const applyManual = () => {
    const code = manual.trim().toUpperCase();
    if (!code) return;
    // Search across ALL live promos (not just filtered) so a typed valid code
    // for the wrong audience/service shows a clear error rather than "invalid".
    const match = allPromos.find((p) => p.code.toUpperCase() === code);
    if (!match) {
      toast({ title: 'Invalid coupon', description: 'No active coupon matches that code.', variant: 'destructive' });
      return;
    }
    if (!audienceMatches(match.applicable_to, userRole)) {
      toast({ title: 'Coupon not applicable', description: 'This coupon is for a different user type.', variant: 'destructive' });
      return;
    }
    if (!serviceMatches(match.applicable_services, serviceLabels)) {
      toast({ title: 'Coupon not applicable', description: 'This coupon does not apply to this purchase.', variant: 'destructive' });
      return;
    }
    apply(match);
    setManual('');
  };

  const visiblePromos = useMemo(() => (showAll ? promos : promos.slice(0, 3)), [promos, showAll]);

  return (
    <div className="rounded-lg border border-border/50 bg-muted/20 p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Tag className="w-4 h-4 text-primary" />
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Apply coupon</div>
      </div>

      {applied ? (
        <div className="flex items-center justify-between rounded-md border border-primary/40 bg-primary/5 p-3">
          <div className="flex items-center gap-2 min-w-0">
            <Check className="w-4 h-4 text-primary shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{applied.promo.code} applied</div>
              <div className="text-xs text-muted-foreground truncate">
                You saved ₹{applied.discount.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onChange(null)} aria-label="Remove coupon">
            <X className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        <div className="flex gap-2">
          <Input
            placeholder="Enter coupon code"
            value={manual}
            onChange={(e) => setManual(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), applyManual())}
            className="h-9"
          />
          <Button type="button" size="sm" variant="secondary" onClick={applyManual} disabled={!manual.trim()}>
            Apply
          </Button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="w-3 h-3 animate-spin" /> Loading available coupons…
        </div>
      ) : promos.length === 0 ? (
        <div className="text-xs text-muted-foreground">No coupons available for this purchase.</div>
      ) : (
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">Available coupons</div>
          <div className="space-y-2">
            {visiblePromos.map((p) => {
              const isApplied = applied?.promo.id === p.id;
              const eligible = !p.min_order_value || subtotal >= Number(p.min_order_value);
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => !isApplied && eligible && apply(p)}
                  disabled={isApplied || !eligible}
                  className={`w-full text-left rounded-md border p-3 transition ${
                    isApplied
                      ? 'border-primary/40 bg-primary/5 cursor-default'
                      : eligible
                      ? 'border-border hover:border-primary/40 hover:bg-muted/40'
                      : 'border-border opacity-60 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Badge variant="outline" className="font-mono text-xs">{p.code}</Badge>
                      <span className="text-xs font-medium">
                        {p.discount_type === 'percentage'
                          ? `${p.discount_value}% off`
                          : `₹${Number(p.discount_value).toLocaleString('en-IN')} off`}
                      </span>
                    </div>
                    {isApplied && <Check className="w-4 h-4 text-primary" />}
                  </div>
                  {p.description && (
                    <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.description}</div>
                  )}
                  {p.min_order_value && (
                    <div className="text-[11px] text-muted-foreground mt-1">
                      Min order ₹{Number(p.min_order_value).toLocaleString('en-IN')}
                      {!eligible && ' — not yet eligible'}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          {promos.length > 3 && (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="h-auto p-0 text-xs"
              onClick={() => setShowAll((s) => !s)}
            >
              {showAll ? 'Show fewer' : `Show all ${promos.length} coupons`}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
