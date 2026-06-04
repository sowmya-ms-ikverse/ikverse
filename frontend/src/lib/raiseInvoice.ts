// Single helper used wherever a payment happens on the platform.
// Calls create-invoice (which generates an immutable InvoiceRecord),
// uploads the rendered PDF to the `invoices` storage bucket,
// updates the invoice row with the storage path, and returns the invoice.
//
// In a follow-up, this same helper triggers the invoice-receipt email.
import { supabase } from '@/integrations/supabase/client';
import { generateInvoicePdf } from '@/lib/invoicePdf';
import type { InvoiceRecord, InvoiceAddress } from '@/types/invoice';

export type RaiseInvoiceSourceType =
  | 'shop_order'
  | 'ai_credits'
  | 'ai_credits_company'
  | 'ai_render_pack'
  | 'lead_credits'
  | 'ik_coins'
  | 'design_consultation'
  | 'vastu_consultation'
  | 'project_milestone'
  | 'booking_payment';

export interface RaiseInvoiceLineItem {
  description: string;
  hsn_sac?: string;
  qty: number;
  unit_price: number;
  tax_rate: number; // e.g. 18
  discount_amount?: number;
}

export interface RaiseInvoiceInput {
  source_type: RaiseInvoiceSourceType;
  source_id?: string;
  source_metadata?: Record<string, unknown>;
  /** Tenant company ID — set ONLY for booking/project invoices issued by a company. Otherwise undefined → Sohyasa is the seller. */
  seller_company_id?: string | null;
  customer: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    gstin?: string;
  };
  billing_address: InvoiceAddress;
  /** Defaults to billing_address when not provided. */
  shipping_address?: InvoiceAddress;
  line_items: RaiseInvoiceLineItem[];
  notes?: string;
  due_date?: string;
}

export interface RaiseInvoiceResult {
  invoice: InvoiceRecord;
  pdfBlob: Blob;
  pdfStoragePath: string | null;
  emailSent: boolean;
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)));
  }
  return btoa(binary);
}

/**
 * Generate an invoice for any payment surface in the product.
 * Returns the invoice record + the rendered PDF blob.
 * The PDF is also uploaded to the `invoices` bucket and the row updated.
 */
export async function raiseInvoice(input: RaiseInvoiceInput): Promise<RaiseInvoiceResult> {
  const shipping = input.shipping_address || input.billing_address;

  const { data, error } = await supabase.functions.invoke('create-invoice', {
    body: {
      source_type: input.source_type,
      source_id: input.source_id,
      source_metadata: input.source_metadata || {},
      seller_company_id: input.seller_company_id ?? null,
      customer: input.customer,
      billing_address: input.billing_address,
      shipping_address: shipping,
      line_items: input.line_items,
      notes: input.notes,
      due_date: input.due_date,
    },
  });

  if (error || !data?.success) {
    throw new Error(error?.message || data?.error || 'Failed to create invoice');
  }

  const invoice = data.invoice as InvoiceRecord;
  const pdfBlob = await generateInvoicePdf(invoice);

  let pdfStoragePath: string | null = null;
  try {
    const path = `${invoice.customer_id}/${invoice.id}.pdf`;
    const { error: upErr } = await supabase.storage
      .from('invoices')
      .upload(path, pdfBlob, { contentType: 'application/pdf', upsert: true });
    if (!upErr) {
      pdfStoragePath = path;
      // best-effort row update — don't block on it
      await supabase
        .from('invoices')
        .update({ pdf_storage_path: path })
        .eq('id', invoice.id);
    }
  } catch {
    // PDF upload is best-effort. Customer can re-download from MyInvoices.
  }

  // Best-effort: email the invoice receipt with the PDF attached.
  let emailSent = false;
  try {
    const pdf_base64 = await blobToBase64(pdfBlob);
    const { error: mailErr } = await supabase.functions.invoke('send-invoice-email', {
      body: { invoice_id: invoice.id, pdf_base64 },
    });
    if (!mailErr) emailSent = true;
    else console.warn('[raiseInvoice] email send failed:', mailErr.message);
  } catch (e) {
    console.warn('[raiseInvoice] email send threw:', e);
  }

  return { invoice, pdfBlob, pdfStoragePath, emailSent };
}
