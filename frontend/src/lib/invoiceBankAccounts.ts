// Preset bank accounts that accounts users can attach to an invoice when
// "Bank Account Details" is selected as a payment method. The selected
// entry is stored on `invoices.bank_account_details` (jsonb) and rendered
// on the invoice PDF below the payment block.
export interface BankAccountPreset {
  id: string;
  bank: string;
  account_name: string;
  account_number: string;
  account_type: string;
  ifsc: string;
  branch: string;
}

export const BANK_ACCOUNT_PRESETS: BankAccountPreset[] = [
  {
    id: 'icici-029805006497',
    bank: 'ICICI BANK',
    account_name: 'Sohyasa Decor and Tech Private Limited',
    account_number: '029805006497',
    account_type: 'Current',
    ifsc: 'ICIC0000298',
    branch: 'HRBR Layout, Kalyan Nagar, Bangalore',
  },
];

export function bankPresetById(id: string | null | undefined): BankAccountPreset | null {
  if (!id) return null;
  return BANK_ACCOUNT_PRESETS.find((b) => b.id === id) || null;
}
