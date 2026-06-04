// Reusable invoice-checkout dialog.
// Any payment surface in the app pops this open with line items + source info.
// Collects customer + billing/shipping details, calls raiseInvoice (which generates
// the invoice, uploads the PDF, and emails the receipt), and fires onSuccess.
import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { downloadInvoicePdf } from '@/lib/invoicePdf';
import { raiseInvoice, type RaiseInvoiceLineItem, type RaiseInvoiceSourceType } from '@/lib/raiseInvoice';
import { razorpayCheckout } from '@/lib/razorpayCheckout';
import type { InvoiceAddress, InvoiceRecord } from '@/types/invoice';
import { CouponPicker, type AppliedCoupon } from '@/components/shared/CouponPicker';

const STATE_CODES: Record<string, string> = {
  'Andhra Pradesh': '37', 'Assam': '18', 'Bihar': '10', 'Chhattisgarh': '22',
  'Delhi': '07', 'Goa': '30', 'Gujarat': '24', 'Haryana': '06',
  'Himachal Pradesh': '02', 'Jharkhand': '20', 'Karnataka': '29', 'Kerala': '32',
  'Madhya Pradesh': '23', 'Maharashtra': '27', 'Odisha': '21', 'Punjab': '03',
  'Rajasthan': '08', 'Tamil Nadu': '33', 'Telangana': '36', 'Uttar Pradesh': '09',
  'Uttarakhand': '05', 'West Bengal': '19',
};

const empty: InvoiceAddress = { line1: '', line2: '', city: '', state: '', state_code: '', pincode: '', country: 'India' };

export interface InvoiceCheckoutProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title?: string;
  ctaLabel?: string;
  source_type: RaiseInvoiceSourceType;
  source_id?: string;
  source_metadata?: Record<string, unknown>;
  /** When set, invoice is issued by the company (tenant). Otherwise Sohyasa is the seller. */
  seller_company_id?: string | null;
  line_items: RaiseInvoiceLineItem[];
  /** Hide shipping section (e.g. for credit/coin purchases that have nothing to ship). */
  hideShipping?: boolean;
  /** Default name/email/phone to pre-fill (otherwise pulled from auth user). */
  defaults?: { name?: string; email?: string; phone?: string };
  notes?: string;
  /** Promo-engine service key to filter coupons (e.g. "ai_credits", "shop", "leads"). Defaults to source_type. */
  couponServiceKey?: string;
  /** Hide the coupon section entirely if needed. */
  hideCoupon?: boolean;
  onSuccess?: (invoice: InvoiceRecord) => void;
}

