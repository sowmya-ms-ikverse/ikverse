// Helpers for building invoice line items where the user enters
// GST-INCLUSIVE prices (listed / selling / rate include GST) and an
// optional per-line discount percentage. The create-invoice edge function
// still works with GST-exclusive unit_price + discount_amount, so we
// convert client-side before sending.

const round2 = (n: number) => Math.round(n * 100) / 100;

export interface InclusiveLineInput {
  qty: number;
  inclusivePrice: number;   // unit price including GST
  discountPct: number;      // 0-100, percentage off the line value
  taxRate: number;          // GST %
}

export interface ExclusiveLinePayload {
  qty: number;
  unit_price: number;       // GST-exclusive unit price
  discount_amount: number;  // GST-exclusive discount amount on the line
  tax_rate: number;
}

/** Convert an inclusive-price line into the GST-exclusive payload. */
export function toExclusivePayload(line: InclusiveLineInput): ExclusiveLinePayload {
  const factor = 1 + (line.taxRate || 0) / 100;
  const exclUnit = factor > 0 ? line.inclusivePrice / factor : line.inclusivePrice;
  const exclLineGross = (line.qty || 0) * exclUnit;
  const discountAmount = round2(exclLineGross * ((line.discountPct || 0) / 100));
  return {
    qty: line.qty,
    unit_price: round2(exclUnit),
    discount_amount: discountAmount,
    tax_rate: line.taxRate,
  };
}

export interface InclusiveTotals {
  itemsInclusive: number;     // sum of qty * inclusivePrice * (1 - disc%) per line
  totalInclusive: number;     // itemsInclusive + extras (also inclusive)
  taxableTotal: number;       // back-calculated GST-exclusive total
  taxAmount: number;          // total GST extracted
  grandTotal: number;         // rounded total payable
}

/** Compute the totals card from inclusive-priced lines. extras are inclusive amounts (delivery/transport/packing). */
export function computeInclusiveTotals(
  lines: InclusiveLineInput[],
  taxRate: number,
  extras = 0,
): InclusiveTotals {
  const itemsInclusive = lines.reduce((s, l) => {
    const lineInc = (l.qty || 0) * (l.inclusivePrice || 0);
    const afterDisc = lineInc * (1 - Math.min(Math.max(l.discountPct || 0, 0), 100) / 100);
    return s + afterDisc;
  }, 0);
  const totalInclusive = itemsInclusive + (extras || 0);
  const factor = 1 + (taxRate || 0) / 100;
  const taxableTotal = factor > 0 ? totalInclusive / factor : totalInclusive;
  const taxAmount = totalInclusive - taxableTotal;
  return {
    itemsInclusive: round2(itemsInclusive),
    totalInclusive: round2(totalInclusive),
    taxableTotal: round2(taxableTotal),
    taxAmount: round2(taxAmount),
    grandTotal: Math.round(totalInclusive),
  };
}
