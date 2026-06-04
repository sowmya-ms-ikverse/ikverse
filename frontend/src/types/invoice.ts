export interface InvoiceAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  state_code: string;
  pincode: string;
  country?: string;
}

export interface InvoiceLineItem {
  description: string;
  hsn_sac: string;
  qty: number;
  unit_price: number;
  discount_amount: number;
  taxable_amount: number;
  tax_rate: number;
  cgst: number;
  sgst: number;
  igst: number;
  tax_amount: number;
  line_total: number;
}

export interface InvoiceSellerSnapshot {
  legal_name: string;
  brand_name: string;
  address: string;
  gst_number: string;
  pan_number?: string;
  billing_email: string;
  logo_url?: string;
  state_code: string;
  hsn_sac_default?: string;
}

export interface InvoiceRecord {
  id: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string | null;
  source_type: string;
  source_prefix?: string;
  source_id: string | null;
  source_metadata: Record<string, unknown>;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_gstin: string;
  billing_address: InvoiceAddress;
  shipping_address: InvoiceAddress;
  seller_company_id: string | null;
  seller_snapshot: InvoiceSellerSnapshot;
  line_items: InvoiceLineItem[];
  currency: string;
  subtotal: number;
  discount_amount: number;
  taxable_amount: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  round_off: number;
  total_amount: number;
  status: 'issued' | 'paid' | 'cancelled' | 'refunded';
  payment_method: string;
  payment_reference: string;
  paid_at: string | null;
  pdf_url: string | null;
  notes: string;
  created_at: string;
  payment_methods?: string[];
  payment_link_id?: string | null;
  payment_link_url?: string | null;
  payment_link_short_url?: string | null;
  transport_charges?: number;
  packing_charges?: number;
  payment_qr_data_url?: string | null;
  bank_account_details?: {
    bank: string;
    account_name: string;
    account_number: string;
    account_type: string;
    ifsc: string;
    branch: string;
  } | null;
}