export function InvoiceCheckoutDialog({
  open, onOpenChange,
  title = 'Checkout', ctaLabel = 'Pay & generate invoice',
  source_type, source_id, source_metadata, seller_company_id,
  line_items, hideShipping = false, defaults, notes,
  couponServiceKey, hideCoupon = false,
  onSuccess,
}: InvoiceCheckoutProps) {
  const { user, profile, role } = useAuth();
  const { toast } = useToast();
  const [billing, setBilling] = useState<InvoiceAddress>(empty);
  const [shipping, setShipping] = useState<InvoiceAddress>(empty);
  const [sameAsBilling, setSameAsBilling] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gstin, setGstin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [coupon, setCoupon] = useState<AppliedCoupon | null>(null);

  useEffect(() => {
    if (!open) return;
    // Best-available defaults: explicit prop > profiles row > auth user_metadata > email.
    const meta: any = user?.user_metadata || {};
    const fullFromProfile = profile
      ? [profile.first_name, profile.last_name].filter(Boolean).join(' ').trim()
      : '';
    const fullFromMeta = meta.full_name
      || [meta.first_name, meta.last_name].filter(Boolean).join(' ').trim()
      || meta.name
      || '';
    const phoneFromProfile = profile?.mobile_number
      ? `${profile.mobile_country_code || ''}${profile.mobile_number}`.trim()
      : '';
    const phoneFromMeta = meta.mobile_number
      ? `${meta.mobile_country_code || ''}${meta.mobile_number}`.trim()
      : '';

    setName(defaults?.name || fullFromProfile || fullFromMeta || '');
    setEmail(defaults?.email || (profile as any)?.email || user?.email || '');
    setPhone(defaults?.phone || phoneFromProfile || phoneFromMeta || '');
    setCoupon(null);
  }, [open, user, profile, defaults]);

  const subtotal = line_items.reduce((s, li) => s + li.qty * li.unit_price, 0);
  const couponDiscount = coupon?.discount || 0;

  // Distribute the coupon discount proportionally across line items so GST math stays correct.
  const adjustedItems: RaiseInvoiceLineItem[] = line_items.map((li) => {
    const lineGross = li.qty * li.unit_price;
    const share = subtotal > 0 ? (lineGross / subtotal) * couponDiscount : 0;
    return { ...li, discount_amount: (li.discount_amount || 0) + share };
  });

  const total = adjustedItems.reduce((s, li) => {
    const taxable = li.qty * li.unit_price - (li.discount_amount || 0);
    return s + taxable + taxable * (li.tax_rate / 100);
  }, 0);

  const updateBilling = (patch: Partial<InvoiceAddress>) => {
    const next = { ...billing, ...patch };
    if (patch.state) next.state_code = STATE_CODES[patch.state] || '';
    setBilling(next);
    if (sameAsBilling) setShipping(next);
  };

  const updateShipping = (patch: Partial<InvoiceAddress>) => {
    const next = { ...shipping, ...patch };
    if (patch.state) next.state_code = STATE_CODES[patch.state] || '';
    setShipping(next);
  };

  const validate = () => {
    if (!user) { toast({ title: 'Please sign in to checkout', variant: 'destructive' }); return false; }
    if (!name || !email || !phone) { toast({ title: 'Fill name, email & phone', variant: 'destructive' }); return false; }
    const reqd: (keyof InvoiceAddress)[] = ['line1', 'city', 'state', 'pincode'];
    for (const k of reqd) if (!billing[k]) { toast({ title: `Billing ${k} is required`, variant: 'destructive' }); return false; }
    if (!hideShipping && !sameAsBilling) for (const k of reqd) if (!shipping[k]) { toast({ title: `Shipping ${k} is required`, variant: 'destructive' }); return false; }
    return true;
  };

  const handleSubmit = async () => {
    if (!validate() || !user) return;
    setSubmitting(true);
    try {
      // 1. Pay first via Razorpay (server-creates order, modal opens, signature verified server-side)
      const payment = await razorpayCheckout({
        amountInr: Math.round(total),
        description: title,
        receipt: (source_id || source_type).slice(0, 40),
        notes: {
          source_type,
          source_id: source_id || '',
          user_id: user.id,
        },
        prefill: { name, email, contact: phone },
      });

      // 2. Only after a verified payment do we issue the invoice + email it
      const { invoice, emailSent } = await raiseInvoice({
        source_type,
        source_id: source_id || `${source_type}-${Date.now()}`,
        source_metadata: {
          ...(source_metadata || {}),
          razorpay_order_id: payment.razorpay_order_id,
          razorpay_payment_id: payment.razorpay_payment_id,
          ...(coupon ? {
            coupon_code: coupon.promo.code,
            coupon_id: coupon.promo.id,
            coupon_discount: coupon.discount,
          } : {}),
        },
        seller_company_id: seller_company_id ?? null,
        customer: { id: user.id, name, email, phone, gstin },
        billing_address: billing,
        shipping_address: hideShipping ? billing : (sameAsBilling ? billing : shipping),
        line_items: adjustedItems,
        notes: coupon ? `${notes ? notes + ' • ' : ''}Coupon ${coupon.promo.code} (-₹${coupon.discount.toLocaleString('en-IN')})` : notes,
      });

      toast({
        title: 'Payment successful',
        description: `Invoice ${invoice.invoice_number} generated.${emailSent ? ' Receipt emailed.' : ''}`,
      });
      try { await downloadInvoicePdf(invoice); } catch { /* user can re-download from My Invoices */ }
      onSuccess?.(invoice);
      onOpenChange(false);
    } catch (e) {
      const msg = (e as Error).message;
      // Cancellation is a soft toast, not an error.
      if (msg === 'Payment cancelled') {
        toast({ title: 'Payment cancelled', description: 'You can complete the payment any time.' });
      } else {
        toast({ title: 'Checkout failed', description: msg, variant: 'destructive' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>

        <div className="space-y-6">
          {/* Order summary */}
          <div className="rounded-lg border border-border/50 bg-muted/30 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Order summary</div>
            <div className="space-y-1.5">
              {line_items.map((li, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span>{li.description} {li.qty > 1 && <span className="text-muted-foreground">× {li.qty}</span>}</span>
                  <span>₹{(li.qty * li.unit_price).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-border/50 space-y-1 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>₹{Math.round(subtotal).toLocaleString('en-IN')}</span>
              </div>
              {coupon && (
                <div className="flex items-center justify-between text-primary">
                  <span>Coupon ({coupon.promo.code})</span>
                  <span>− ₹{coupon.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex items-center justify-between font-semibold text-foreground pt-1">
                <span>Total (incl. GST)</span>
                <span>₹{Math.round(total).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {!hideCoupon && (
            <CouponPicker
              subtotal={subtotal}
              serviceKey={couponServiceKey || source_type}
              userRole={role || undefined}
              applied={coupon}
              onChange={setCoupon}
            />
          )}

          <div>
            <h4 className="font-semibold mb-3 text-sm">Customer details</h4>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Full name</Label><Input value={name} onChange={e => setName(e.target.value)} /></div>
              <div><Label>Email</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
              <div><Label>Phone</Label><Input value={phone} onChange={e => setPhone(e.target.value)} /></div>
              <div><Label>GSTIN (optional)</Label><Input value={gstin} onChange={e => setGstin(e.target.value)} /></div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3 text-sm">Billing address</h4>
            <AddressFields a={billing} on={updateBilling} />
          </div>

          {!hideShipping && (
            <>
              <div className="flex items-center gap-2">
                <Checkbox id="same" checked={sameAsBilling} onCheckedChange={v => { const c = !!v; setSameAsBilling(c); if (c) setShipping(billing); }} />
                <Label htmlFor="same" className="cursor-pointer">Shipping address same as billing</Label>
              </div>
              {!sameAsBilling && (
                <div>
                  <h4 className="font-semibold mb-3 text-sm">Shipping address</h4>
                  <AddressFields a={shipping} on={updateShipping} />
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Processing…' : `Pay ₹${Math.round(total).toLocaleString('en-IN')}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddressFields({ a, on }: { a: InvoiceAddress; on: (p: Partial<InvoiceAddress>) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="col-span-2"><Label>Address line 1</Label><Input value={a.line1} onChange={e => on({ line1: e.target.value })} /></div>
      <div className="col-span-2"><Label>Address line 2</Label><Input value={a.line2 || ''} onChange={e => on({ line2: e.target.value })} /></div>
      <div><Label>City</Label><Input value={a.city} onChange={e => on({ city: e.target.value })} /></div>
      <div><Label>State</Label>
        <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={a.state} onChange={e => on({ state: e.target.value })}>
          <option value="">Select state</option>
          {Object.keys(STATE_CODES).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div><Label>Pincode</Label><Input value={a.pincode} onChange={e => on({ pincode: e.target.value })} /></div>
      <div><Label>Country</Label><Input value={a.country || 'India'} onChange={e => on({ country: e.target.value })} /></div>
    </div>
  );
}
